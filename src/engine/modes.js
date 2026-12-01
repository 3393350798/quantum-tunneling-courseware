import { NO_RIG } from '../fx/rig.js';
// Lit-room mode (L), the pre-class check panel with a benchmark (D), and the WebGL-free safe mode.
const store = {
  get: (k) => { try { return localStorage.getItem('uf-deck-' + k); } catch (e) { return null; } },
  set: (k, v) => { try { localStorage.setItem('uf-deck-' + k, v); } catch (e) { /* storage blocked: keep the session value */ } },
};

export function createModes(deck, fx) {
  const H = deck.hud;

  // ---- Lit-room mode ----
  const bright = (on, quiet) => {
    document.body.classList.toggle('bright', on);
    fx.ps && fx.ps.setGain(on ? .55 : 1);
    fx.world.setBright && fx.world.setBright(on);
    store.set('bright', on ? '1' : '0');
    if (!quiet) H.toast(on ? '亮场模式：开（开灯上课用）' : '亮场模式：关');
  };
  deck.actions.bright = () => bright(!document.body.classList.contains('bright'));
  if (store.get('bright') === '1') bright(true, true);

  // ---- Pre-class check panel ----
  const panel = document.createElement('div');
  panel.id = 'dbg';
  document.body.appendChild(panel);
  let open = false, t = 0, bench = null;
  const gpu = (() => {
    try {
      const g = document.createElement('canvas').getContext('webgl2') || document.createElement('canvas').getContext('webgl');
      const d = g && g.getExtension('WEBGL_debug_renderer_info');
      return g ? (d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : '未知型号') : '不可用';
    } catch (e) { return '不可用'; }
  })();
  const fontOk = (fam) => [...document.fonts].some((f) => f.family.replace(/["']/g, '') === fam && f.status === 'loaded');
  const QN = { high: '高', mid: '中', low: '低' };
  function draw() {
    const w = fx.world, s = deck.slides[deck.cur];
    panel.innerHTML = `<b>课前自检</b>
      <div>帧率 <em>${fx.safe ? '—' : Math.round(w.fps)} fps</em>　画质 <em>${fx.safe ? '安全模式' : QN[w.quality] + (w.autoQuality ? '（自动）' : '（手动）')}</em></div>
      <div>窗口 ${innerWidth}×${innerHeight}　缩放 ${devicePixelRatio}</div>
      <div>显卡 ${gpu}</div>
      <div>字体 思源宋体 ${fontOk('NotoSerif') ? '✓' : '✗'}　思源黑体 ${fontOk('NotoSC') ? '✓' : '✗'}　等宽 ${fontOk('JBM') ? '✓' : '✗'}</div>
      <div>第 ${deck.cur + 1} 页（${s.id}）第 ${deck.step} 步　网络 ${navigator.onLine ? '在线' : '离线（视频不能播）'}</div>
      ${bench ? `<div class="res">${bench}</div>` : ''}
      <div class="btns"><button data-a="bench"${fx.safe ? ' disabled' : ''}>基准测试（约 1 分钟）</button><button data-a="close">关闭（D）</button></div>`;
  }
  panel.addEventListener('click', (e) => {
    const a = e.target.closest('button') && e.target.closest('button').dataset.a;
    if (a === 'close') toggle(false);
    if (a === 'bench') runBench();
  });
  function toggle(force) {
    open = force ?? !open;
    panel.classList.toggle('open', open);
    clearInterval(t);
    if (open) { draw(); t = setInterval(draw, 500); }
  }
  deck.actions.debug = () => toggle();

  // ---- Benchmark: tour the highlight pages at high quality, then pick a tier ----
  let running = false;
  async function runBench() {
    if (running || fx.safe) return;
    running = true;
    const back = [deck.cur, deck.step], w = fx.world, prevQ = w.quality, prevAuto = w.autoQuality;
    w.autoQuality = false; w.setQuality('high');
    const pages = deck.slides.map((s, i) => [s, i]).filter(([s]) => s.kind === 'highlight' || s.kind === 'cover');
    const frames = [];
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const measure = (ms) => new Promise((r) => { let n = 0, t0 = performance.now(), last = t0; const f = (now) => { frames.push(now - last); last = now; n++; if (now - t0 < ms) requestAnimationFrame(f); else r(); }; requestAnimationFrame(f); });
    for (let k = 0; k < pages.length; k++) {
      const [s, i] = pages[k];
      bench = `测试中：第 ${k + 1} / ${pages.length} 个高光页（${s.title}）`;
      deck.go(i, 0);
      await wait(300);
      await measure(1400);
      for (let st = 1; st <= (s.steps || 0); st++) { deck.go(i, st); await measure(900); }
    }
    deck.go(back[0], back[1], { instant: true });
    const avg = 1000 / (frames.reduce((a, b) => a + b, 0) / frames.length);
    const sorted = [...frames].sort((a, b) => b - a), p95 = 1000 / sorted[Math.floor(sorted.length * .05)];
    const rec = avg >= 55 && p95 >= 40 ? 'high' : avg >= 40 ? 'mid' : 'low';
    w.setQuality(rec); w.autoQuality = prevAuto && rec === prevQ ? prevAuto : false;
    bench = `平均 ${avg.toFixed(0)} fps，最慢 5% 的帧约 ${p95.toFixed(0)} fps。推荐画质：${QN[rec]}，已切换（按 Q 可以再换）。`;
    running = false;
    if (open) draw();
  }

  return { bright, toggle };
}

// A stand-in for the WebGL layer: same calls, nothing drawn. Content stays complete.
export function safeFx() {
  const noop = () => {};
  const tween = { kill: noop, progress: noop };
  const world = {
    safe: true, quality: 'low', autoQuality: false, fps: 0, CAM_Z: 16, scale: 1, k: 1, time: 0,
    camera: { fov: 40, position: { x: 0, y: 0, z: 16 }, updateProjectionMatrix: noop },
    bloom: { threshold: .28, strength: .95 }, tickers: new Set(),
    setWarp: noop, setQuality: noop, setBright: noop, setTint: noop, resize: noop,
    toStage: (x, y) => ({ x: (x - innerWidth / 2) / world.scale + 960, y: (y - innerHeight / 2) / world.scale + 540 }),
  };
  const fit = () => { world.scale = Math.min(innerWidth / 1920, innerHeight / 1080); };
  addEventListener('resize', fit);
  fit();
  const comp = {
    pivot: { visible: false }, show: noop, setMotion: noop, setXray: noop, setExplode: noop, labels: noop, surface: () => [],
    build: (o = {}) => { if (o.onDone) setTimeout(o.onDone, 0); return tween; },
  };
  return { safe: true, world, comp, ps: null, show: noop, cancel: noop, burstAt: noop, flow: noop, tunnelCurve: null, rig: () => NO_RIG };
}

export function webglOk() {
  try { const c = document.createElement('canvas'); return !!(window.WebGL2RenderingContext && c.getContext('webgl2')); } catch (e) { return false; }
}

// Editable text: the build puts every slide's title, notes and html in <script id="deck-content"> near the top of
// the file. A typo there must not blank the screen: show where the JSON broke and fall back to the built-in text.
export function applyContent(slides) {
  const el = document.getElementById('deck-content');
  if (!el) return null;
  let data;
  try { data = JSON.parse(el.textContent); } catch (e) {
    const txt = el.textContent, m = /position (\d+)/.exec(e.message), lc = /line (\d+) column (\d+)/.exec(e.message);
    let line = lc ? +lc[1] : m ? txt.slice(0, +m[1]).split('\n').length : 0;
    if (line) line += (+el.dataset.line || 0) - 1;
    return `文字内容的格式有错${line ? `，大约在 HTML 文件第 ${line} 行` : ''}（${e.message}）。请检查那一行和它的上一行：引号、逗号是不是删掉了。现在显示的是修改前的版本。`;
  }
  const byId = new Map((data.slides || []).map((s) => [s.id, s]));
  for (const s of slides) {
    const c = byId.get(s.id);
    if (!c) continue;
    if (typeof c.title === 'string') s.title = c.title;
    if (Array.isArray(c.notes)) s.notes = c.notes.join('\n'); else if (typeof c.notes === 'string') s.notes = c.notes;
    if (Array.isArray(c.html)) s.html = c.html.join('\n'); else if (typeof c.html === 'string') s.html = c.html;
  }
  return null;
}
