import gsap from 'gsap';
import { createHud } from './hud.js';

// Slide def fields: see _src/engine.md. step(ctx, s, o) must be idempotent: it sets the slide to state s from
// scratch (o.instant = no animation), so any (page, step) can be shown without its history.
export function createDeck(stage, slides, fx) {
  const deck = { slides, cur: -1, step: 0, shot: /[?&]shot/.test(location.search), mouse: false, listeners: new Set() };
  const AS = window.ASSETS || {}, seen = new Set();
  const ctxs = slides.map((def, i) => {
    if (!def.id || seen.has(def.id)) console.warn(`slide ${i + 1}: id missing or duplicated (${def.id})`);
    seen.add(def.id);
    const el = document.createElement('section');
    el.className = 'slide ' + (def.cls || '');
    el.innerHTML = def.html;
    el.dataset.i = i;
    el.dataset.id = def.id || '';
    el.querySelectorAll('[data-asset]').forEach((n) => { n.src = AS[n.dataset.asset] || ''; });
    stage.appendChild(el);
    return { el, def, fx, deck, i, busy: new Set(), state: {}, $: (q) => el.querySelector(q), $$: (q) => [...el.querySelectorAll(q)] };
  });
  const hud = createHud(stage, deck);
  deck.hud = hud;
  deck.ctxs = ctxs;
  deck.ctx = () => ctxs[deck.cur];
  deck.on = (f) => deck.listeners.add(f);

  const finishBusy = (ctx) => {
    if (!ctx || !ctx.busy.size) return false;
    [...ctx.busy].forEach((b) => b.finish());
    ctx.busy.clear();
    return true;
  };

  let tl = null;
  function transition(prev, ctx, dir, kind, instant) {
    if (tl) tl.progress(1);
    const out = prev && prev.el, inn = ctx.el, cam = fx.world.camera, Z = fx.world.CAM_Z;
    inn.classList.add('active');
    if (instant || !out) { if (out) out.classList.remove('active'); return; }
    out.classList.remove('active'); out.classList.add('leaving');
    const blur = fx.world.quality === 'high';
    const B = (px) => (blur ? `blur(${px}px)` : 'blur(0px)');
    tl = gsap.timeline({ onComplete: () => { out.classList.remove('leaving'); gsap.set([out, inn], { clearProps: 'opacity,transform,filter' }); tl = null; } });
    if (kind === 'warp' && dir > 0) {
      const w = { a: 0, f: 0 }, set = () => fx.world.setWarp(w.a, w.f), proj = () => cam.updateProjectionMatrix();
      tl.to(out, { scale: 1.5, opacity: 0, filter: B(16), duration: .7, ease: 'power3.in' }, 0)
        .to(w, { a: 1, duration: .75, ease: 'power2.in', onUpdate: set }, 0)
        .to(cam, { fov: 66, duration: .75, ease: 'power2.in', onUpdate: proj }, 0)
        .to(w, { f: .32, duration: .1, onUpdate: set }, .7)
        .to(w, { a: 0, f: 0, duration: 1.2, ease: 'power2.out', onUpdate: set }, .8)
        .to(cam, { fov: 40, duration: 1.3, ease: 'power3.out', onUpdate: proj }, .8)
        .fromTo(inn, { opacity: 0, scale: .86, filter: B(14) }, { opacity: 1, scale: 1, filter: B(0), duration: 1.1, ease: 'power3.out' }, .85);
    } else {
      const s = dir > 0 ? 1 : -1;
      tl.to(out, { opacity: 0, scale: 1 + .05 * s, filter: B(8), duration: .45, ease: 'power2.in' }, 0)
        .fromTo(inn, { opacity: 0, scale: 1 - .05 * s, filter: B(8) }, { opacity: 1, scale: 1, filter: B(0), duration: .75, ease: 'power3.out' }, .28)
        .to(cam.position, { z: Z - 1.1 * s, duration: .45, ease: 'power2.in' }, 0)
        .to(cam.position, { z: Z, duration: 1, ease: 'power3.out' }, .45);
    }
  }

  // [data-step="k"] shows from step k on; [data-hide="k"] hides from step k on.
  function applyStep(ctx, s, o) {
    ctx.$$('[data-step],[data-hide]').forEach((n) => {
      if (o.instant) n.classList.add('instant');
      if (n.dataset.step !== undefined) n.classList.toggle('on', +n.dataset.step <= s);
      if (n.dataset.hide !== undefined) n.classList.toggle('off', s >= +n.dataset.hide);
      if (o.instant) { void n.offsetWidth; n.classList.remove('instant'); }
    });
    ctx.def.step && ctx.def.step(ctx, s, o);
  }

  function go(i, s, o = {}) {
    i = Math.max(0, Math.min(slides.length - 1, i));
    const ctx = ctxs[i], def = ctx.def;
    s = Math.max(0, Math.min(def.steps || 0, s));
    const instant = !!(o.instant || deck.shot);
    const dir = o.dir ?? (i >= deck.cur ? 1 : -1);
    if (i !== deck.cur) {
      const prev = deck.cur >= 0 ? ctxs[deck.cur] : null;
      if (prev) {
        fx.cancel && fx.cancel();
        finishBusy(prev);
        prev.def.leave && prev.def.leave(prev);
        prev.$$('.detail.open').forEach((d) => d.classList.remove('open'));
      }
      transition(prev, ctx, dir, def.transition || 'depth', instant);
      deck.cur = i;
      def.enter && def.enter(ctx, { dir, instant: deck.shot || !!o.noAnim });
    }
    deck.step = s;
    applyStep(ctx, s, { instant: instant || !!o.stepInstant, dir });
    hud.update(i, s);
    history.replaceState(null, '', '#' + (i + 1) + (s ? '.' + s : ''));
    deck.listeners.forEach((f) => f(i, s));
  }
  deck.go = go;

  deck.next = () => {
    const ctx = ctxs[deck.cur];
    if (finishBusy(ctx)) return;
    if (deck.step < (ctx.def.steps || 0)) go(deck.cur, deck.step + 1, { dir: 1 });
    else if (deck.cur < slides.length - 1) go(deck.cur + 1, 0, { dir: 1 });
  };
  deck.prev = () => {
    finishBusy(ctxs[deck.cur]);
    if (deck.step > 0) go(deck.cur, deck.step - 1, { dir: -1, stepInstant: true });
    else if (deck.cur > 0) go(deck.cur - 1, slides[deck.cur - 1].steps || 0, { dir: -1, stepInstant: true });
  };
  deck.gotoChapter = (k) => { const i = slides.findIndex((s) => s.ch === k); if (i >= 0) go(i, 0); };
  deck.toggleDetail = () => { const d = ctxs[deck.cur].$('.detail'); if (d) d.classList.toggle('open'); };

  // ---- Screens and modes ----
  const cover = document.getElementById('black');
  const screen = (mode) => {
    const on = cover.classList.contains('open') && cover.classList.contains(mode);
    cover.className = on ? '' : 'open ' + mode;
  };
  const fullscreen = (force) => {
    if (document.fullscreenElement && !force) { document.exitFullscreen(); return; }
    if (document.fullscreenElement) return;
    const p = document.documentElement.requestFullscreen();
    if (p && p.catch) p.catch(() => hud.toast('浏览器没有进入全屏，请按 F11'));
  };

  // Actions by name; engine modules (overview, presenter, debug, bright) replace the placeholders.
  deck.actions = {
    next: deck.next, prev: deck.prev, first: () => go(0, 0), last: () => go(slides.length - 1, 0),
    overview: () => {}, help: () => hud.toggleHelp(), detail: deck.toggleDetail,
    fullscreen: () => fullscreen(), present: () => fullscreen(true),
    black: () => screen('black'), white: () => screen('white'),
    timer: () => { const t = ctxs[deck.cur].state.timer; if (t) { t.toggle(); hud.toast(t.running ? '计时继续' : '计时暂停'); } },
    mouse: () => { deck.mouse = !deck.mouse; hud.toast(deck.mouse ? '鼠标翻页：开（左键下一步，右键上一步）' : '鼠标翻页：关'); },
    quality: () => {
      if (fx.safe) { hud.toast('安全模式：没有 3D 画面，不用调画质'); return; }
      const order = ['high', 'mid', 'low'], q = order[(order.indexOf(fx.world.quality) + 1) % 3];
      fx.world.autoQuality = false; fx.world.setQuality(q); hud.toast('画质：' + { high: '高', mid: '中', low: '低' }[q]);
    },
    presenter: () => {}, bright: () => {}, debug: () => {},
  };
  const CODES = {
    ArrowRight: 'next', ArrowDown: 'next', PageDown: 'next', Space: 'next', Enter: 'next', NumpadEnter: 'next',
    ArrowLeft: 'prev', ArrowUp: 'prev', PageUp: 'prev', Backspace: 'prev', Home: 'first', End: 'last',
    KeyO: 'overview', KeyM: 'overview', KeyH: 'help', Slash: 'help', KeyE: 'detail', KeyF: 'fullscreen', F5: 'present',
    KeyB: 'black', Period: 'black', KeyW: 'white', Comma: 'white', KeyT: 'timer', KeyC: 'mouse', KeyQ: 'quality',
    KeyS: 'presenter', KeyL: 'bright', KeyD: 'debug',
  };
  deck.CODES = CODES;

  // ---- Input ----
  let buf = '';
  deck.key = (e) => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const c = e.code;
    // Page jump (digits, then Enter) works with the overview open too.
    const d = /^(?:Digit|Numpad)(\d)$/.exec(c);
    if (d) { buf = (buf + d[1]).slice(-3); hud.jumpBuffer(buf); return; }
    if (buf && c === 'Backspace') { e.preventDefault(); buf = buf.slice(0, -1); hud.jumpBuffer(buf); return; }
    if (buf && (c === 'Enter' || c === 'NumpadEnter')) { e.preventDefault(); const n = +buf; buf = ''; hud.jumpBuffer(''); hud.closeAll(); go(n - 1, 0); return; }
    if (buf && c === 'Escape') { buf = ''; hud.jumpBuffer(''); return; }
    if (hud.anyOpen()) {
      if (['Escape', 'KeyO', 'KeyM', 'KeyH', 'Slash'].includes(c)) { e.preventDefault(); hud.closeAll(); }
      return;
    }
    if (cover.classList.contains('open') && !['KeyB', 'Period', 'KeyW', 'Comma', 'F5'].includes(c)) { cover.className = ''; e.preventDefault(); return; }
    const ctx = ctxs[deck.cur];
    if (ctx.def.keys && ctx.def.keys(ctx, e) === true) { e.preventDefault(); return; }
    const name = CODES[c];
    if (name) { e.preventDefault(); deck.actions[name](); }
  };
  addEventListener('keydown', deck.key);

  const INTERACTIVE = '[data-interactive],button,a,iframe,input,textarea,select,.video,.opt,.timer,.detail';
  stage.addEventListener('click', (e) => {
    const head = e.target.closest('.detail-head');
    if (head) { head.parentElement.classList.toggle('open'); return; }
    // A rig's drag area covers most of a 3D page: only a real drag keeps it from counting as a paging click.
    const ctl = e.target.closest(INTERACTIVE), rig = ctl && ctl.classList.contains('rig-hit'), dragged = rig && ctl.dataset.dragged;
    if (rig) delete ctl.dataset.dragged;
    if (deck.mouse && (!ctl || (rig && !dragged)) && !hud.anyOpen()) deck.next();
  });
  addEventListener('contextmenu', (e) => { if (deck.mouse) { e.preventDefault(); deck.prev(); } });

  // Touch screens: swipe to page, plus faint corner buttons; a single tap never pages.
  if (matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0) {
    document.body.classList.add('touch');
    stage.insertAdjacentHTML('beforeend', '<button class="tn tn-prev" data-interactive aria-label="上一步">‹</button><button class="tn tn-next" data-interactive aria-label="下一步">›</button>');
    stage.querySelector('.tn-prev').addEventListener('click', () => deck.prev());
    stage.querySelector('.tn-next').addEventListener('click', () => deck.next());
    let x0 = 0, y0 = 0;
    stage.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    stage.addEventListener('touchend', (e) => {
      const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('.opt,.video,.detail,[data-interactive],input')) (dx < 0 ? deck.next : deck.prev)();
    }, { passive: true });
  }

  // Hide an idle cursor; keep the screen awake while presenting.
  let idle = 0;
  addEventListener('mousemove', () => { document.body.classList.remove('nocursor'); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add('nocursor'), 2000); });
  let lock = null;
  const wake = () => { if (!lock && navigator.wakeLock && document.visibilityState === 'visible') navigator.wakeLock.request('screen').then((l) => { lock = l; l.addEventListener('release', () => { lock = null; }); }).catch(() => {}); };
  addEventListener('keydown', wake);
  addEventListener('pointerdown', wake);
  document.addEventListener('visibilitychange', wake);

  // After someone clicks into a video iframe, hand keyboard focus back so arrow keys keep working.
  addEventListener('blur', () => setTimeout(() => { if (document.activeElement && document.activeElement.tagName === 'IFRAME') stage.focus(); }, 1200));

  const m = /^#(\d+)(?:\.(\d+))?/.exec(location.hash);
  deck.start = () => go(m ? +m[1] - 1 : 0, m && m[2] ? +m[2] : 0, { instant: true });
  return deck;
}
