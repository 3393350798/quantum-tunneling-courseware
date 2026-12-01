// The course's visual world: a dilution refrigerator seen from slightly above. Gold plates (the classical apparatus)
// shrink toward the cold end; the frost-blue chip hangs under the last one. Each station cover lights one plate and
// moves it into view; the pages of that station keep a dim copy of the same picture, so the descent stays continuous.
import gsap from 'gsap';
import * as THREE from 'three';
import { makeShape, rng } from '../fx/shapes.js';
import { BG } from './common.js';
import { CHAPTERS } from '../chapters.js';

const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const K = { gold: lin('#f3c77e'), brass: lin('#a77a3e'), frost: lin('#d2f3ff'), ice: lin('#78c6ea'), ember: lin('#ff8a5c') };

// Stage px, origin at the stage centre, y up. plates: [y, radius]. ZK keeps the depth shallow: with the camera at
// mid-height, full depth would show the upper plates from below.
export const F = { CX: 500, TILT: .22, ZK: .3, plates: [[400, 217], [300, 197], [200, 177], [105, 155], [15, 133], [-80, 110]], chip: [-232, 34] };

// Stations (index = chapter): plate lit on the cover (-1: the chip), temperature, shift that brings it to y = 120.
export const ST = [null,
  { plate: 0, temp: 300, label: '300 K', shift: -280 },
  { plate: 2, temp: 4, label: '4 K', shift: -80 },
  { plate: 4, temp: 0.1, label: '0.1 K', shift: 105 },
  { plate: -1, temp: 0.01, label: '0.01 K', tag: '芯片 · 0.01 K', shift: 352 }];

