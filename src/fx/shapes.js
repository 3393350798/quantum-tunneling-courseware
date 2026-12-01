// Shape generators for the particle field. All coordinates in stage px, origin at stage centre, y up.
// Colours are linear RGB (three.js colour management), alpha = brightness multiplier.
import * as THREE from 'three';

const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; };
// Fridge-world palette: frost white, ice blue, deep-sea blue, gold, green.
export const C = { white: lin('#eef4f8'), holo: lin('#a9dcf2'), navy: lin('#2f5f86'), amber: lin('#f3c77e'), green: lin('#74e8b8') };

export function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let seedCounter = 1;
// Build a shape from a point list; leftover particles become a dim ambient field.
// Points are spread over random indices so the low-quality draw range keeps a fair sample.
export function makeShape(N, pts, o = {}) {
  const r = rng(o.seed ?? seedCounter++ * 7919);
  const perm = new Uint32Array(N);
  for (let i = 0; i < N; i++) perm[i] = i;
  for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); const t = perm[i]; perm[i] = perm[j]; perm[j] = t; }
  const pos = new Float32Array(N * 3), col = new Float32Array(N * 4), delay = new Float32Array(N);
  const nShape = Math.min(pts.length, Math.floor(N * (o.share ?? .82)));
  const amb = o.ambient ?? .2;
  for (let k = 0; k < N; k++) {
    const i = perm[k], i3 = i * 3, i4 = i * 4;
    let p;
    if (k < nShape) p = pts[Math.floor((k / nShape) * pts.length)];
    else {
      const u = r(), v = r(), w = r();
      p = { x: (u - .5) * 2800, y: (v - .5) * 1700, z: -200 - w * 1600, c: r() < .5 ? C.navy : C.holo, a: amb * (.3 + r()), d: r() };
    }
    const j = o.jitter ?? 0;
    pos[i3] = p.x + (r() - .5) * j; pos[i3 + 1] = p.y + (r() - .5) * j; pos[i3 + 2] = (p.z ?? 0) + (r() - .5) * (o.zj ?? 6);
    const c = p.c || C.white;
    col[i4] = c[0]; col[i4 + 1] = c[1]; col[i4 + 2] = c[2]; col[i4 + 3] = p.a ?? 1;
    delay[i] = p.d ?? r();
  }
  return { pos, col, delay, spread: o.spread, size: o.size, drift: o.drift };
}

// Rasterise a drawing on a stage-sized canvas and collect lit pixels.
const cv = document.createElement('canvas');
cv.width = 1920; cv.height = 1080;
const cx = cv.getContext('2d', { willReadFrequently: true });
function sample(draw, step = 2, pick) {
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.clearRect(0, 0, 1920, 1080);
  draw(cx);
  const d = cx.getImageData(0, 0, 1920, 1080).data, out = [];
  for (let y = 0; y < 1080; y += step) for (let x = 0; x < 1920; x += step) {
    const i = (y * 1920 + x) * 4;
    const p = pick(d[i], d[i + 1], d[i + 2], d[i + 3], x, y);
    if (p) { p.x = x - 960; p.y = 540 - y; out.push(p); }
  }
  return out;
}

export function nebula(N, o = {}) {
  const r = rng(o.seed ?? 11), pts = [];
  for (let i = 0; i < N; i++) {
    const band = r() < .38;
    const x = (r() - .5) * 2600;
    const y = band ? Math.sin(x / 420 + r() * .6) * 160 + (r() - .5) * 120 - 40 : (r() - .5) * 1600;
    const z = band ? -300 - r() * 500 : -150 - r() * 1700;
    pts.push({ x, y, z, c: r() < .3 ? C.white : r() < .6 ? C.holo : C.navy, a: (band ? .55 : .3) * (o.alpha ?? 1) * (.4 + r()), d: r() });
  }
  return makeShape(N, pts, { share: 1, size: o.size ?? 2.1, drift: o.drift ?? 14, spread: .5 });
}

// The association logo: white line work bright, navy disc as a faint body. Ring text "writes" clockwise.
export function logo(N, img, cxS, cyS, diam) {
  const R = diam / 2;
  const pts = sample((g) => g.drawImage(img, 960 + cxS - R, 540 - cyS - R, diam, diam), 2, (r, gg, b, a, x, y) => {
    if (a < 120) return null;
    const lum = .3 * r + .59 * gg + .11 * b;
    const dx = (x - 960 - cxS) / R, dy = (540 - y - cyS) / R, rr = Math.hypot(dx, dy);
    if (lum > 150) {
      const ring = rr > .64;
      const ang = Math.atan2(dx, dy);                               // 0 at 12 o'clock, clockwise positive
      const d = ring ? Math.min(1, Math.max(0, (ang + 2.4) / 4.8)) : .25 + (dx + 1) * .3;
      return { c: C.white, a: 1, d };
    }
    return Math.random() < .3 ? { c: C.navy, a: .42, d: Math.random() * .5 } : null;
  });
  return makeShape(N, pts, { share: .86, size: 2.3, drift: 1.2, spread: .55, jitter: 1.4 });
}

export function text(N, str, o = {}) {
  const size = o.size ?? 300;
  const pts = sample((g) => {
    g.font = `${o.weight ?? 400} ${size}px ${o.font ?? 'NotoSerif'}`;
    g.textAlign = o.align ?? 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
    g.fillText(str, 960 + (o.x ?? 0), 540 - (o.y ?? 0));
  }, o.step ?? 2, (r, gg, b, a, x) => (a > 128 ? { c: o.color ?? C.white, a: 1, d: (x / 1920) * .8 + Math.random() * .2 } : null));
  return makeShape(N, pts, { share: o.share ?? .7, size: o.psize ?? 2.2, drift: 1.5, spread: .5, jitter: 1.5 });
}

export function fromPoints(N, pts, o = {}) { return makeShape(N, pts, o); }
export { sample };
