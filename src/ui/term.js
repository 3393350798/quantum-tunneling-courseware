import { highlight, typewriter } from './code.js';

// Terminal sequencer: prompt lines ('p') type out, output lines ('o') appear at once. Busy-aware (→ completes it).
// lines: [['p' | 'o', text], ...]; stops[s] = number of lines visible after step s.
export function term(ctx, lines, stops, s, inst) {
  const tw = ctx.state.tw, a = s ? stops[s - 1] : 0, b = stops[s];
  if (inst) { tw.show(b); return; }
  let i = a, tid = 0, dead = false;
  const h = { finish() { dead = true; clearTimeout(tid); tw.show(b); ctx.busy.delete(h); } };
  const next = () => {
    if (dead) return;
    if (i >= b) { ctx.busy.delete(h); return; }
    const k = i++;
    if (lines[k][0] === 'p') tw.type(k, k + 1, 32, () => { tid = setTimeout(next, 260); });
    else { tw.show(k + 1); tid = setTimeout(next, 110); }
  };
  ctx.busy.add(h);
  tw.show(a);
  next();
}

export const termHtml = (lines, title, w, fs = 28) => `<div class="window" style="width:${w}px"><div class="bar"><i></i><i></i><i></i><span>${title}</span></div>
  <pre class="code" style="font-size:${fs}px;padding:18px 26px">${highlight(lines.map((l) => l[1]).join('\n'), 'sh')}</pre></div>`;

export const initTerm = (ctx, lines) => {
  if (ctx.state.tw) return;
  ctx.state.tw = typewriter(ctx.$('.code'));
  ctx.$$('.code .l').forEach((l, i) => lines[i][0] === 'o' && l.classList.add('o'));
};