// o: all (every plate bright), lit (plate index), shift, dim (overall), chip (extra factor for chip and glow).
// Every variant draws the same points in the same order with the same seed, so a morph between two of them only
// moves and re-colours particles: the camera seems to travel along one machine.
function fridge(N, o = {}) {
  const r = rng(7), pts = [], { CX, TILT, ZK, plates } = F, sh = o.shift || 0, dim = o.dim ?? 1;
  const at = (R, t, y) => [CX + R * Math.cos(t), y + sh - R * TILT * Math.sin(t), R * Math.sin(t) * ZK];
  const push = (p, c, a, d) => pts.push({ x: p[0], y: p[1], z: p[2], c, a, d });
  plates.forEach(([y, R], i) => {
    const d0 = i / plates.length, a = dim * (o.all ? 1 : i === o.lit ? 1.15 : .4);
    for (let k = 0; k < R * 14; k++) {
      const t = r() * Math.PI * 2, p = at(R, t, y), front = Math.sin(t) > 0, j = r();
      push(p, K.gold, a * (front ? 1 : .55), d0);
      if (front) push([p[0], p[1] - 4 - j * 12, p[2]], K.gold, a * .45, d0);          // plate edge
      push([p[0], p[1] - 16, p[2]], K.brass, a * (front ? .5 : .25), d0);              // underside rim
    }
    for (let k = 0; k < R * R * .05; k++) push(at(Math.sqrt(r()) * R, r() * Math.PI * 2, y), K.brass, a * .16, d0);
    if (i < plates.length - 1) {                                                       // support rods
      const [y2, R2] = plates[i + 1];
      for (const t of [.6, 2.5, 4.3]) {
        const A = at(R * .7, t, y - 16), B = at(R2 * .7, t, y2);
        for (let s = 0; s <= 50; s++) push(A.map((v, m) => v + (B[m] - v) * s / 50), K.brass, .55 * dim * (o.all ? 1 : .7), s / 50 * .6);
      }
    }
  });
  for (let c = 0; c < 6; c++) {                                                        // coax down to the chip
    const ph = c / 6 * Math.PI * 2;
    for (let i = 0; i <= 400; i++) { const t = i / 400; push(at(34 + 10 * Math.sin(t * 9 + ph), ph + t * 2.2, 400 - t * 590), K.ice, .38 * dim, t); }
  }
  // At station 1 the camera is at the top plate and the chip would sit on the HUD bar, so it is left out of view.
  const [CY, S] = F.chip, cm = CY + sh < -420 ? 0 : dim * (o.chip ?? 1);
  for (let s = 0; s <= 60; s++) push([CX, -96 + sh + (CY + S + 100) * s / 60, 0], K.gold, .9 * cm, s / 60 * .6);  // cold finger
  const along = (A, B, n, a) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n; push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, 0], K.frost, a, 1); } };
  const frame = [[-S, -S], [S, -S], [S, S], [-S, S]];
  frame.forEach((A, i) => along([CX + A[0], CY + sh + A[1]], [CX + frame[(i + 1) % 4][0], CY + sh + frame[(i + 1) % 4][1]], 150, cm * 1.9));
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy]) => {               // bond pads at the corners
    for (let i = 0; i < 260; i++) push([CX + sx * (S - 7 + (r() - .5) * 6), CY + sh + sy * (S - 7 + (r() - .5) * 6), 0], K.frost, cm * 1.7, 1);
  });
  const G = 11, span = S - 6, ticks = [];
  for (let g = G; g < span - 2; g += G) ticks.push(g);
  ticks.forEach((g) => {                                                    // wiring grid, drawn as lines
    along([CX - g, CY + sh - span], [CX - g, CY + sh + span], 14, cm * .9);
    along([CX + g, CY + sh - span], [CX + g, CY + sh + span], 14, cm * .9);
    along([CX - span, CY + sh - g], [CX + span, CY + sh - g], 14, cm * .9);
    along([CX - span, CY + sh + g], [CX + span, CY + sh + g], 14, cm * .9);
  });
  along([CX - span, CY + sh], [CX + span, CY + sh], 60, cm * 1.3);           // centre cross, brighter
  along([CX, CY + sh - span], [CX, CY + sh + span], 60, cm * 1.3);
  ticks.forEach((gx) => ticks.forEach((gy) => [[-gx, -gy], [gx, -gy], [-gx, gy], [gx, gy]]
    .forEach(([x, y]) => push([CX + x, CY + sh + y, 0], K.frost, cm * 1.6, 1))));
  for (let k = 0; k < 6000; k++) {                                                     // cold glow around the chip
    const t = r() * Math.PI * 2, s = 44 + Math.pow(r(), 2.2) * 190, f = 1 - (s - 44) / 190;
    push([CX + Math.cos(t) * s, CY + sh + Math.sin(t) * s * .8, (r() - .5) * 120], r() < .25 ? K.frost : K.ice, cm * .85 * f * Math.sqrt(f), 1);
  }
  return makeShape(N, pts, { seed: 101, share: .9, size: 2.1, drift: 1, spread: o.spread ?? .5, jitter: 1, ambient: .2 * Math.max(dim, .5) });
}

// Room-temperature haze for the cover before it cools: embers, sparser on the left where the title sits.
function heat(N) {
  const r = rng(29), pts = [];
  for (let i = 0; i < N; i++) {
    const x = (Math.pow(r(), .7) - .35) * 2200;
    pts.push({ x, y: (r() - .5) * 1300, z: -100 - r() * 1300, c: r() < .55 ? K.ember : r() < .7 ? K.gold : K.brass,
      a: (.22 + r() * .5) * (x > 0 ? 1 : .45), d: r() });
  }
  return makeShape(N, pts, { seed: 30, share: 1, size: 2.4, drift: 34, spread: .6 });
}

export const shapes = { heat, fridge: (N) => fridge(N, { all: true }) };
ST.forEach((s, k) => {
  if (!s) return;
  shapes['st' + k] = (N) => fridge(N, { lit: s.plate, shift: s.shift, spread: .25, chip: k === 4 ? 0 : 1 });   // c04-cover shows the real chip
  shapes['bg' + k] = (N) => fridge(N, { lit: -9, shift: s.shift, dim: .26, chip: .5, spread: .25 });
});
shapes.bg0 = (N) => fridge(N, { lit: -9, dim: .26, chip: .5 });
shapes.bg5 = shapes.bg0;
shapes.bg6 = shapes.bg0;

