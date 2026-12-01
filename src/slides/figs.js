// SVG helpers for the application pages (design.md §7: device sketches are drawn in code, never photographs).
import gsap from 'gsap';
// Colours come from css/phys2.css: .ar.g gold, .ar.q frost, .ar.i ice, .ar.e ember.

// An arrow from (x1, y1) to (x2, y2): a shaft of width w and a filled head.
export const ar = (x1, y1, x2, y2, cls = 'g', w = 5) => {
  const a = Math.atan2(y2 - y1, x2 - x1), h = 22, bx = x2 - Math.cos(a) * h * .8, by = y2 - Math.sin(a) * h * .8;
  const px = -Math.sin(a) * h * .5, py = Math.cos(a) * h * .5, f = (v) => v.toFixed(1);
  return `<g class="ar ${cls}"><path d="M${x1} ${y1}L${f(bx)} ${f(by)}" style="stroke-width:${w}" fill="none"/>`
    + `<path d="M${x2} ${y2}L${f(bx + px)} ${f(by + py)}L${f(bx - px)} ${f(by - py)}Z"/></g>`;
};

// A row of small circles (electrons) at y, one per x.
export const dots = (xs, y, cls = 'e', r = 10) => xs.map((x) => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`).join('');

// Log-scale ticks: n decade lines between y0 (top) and y1 (bottom), faint.
export const decades = (x0, x1, y0, y1, n) => Array.from({ length: n + 1 }, (_, i) => {
  const y = y0 + (y1 - y0) * i / n;
  return `<line x1="${x0}" x2="${x1}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="rgba(210,243,255,.12)" stroke-width="1.5"/>`;
}).join('');

// Draw SVG strokes in (stroke-dashoffset), one after another, on a timeline that more() may extend (fades, labels).
// Registers in ctx.busy so → finishes it; instant jumps to the end. Not for dashed strokes (the dash pattern is replaced
// while drawing and cleared at the end).
export function drawIn(ctx, els, { dur = 1.4, delay = 0, stagger = .35, instant = false, ease = 'power2.inOut', more } = {}) {
  const reset = () => els.forEach((el) => { el.style.strokeDasharray = ''; el.style.strokeDashoffset = ''; });
  if (ctx.state.drawn) { ctx.state.drawn.kill(); ctx.busy.delete(ctx.state.drawDone); }
  const tl = gsap.timeline({ onComplete: () => { reset(); ctx.busy.delete(done); } });
  const done = { finish() { tl.progress(1); } };
  els.forEach((el) => { const L = el.getTotalLength() + 1; el.style.strokeDasharray = `${L} ${L}`; el.style.strokeDashoffset = L; });
  tl.to(els, { strokeDashoffset: 0, duration: dur, stagger, ease }, delay);
  if (more) more(tl);
  ctx.state.drawn = tl; ctx.state.drawDone = done;
  if (instant) { tl.progress(1); return tl; }
  ctx.busy.add(done);
  return tl;
}
