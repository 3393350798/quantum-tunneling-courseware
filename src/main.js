import * as THREE from 'three';
import gsap from 'gsap';
import { createWorld } from './fx/world.js';
import { createParticles } from './fx/particles.js';
import { nebula, logo, text } from './fx/shapes.js';
import { hub, gear, floor, holoTable, tunnel } from './fx/emblems.js';
import { burst } from './ui/widgets.js';
import { createDeck } from './deck.js';
import { createOverview } from './engine/overview.js';
import { createPresenter } from './engine/presenter.js';
import { createModes, safeFx, webglOk, applyContent } from './engine/modes.js';
import slides, { SHAPES } from './slides/index.js';
import { createRigs, NO_RIG } from './fx/rig.js';
import RIGS from './rigs/index.js';

// Packets travelling through the SSH tunnel.
function makeFlow(world) {
  const n = 240, g = new THREE.BufferGeometry(), pos = new Float32Array(n * 3);
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color: 0xffc46b, size: 6, sizeAttenuation: false, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const p = new THREE.Points(g, m);
  p.frustumCulled = false; p.renderOrder = 6;
  world.stage.add(p);
  const v = new THREE.Vector3();
  let curve = null, on = false, t = 0;
  world.tickers.add({
    tick(dt) {
      m.opacity += ((on ? 1 : 0) - m.opacity) * Math.min(1, dt * 4);
      if (!curve || m.opacity < .01) return;
      t += dt * .16;
      for (let i = 0; i < n; i++) { curve.getPointAt(((i % 6) * .01 + Math.floor(i / 6) / 40 + t) % 1, v); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z; }
      g.attributes.position.needsUpdate = true;
    },
  });
  return (state, c) => { on = state; if (c) curve = c; };
}

// The WebGL layer: one renderer, one persistent particle field that morphs between named shapes, the compressor.
function realFx(img, shot) {
  const world = createWorld(document.getElementById('gl'));
  if (shot) world.autoQuality = false;
  const N = 42000;
  const ps = createParticles(world, N);
  const B = {
    nebula: () => nebula(N),
    logoCover: () => logo(N, img, 470, 20, 560),
    logoEnd: () => logo(N, img, 0, 170, 380),
    hub: () => hub(N, 380, 20, 290),
    gear: () => gear(N, 400, 20, 280),
    py: () => text(N, '>>>', { font: 'JBM', weight: 600, size: 300, x: 400, y: 20 }),
    grid: () => floor(N, { traces: false }),
    pcb: () => floor(N, { traces: true }),
    holoTable: () => holoTable(N, 330, -300, 300),
    tunnel: () => { const t = tunnel(N, [-540, 70], [540, 70]); fx.tunnelCurve = t.curve; return t.shape; },
  };
  // Chapter modules add their own emblems: export const shapes = { key: (N, { img }) => makeShape(...) }.
  for (const [k, f] of Object.entries(SHAPES)) B[k] = () => f(N, { img });
  const cache = {}, pending = new Set();
  const get = (k) => cache[k] || (cache[k] = B[k] ? B[k]() : (console.warn('unknown shape ' + k), B.nebula()));
  const setFlow = makeFlow(world);
  const rigs = createRigs(world, RIGS);
  const fx = {
    world, ps, comp: null, tunnelCurve: null, keys: () => Object.keys(B), get, rigs,
    // A live 3D rig (src/rigs). Every page change hides all rigs; a page that wants one shows it in enter().
    rig: (k) => rigs.get(k) || NO_RIG,
    // Morph the particle field into a named shape. o.instant (back-navigation) = quick morph; shot mode = snap.
    show(k, o = {}) {
      if (!o.delay) { pending.forEach((d) => d.kill()); pending.clear(); }
      const run = () => ps.morph(get(k), shot ? { instant: true, alpha: o.alpha } : o.instant ? { dur: .9, swirl: .2, alpha: o.alpha } : o);
      if (o.delay && !shot) { const d = gsap.delayedCall(o.delay, () => { pending.delete(d); run(); }); pending.add(d); } else run();
    },
    cancel() { pending.forEach((d) => d.kill()); pending.clear(); rigs.leave(); },
    burstAt(el, color) { const r = el.getBoundingClientRect(), p = world.toStage(r.left + r.width / 2, r.top + r.height / 2); burst(world, p.x, p.y, color); },
    flow(on) { if (on && !fx.tunnelCurve) get('tunnel'); setFlow(on, fx.tunnelCurve); },
  };
  ps.morph(get('nebula'), shot ? { instant: true } : { dur: 3.2, swirl: 1.4 });
  return fx;
}