// Background tints (centre, edge): a little colder at each station. Text contrast checked against the brightest one.
const TINT = { heat: ['#3a2418', '#0a0604'], 0: ['#12324a', '#030a12'], 1: ['#1b3448', '#04090f'], 2: ['#143247', '#030a12'],
  3: ['#0f3048', '#020a13'], 4: ['#0a2c4a', '#020815'], 5: ['#12324a', '#030a12'], 6: ['#12324a', '#030a12'] };
export const tintTo = (ctx, k, instant) => { const t = TINT[k]; if (t) ctx.fx.world.setTint(t[0], t[1], instant || ctx.deck.shot); };

// Explain, quiz and exercise pages of chapter ch sit in front of a dim copy of that station's picture.
// o.alpha dims the field further on pages where a 3D rig carries the picture.
BG.show = (ctx, o = {}) => { tintTo(ctx, ctx.def.ch, o.instant); ctx.fx.show('bg' + ctx.def.ch, { dur: 1.6, swirl: 0, instant: o.instant, alpha: o.alpha }); };

const NUM = '〇一二三四五六';
export const fmtK = (t) => (t >= 10 ? t.toFixed(0) : t >= 1 ? t.toFixed(1) : t >= .1 ? t.toFixed(2) : t.toFixed(3))
  .replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');

// The temperature readout rolls (on a log scale) from the previous station to this one, while the warp settles.
function roll(ctx, from, to, instant) {
  const b = ctx.$('.ph-temp b');
  if (ctx.state.roll) { ctx.state.roll.kill(); ctx.state.roll = null; }
  if (instant || from === to) { b.textContent = fmtK(to); return; }
  const v = { x: Math.log10(from) };
  b.textContent = fmtK(from);
  const tw = gsap.to(v, { x: Math.log10(to), duration: 1.6, delay: .8, ease: 'power2.inOut',
    onUpdate: () => { b.textContent = fmtK(10 ** v.x); }, onComplete: () => ctx.busy.delete(done) });
  const done = { finish() { tw.progress(1); } };
  ctx.state.roll = tw;
  ctx.busy.add(done);
}

// Station cover: kicker, rolling temperature, title, one-line promise, topics; the fridge moves to the lit plate.
export function stationCover({ id, ch, lead, notes = '', min = 0.3, keepChip = false }) {
  const c = CHAPTERS[ch], s = ST[ch], prev = ST[ch - 1];
  const [tag, name] = c.name.includes('：') ? c.name.split('：') : ['', c.name];
  const kick = `第${NUM[ch]}站` + (tag && tag !== s.label ? ` · ${tag}` : '');
  const [py, pr] = s.plate >= 0 ? F.plates[s.plate] : [F.chip[0], F.chip[1] + 8];
  return {
    id, ch, kind: 'cover', title: `第${NUM[ch]}站 ${s.label}`, min, steps: 0, transition: 'warp', cls: 'ph-st',
    notes: (c.goal ? `【目标】${c.goal}\n` : '') + notes,
    html: `<div class="ph-st-text"><p class="ph-kick">${kick}</p><p class="ph-temp"><b>${fmtK(s.temp)}</b> K</p>
        <div class="h1">${name}</div><p class="lead">${lead}</p>
        <div class="cc-topics">${c.topics.map((t) => `<span class="chip">${t}</span>`).join('')}</div></div>
      <p class="ph-ptag" style="${keepChip ? 'left:1300px;top:900px' : `left:${960 + F.CX + pr + 22}px;top:${540 - (py + s.shift)}px`}">${s.tag || s.label}</p>`,
    enter(ctx, o) {
      tintTo(ctx, ch, o.instant);
      ctx.fx.show('st' + ch, { delay: o.instant ? 0 : .7, dur: 2, swirl: 0, instant: o.instant });
      roll(ctx, prev ? prev.temp : s.temp, s.temp, o.instant);
      const p = ctx.$('.ph-ptag');
      gsap.killTweensOf(p);
      if (o.instant) gsap.set(p, { opacity: 1 }); else gsap.fromTo(p, { opacity: 0 }, { opacity: 1, duration: .8, delay: 2.2 });
    },
    leave(ctx) { if (ctx.state.roll) ctx.state.roll.kill(); gsap.killTweensOf(ctx.$('.ph-ptag')); },
  };
}
