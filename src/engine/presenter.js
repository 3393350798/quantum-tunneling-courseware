// Presenter view (S): a second window with the current and next slide, notes and timers. Plain DOM, no WebGL.
// The popup is about:blank, which shares this page's origin even under file://, so this script drives its DOM
// directly; keys pressed in the popup are handed to the deck.
import { CHAPTERS, BUFFER_MIN } from '../chapters.js';

const fmt = (sec) => {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : String(m)) + ':' + String(s).padStart(2, '0');
};
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const notesHtml = (t) => esc(t || '（本页没有讲稿）').replace(/【([^】]+)】/g, '<b class="tag">$1</b>').replace(/\n/g, '<br>');

const PAGE = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>讲者视图</title><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; background: #07111f; color: #eaf2ff; font-family: 'Microsoft YaHei', 'PingFang SC', sans-serif; }
body { display: grid; grid-template-rows: auto auto minmax(0, 1fr) auto; gap: 14px; padding: 16px 20px; }
.top { display: flex; align-items: baseline; gap: 26px; flex-wrap: wrap; }
.big { font-size: 52px; font-weight: 700; font-variant-numeric: tabular-nums; }
.lab { font-size: 18px; color: #9db3d4; margin-right: 6px; }
.pace { font-size: 24px; padding: 2px 12px; border-radius: 8px; }
.pace.ok { color: #74e8b8; } .pace.slow { color: #07111f; background: #ffc46b; } .pace.fast { color: #8fd8ff; }
.slide-t { font-size: 26px; font-variant-numeric: tabular-nums; }
.slide-t.over { color: #ffc46b; }
.clock { margin-left: auto; font-size: 26px; color: #c0d0e6; font-variant-numeric: tabular-nums; }
.views { display: grid; grid-template-columns: 1.5fr 1fr; gap: 18px; align-items: start; }
.view .thumb { position: relative; aspect-ratio: 16 / 9; border-radius: 10px; overflow: hidden; background: #0d2240; border: 1px solid rgba(143, 216, 255, .25); }
.view .thumb img { display: block; width: 100%; height: 100%; object-fit: cover; }
.view .thumb .ph { position: absolute; inset: 0; display: grid; place-items: center; padding: 16px; text-align: center; font-size: 26px; color: #c0d0e6; }
.view h3 { margin-top: 8px; font-size: 24px; font-weight: 600; line-height: 1.35; }
.view p { font-size: 18px; color: #9db3d4; margin-top: 2px; }
.cur .thumb { border: 2px solid #ffc46b; }
.notes { overflow-y: auto; padding: 16px 20px; border-radius: 10px; background: rgba(13, 34, 64, .7); font-size: 25px; line-height: 1.7; }
.notes .tag { display: inline-block; margin-right: 6px; color: #ffc46b; font-weight: 700; }
.btns { display: flex; gap: 12px; flex-wrap: wrap; }
button { font: inherit; font-size: 20px; padding: 10px 20px; border-radius: 8px; border: 1px solid rgba(143, 216, 255, .35); background: #12305a; color: #eaf2ff; cursor: pointer; }
button.main { background: #2a5d95; min-width: 160px; }
.hint { align-self: center; font-size: 17px; color: #9db3d4; }
</style></head><body>
<div class="top">
  <div><span class="lab">已讲</span><span class="big" id="el">0:00</span></div>
  <span class="pace ok" id="pace">按 → 开始后计时</span>
  <div><span class="lab">本页</span><span class="slide-t" id="sl">0:00</span></div>
  <span class="clock" id="clock"></span>
</div>
<div class="views">
  <div class="view cur"><div class="thumb" id="cthumb"></div><h3 id="ctitle"></h3><p id="cinfo"></p></div>
  <div class="view"><p style="margin:0 0 6px">接下来</p><div class="thumb" id="nthumb"></div><h3 id="ntitle"></h3><p id="ninfo"></p></div>
</div>
<div class="notes" id="notes"></div>
<div class="btns">
  <button data-a="prev">‹ 上一步</button><button class="main" data-a="next">下一步 ›</button>
  <button data-a="pause" id="pause">暂停计时</button><button data-a="reset">计时归零</button><button data-a="black">黑屏</button>
  <span class="hint">翻页键、B、W、T 在这个窗口里也能用。F 全屏要在投影那个窗口里按。</span>
</div></body></html>`;

export function createPresenter(deck) {
  const S = deck.slides, T = () => window.THUMBS || {};
  const before = [];
  let acc = 0;
  S.forEach((s, i) => { before[i] = acc; acc += s.min || 0; });
  const plan = acc;
  let win = null, doc = null, tick = 0;
  // Talk timer: starts when the deck first leaves the opening state; pause and reset from the presenter window.
  const clock = { start: 0, paused: 0, pauseAt: 0, slideAt: Date.now(), slide: -1 };
  const elapsed = () => (clock.start ? (Date.now() - clock.start - clock.paused - (clock.pauseAt ? Date.now() - clock.pauseAt : 0)) / 1000 : 0);

  deck.on((i, s) => {
    if (!clock.start && (i > 0 || s > 0)) clock.start = Date.now();
    if (i !== clock.slide) { clock.slide = i; clock.slideAt = Date.now(); }
    render();
  });

  const thumb = (box, s) => {
    const src = T()[s.id];
    box.innerHTML = src ? `<img src="${src}" alt="">` : `<div class="ph">${esc(s.title || '')}</div>`;
  };

  function render() {
    if (!doc) return;
    const i = deck.cur, s = S[i], c = CHAPTERS[s.ch] || { no: '', name: '' };
    const $ = (id) => doc.getElementById(id);
    thumb($('cthumb'), s);
    $('ctitle').textContent = s.title || '';
    $('cinfo').textContent = `第 ${i + 1} / ${S.length} 页　${c.no} ${c.name}${s.steps ? `　第 ${deck.step + 1} / ${s.steps + 1} 步` : ''}　计划 ${s.min || 0} 分钟`;
    const more = deck.step < (s.steps || 0), n = S[i + 1];
    if (more) { thumb($('nthumb'), s); $('ntitle').textContent = '本页下一步'; $('ninfo').textContent = `第 ${deck.step + 2} / ${s.steps + 1} 步`; }
    else if (n) { thumb($('nthumb'), n); $('ntitle').textContent = n.title || ''; $('ninfo').textContent = `第 ${i + 2} 页${n.ch !== s.ch ? '　进入 ' + CHAPTERS[n.ch].no + ' ' + CHAPTERS[n.ch].name : ''}`; }
    else { $('nthumb').innerHTML = '<div class="ph">最后一页</div>'; $('ntitle').textContent = ''; $('ninfo').textContent = ''; }
    $('notes').innerHTML = notesHtml(s.notes);
    $('notes').scrollTop = 0;
    timers();
  }

  function timers() {
    if (!doc) return;
    const $ = (id) => doc.getElementById(id), e = elapsed(), i = deck.cur;
    $('el').textContent = fmt(e) + ' / ' + Math.round(plan) + ' 分' + (BUFFER_MIN ? ' + 机动 ' + BUFFER_MIN : '');
    const sl = (Date.now() - clock.slideAt) / 1000, sm = (S[i].min || 0) * 60;
    $('sl').textContent = fmt(sl) + ' / ' + fmt(sm);
    $('sl').classList.toggle('over', sm > 0 && sl > sm * 1.25);
    const pace = $('pace');
    if (!clock.start) { pace.className = 'pace ok'; pace.textContent = '按 → 开始后计时'; }
    else {
      const d = e / 60 - before[i];
      pace.className = 'pace ' + (d > 2 ? 'slow' : d < -2 ? 'fast' : 'ok');
      pace.textContent = d > 2 ? `比计划慢 ${Math.round(d)} 分钟` : d < -2 ? `比计划快 ${Math.round(-d)} 分钟` : '按计划';
      if (clock.pauseAt) pace.textContent += '（已暂停）';
    }
    const now = new Date();
    $('clock').textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
    $('pause').textContent = clock.pauseAt ? '继续计时' : '暂停计时';
  }

  function act(a) {
    if (a === 'prev') deck.prev();
    else if (a === 'next') deck.next();
    else if (a === 'black') deck.actions.black();
    else if (a === 'reset') { clock.start = 0; clock.paused = 0; clock.pauseAt = 0; clock.slideAt = Date.now(); timers(); }
    else if (a === 'pause' && clock.start) {
      if (clock.pauseAt) { clock.paused += Date.now() - clock.pauseAt; clock.pauseAt = 0; } else clock.pauseAt = Date.now();
      timers();
    }
  }

  function open() {
    if (win && !win.closed) { win.focus(); return; }
    win = window.open('', 'uf-presenter', 'width=1280,height=820');
    if (!win) { deck.hud.toast('浏览器拦截了弹出窗口：点地址栏右侧的图标，选“始终允许”，再按 S'); return; }
    try {
      doc = win.document;
      doc.open(); doc.write(PAGE); doc.close();
    } catch (e) { doc = null; deck.hud.toast('讲者视图打不开：' + e.message); return; }
    doc.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) act(b.dataset.a); });
    win.addEventListener('keydown', (e) => {
      if (e.code === 'KeyF' || e.code === 'F5') { e.preventDefault(); return; }
      if (e.code === 'KeyS') { e.preventDefault(); window.focus(); return; }
      deck.key(e);
    });
    win.addEventListener('beforeunload', () => { doc = null; clearInterval(tick); });
    clearInterval(tick);
    tick = setInterval(() => { if (!win || win.closed) { doc = null; clearInterval(tick); return; } timers(); }, 500);
    render();
  }

  deck.actions.presenter = open;
  addEventListener('beforeunload', () => { if (win && !win.closed) win.close(); });
  return { open };
}