// The GPU gave up mid-lesson: keep teaching on a static background with every word still there.
function toSafe(fx, deck) {
  if (fx.safe) return;
  const s = safeFx();
  try { fx.world.renderer.setAnimationLoop(null); } catch (e) { /* context already gone */ }
  Object.assign(fx, { safe: true, show: s.show, cancel: s.cancel, burstAt: s.burstAt, flow: s.flow, comp: s.comp, rig: s.rig });
  document.querySelectorAll('.labels').forEach((n) => n.remove());
  document.body.classList.add('safe');
  deck.hud.toast('显卡画面出错，已切到安全模式：内容完整，背景改成静态');
}

async function boot() {
  const shot = /[?&]shot/.test(location.search);
  if (shot) gsap.globalTimeline.timeScale(20);
  const contentError = applyContent(slides);
  // Never wait forever: fonts and the logo get 8 s, then the deck starts with whatever has loaded.
  const cap = (pr, ms) => Promise.race([pr.catch(() => null), new Promise((r) => setTimeout(r, ms))]);
  await cap(Promise.all([...document.fonts].map((f) => f.load().catch(() => null))).then(() => document.fonts.ready), 8000);
  // assets/logo.webp (or .png) becomes the logoCover / logoEnd particle shapes; without one they are empty.
  let img = document.createElement('canvas');
  img.width = img.height = 1;
  if (window.ASSETS.logo) { const im = new Image(); im.src = window.ASSETS.logo; await cap(im.decode(), 8000); if (im.naturalWidth) img = im; }

  let fx = null;
  if (webglOk() && !/[?&]safe/.test(location.search)) {
    try { fx = realFx(img, shot); } catch (e) { console.warn('WebGL setup failed, using safe mode:', e.message); fx = null; }
  }
  if (!fx) { fx = safeFx(); document.body.classList.add('safe'); }

  const stageEl = document.getElementById('stage');
  const fit = () => { stageEl.style.transform = `scale(${fx.world.scale})`; };
  addEventListener('resize', fit);
  fit();

  const deck = createDeck(stageEl, slides, fx);
  window.__deck = deck;
  createOverview(stageEl, deck);
  createPresenter(deck);
  createModes(deck, fx);
  if (!fx.safe) {
    fx.world.onAutoLow = (q) => deck.hud.toast(q === 'mid' ? '画面有点卡，已降到中画质。按 Q 可以切换' : '画面还是卡，已降到低画质。按 Q 可以切换');
    document.getElementById('gl').addEventListener('webglcontextlost', (e) => { e.preventDefault(); toSafe(fx, deck); });
  }
  if (contentError) {
    const b = document.createElement('div');
    b.id = 'cerr'; b.textContent = contentError + '（点这里关闭提示）';
    b.addEventListener('click', () => b.remove());
    document.body.appendChild(b);
  }
  deck.start();
  stageEl.focus();

  // Build the remaining shapes and compile the 3D shaders while the presenter talks over the cover.
  if (!fx.safe) {
    const keys = fx.keys(), rk = fx.rigs.keys();
    const warm = () => {
      const k = keys.shift();
      if (k) { fx.get(k); setTimeout(warm, 60); return; }
      const r = rk.shift();
      if (r) { fx.rigs.warm(r); setTimeout(warm, 60); return; }
      fx.world.renderer.compile(fx.world.scene, fx.world.camera);
    };
    if (shot) { keys.forEach(fx.get); rk.forEach(fx.rigs.warm); } else setTimeout(warm, 1500);
  }
  const ld = document.getElementById('loading');
  if (ld) { if (shot) ld.remove(); else { ld.classList.add('done'); setTimeout(() => ld.remove(), 900); } }
  window.__ready = true;
}

// If startup fails, say so on the loading screen instead of leaving a spinner, and point to the backups.
boot().catch((e) => {
  console.error(e);
  const ld = document.getElementById('loading');
  if (ld) ld.innerHTML = `<span style="max-width:900px;text-align:center;line-height:1.7">课件启动出错：${String(e && e.message || e).replace(/</g, '&lt;')}<br>
    先按 F5 刷新一次。还不行，就在地址末尾加上 ?safe 再回车，或者改用同一文件夹里的“全片静帧.pdf”上课。</span>`;
});
