// Scratch: one page per rig, for checking the 3D layer. Not in the course.
import { BG } from './common.js';
import { shapes } from './fridge.js';
export { shapes };
const K = ['barrier', 'stm', 'pairs', 'junction', 'washboard', 'fridge3d', 'bloch', 'ladder', 'chip'];
export default K.map((k, i) => ({
  id: 'c99-' + k, ch: 1, kind: 'explain', title: k, min: 0, steps: 2, notes: '',
  html: `<div class="title-zone"><div class="h2">${k}</div></div>`,
  enter(ctx, o) { BG.show(ctx, { ...o, alpha: .35 }); ctx.fx.rig(k).show({ at: [1100, 600], instant: o.instant }); },
  step(ctx, s) {
    const r = ctx.fx.rig(k);
    if (k === 'barrier') r.set(s, { instant: true });
    if (k === 'pairs') r.setCold(s > 0, { instant: true });
    if (k === 'junction') { r.explode(s ? 1 : 0, { instant: true }); r.flow(s > 0); r.phase(s > 1); r.snap(); }
    if (k === 'washboard') r.mode(['drive', 'tunnel', 'levels'][s], { s: s === 2 ? .55 : .5, mw: true, ok: true });
    if (k === 'fridge3d') { r.focus(s === 2 ? 'all' : s * 5, { instant: true }); r.light(s * 5, { instant: true }); }
    if (k === 'bloch') r.to(s * 1.2, { instant: true, spin: 1 });
    if (k === 'ladder') r.drive(s > 0);
    if (k === 'chip') { if (s === 2) r.code(5); else r.light(s ? 225 : 40, { instant: true }); }
  },
}));
