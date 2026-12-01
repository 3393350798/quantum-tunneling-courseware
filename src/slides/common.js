import { CHAPTERS } from '../chapters.js';
import { highlight, typewriter, typeInto } from '../ui/code.js';
import { timer, timerHtml } from '../ui/timer.js';

// Slide def fields (see _src/engine.md): id, ch, kind, title, notes, min, steps, html, cls, transition, hud,
// enter(ctx, o), step(ctx, s, o), leave(ctx). step() must set the slide to state s from scratch (idempotent).

export const A = () => window.ASSETS || {};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Background of explain, quiz and exercise pages. A course may replace BG.show (fridge.js does) to give each chapter its own field.
export const BG = { show: (ctx, o) => ctx.fx.show('nebula', o) };

// Expandable "详细说明" panel, anchored by its bottom-right corner (stage px). E or a click toggles it.
export const detail = (title, inner, right = 140, bottom = 120) => `
  <div class="detail" style="right:${right}px;bottom:${bottom}px" data-interactive>
    <button class="detail-head">${title}<kbd>E</kbd></button>
    <div class="detail-body"><div><div class="detail-inner">${inner}</div></div></div>
  </div>`;

// Code window. lang: 'py' | 'sh' | 'json' | 'toml' | ''. o: { w, fs, num = true }.
export const codeWin = (src, lang, title, o = {}) => `<div class="window"${o.w ? ` style="width:${o.w}px"` : ''}><div class="bar"><i></i><i></i><i></i><span>${title}</span></div>
  <pre class="code${o.num === false ? '' : ' num'}"${o.fs ? ` style="font-size:${o.fs}px"` : ''}>${highlight(src, lang)}</pre></div>`;

// Bilibili embed: the cover is the static state; a click swaps in the player (needs the network).
export const video = (key, bvid, meta) => `
  <div class="video" data-bvid="${bvid}" data-interactive data-clip-ok><img alt="" data-asset="${key}"><div class="play"></div><div class="meta">${meta}</div></div>`;
export function bindVideo(ctx) {
  const v = ctx.$('.video');
  if (!v || v.dataset.bound) return;
  v.dataset.bound = 1;
  v.addEventListener('click', () => {
    if (v.querySelector('iframe')) return;
    if (!navigator.onLine) { ctx.deck.hud.toast(`没有网络，视频放不了。课后在 B 站搜 ${v.dataset.bvid}`); return; }
    v.insertAdjacentHTML('beforeend', `<iframe allow="autoplay; fullscreen" allowfullscreen
      src="https://player.bilibili.com/player.html?bvid=${v.dataset.bvid}&page=1&autoplay=1&danmaku=0&high_quality=1"></iframe>`);
    v.querySelector('.play').style.display = 'none';
  });
}
export function unbindVideo(ctx) {
  const v = ctx.$('.video'), f = v && v.querySelector('iframe');
  if (f) { f.remove(); v.querySelector('.play').style.display = ''; }
}

// Chapter cover: huge outlined numeral, title, promise, topics; particles form the chapter emblem.
export function chapterCover({ id, ch, lead, emblem, notes = '', min = 0.5 }) {
  const c = CHAPTERS[ch];
  return {
    id, ch, kind: 'cover', title: '章节封面', notes: (c.goal ? `【目标】${c.goal}\n` : '') + notes, min, steps: 0, transition: 'warp', cls: 'cc',
    html: `<div class="cc-num">${c.no}</div>
      <div class="cc-text"><div class="h1">${c.name}</div><p class="lead">${lead}</p>
      <div class="cc-topics">${c.topics.map((t) => `<span class="chip">${t}</span>`).join('')}<span class="chip">${c.min} 分钟</span></div></div>`,
    enter(ctx, o) { ctx.fx.show(emblem, { delay: o.instant ? 0 : .8, dur: 2.2, swirl: .9, instant: o.instant }); },
  };
}

// Multiple-choice quiz. Click an option to answer; → reveals the answer if nobody picked.
// fill (here and in points, compare): centre the block in the space under the title, slightly larger; false keeps it top-aligned.
export function quiz({ id, ch, title, q, code, lang = 'py', opts, right, why, notes = '', min = 2, fill = true }) {
  const L = 'ABCD';
  // Overview and presenter list title: the question itself, shortened (the page heading stays 想一想).
  const plain = String(q).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  if (!title || title === '想一想') title = '小测：' + (plain.length > 20 ? plain.slice(0, 19) + '…' : plain);
  return {
    id, ch, kind: 'quiz', title, notes, min, steps: 1,
    html: `<div class="title-zone"><div class="h2">想一想</div><p class="lead" style="max-width:none">${q}</p></div>
      <div class="${fill ? 'mid ' : ''}row" style="gap:56px;align-items:flex-start">
        ${code ? `<div class="window quiz-code"><div class="bar"><i></i><i></i><i></i></div><pre class="code">${highlight(code, lang)}</pre></div>` : ''}
        <div class="grow col" style="gap:28px"><div class="opts">${opts.map((t, i) => `<div class="opt" data-k="${i}" data-interactive><b>${L[i]}</b><span>${t}</span></div>`).join('')}</div>
        <div class="flip"><div class="card"><div class="face">点选项作答，或按 → 直接揭晓</div><div class="face back">${why}</div></div></div></div>
      </div>`,
    enter(ctx, o) {
      BG.show(ctx, { instant: o.instant });
      if (ctx.state.bound) return;
      ctx.state.bound = true;
      ctx.$$('.opt').forEach((x) => x.addEventListener('click', () => pick(ctx, +x.dataset.k)));
    },
    step(ctx, s, o) {
      const os = ctx.$$('.opt');
      if (s === 0) { ctx.state.picked = null; os.forEach((x) => x.classList.remove('right', 'wrong', 'fade')); ctx.$('.flip').classList.remove('open'); return; }
      reveal(ctx, o.instant);
    },
  };
  function pick(ctx, k) {
    if (ctx.deck.step !== 0) return;
    ctx.state.picked = k;
    const o = ctx.$$('.opt')[k];
    if (k !== right) { o.classList.remove('wrong'); void o.offsetWidth; o.classList.add('wrong'); }
    setTimeout(() => ctx.deck.go(ctx.i, 1), k === right ? 0 : 700);
  }
  function reveal(ctx, instant) {
    const os = ctx.$$('.opt');
    os.forEach((x, i) => { x.classList.toggle('right', i === right); x.classList.toggle('fade', i !== right && i !== ctx.state.picked); });
    ctx.$('.flip').classList.add('open');
    if (!instant) ctx.fx.burstAt(os[right], ctx.state.picked === right ? '#74e8b8' : '#d2f3ff');
  }
}

// Hands-on exercise. Step 0: task + hint + countdown (starts on entering; T or a click pauses it).
// Step 1: the task fades out and the reference answer (and its output) takes its place.
export function exercise({ id, ch, title, task, hint, bonus, sec = 240, answer, lang = 'py', file = '参考答案', output, notes = '', min }) {
  return {
    id, ch, kind: 'exercise', title: '练习：' + title, notes, min: min ?? Math.round(sec / 60 + 1), steps: 1,
    html: `<div class="title-zone"><span class="ex-tag">动手</span><div class="h2">${title}</div></div>
      <div class="ex">
        <div class="ex-main">
          <div class="ex-task" data-hide="1"><div class="ex-body">${task}</div>
            ${hint ? `<div class="ex-hint"><b>提示</b><div>${hint}</div></div>` : ''}</div>
          <div class="ex-ans" data-step="1">${codeWin(answer, lang, file)}
            ${output ? `<div class="window ex-out"><div class="bar"><span>运行结果</span></div><pre class="term">${esc(output)}</pre></div>` : ''}</div>
        </div>
        <div class="ex-side">${timerHtml(sec)}${bonus ? `<div class="ex-bonus"><b>做完了？</b><div>${bonus}</div></div>` : ''}</div>
      </div>`,
    enter(ctx, o) { timer(ctx).start(); BG.show(ctx, { instant: o.instant }); },
    leave(ctx) { if (ctx.state.timer) ctx.state.timer.stop(); },
  };
}

// Break page with a large countdown and a calm field.
export function breakPage({ id, ch = 4, next, sec = 600, notes = '', min = 10 }) {
  return {
    id, ch, kind: 'break', title: '课间休息', notes, min, steps: 0, transition: 'depth',
    html: `<div class="brk"><div class="brk-label">课间休息</div>${timerHtml(sec)}
      <p class="lead">站起来走一走，喝口水。环境还没装好的同学，现在找助教。</p>
      <p class="small">回来以后：${next}</p></div>`,
    enter(ctx, o) { timer(ctx).start(); ctx.fx.show('nebula', { dur: 3, swirl: .3, instant: o.instant }); },
    leave(ctx) { if (ctx.state.timer) ctx.state.timer.stop(); },
  };
}

// Code that types out step by step, beside an output pane and one callout per step.
// stops[s] = lines visible after step s; marks[s] = highlighted line indexes; out[s] = whole output text after step s;
// say[s] = callout html for step s (only the current one shows). steps = stops.length - 1.
export function codeDemo({ id, ch, title, lead, file = 'demo.py', code, lang = 'py', stops, marks = [], out, say = [], notes = '', min = 2, w = 1000, extra = '' }) {
  return {
    id, ch, kind: 'explain', title, notes, min, steps: stops.length - 1,
    html: `<div class="title-zone"><div class="h2">${title}</div>${lead ? `<p class="lead" style="max-width:none">${lead}</p>` : ''}</div>
      <div class="row" style="gap:48px;align-items:flex-start">${codeWin(code, lang, file, { w })}
        <div class="grow col" style="gap:30px">
          ${out ? '<div class="window"><div class="bar"><span>运行结果</span></div><pre class="term demo-out"></pre></div>' : ''}
          <div class="says">${say.map((h, i) => (h ? `<p class="say" data-at="${i}">${h}</p>` : '')).join('')}</div></div>
      </div>${extra}`,
    enter(ctx, o) { ctx.state.tw = ctx.state.tw || typewriter(ctx.$('.code')); BG.show(ctx, { instant: o.instant }); },
    step(ctx, s, o) {
      const tw = ctx.state.tw, inst = o.instant || o.dir < 0, pane = ctx.$('.demo-out');
      const show = (k) => { if (pane) { pane.textContent = (out && out[k]) || ''; pane.parentElement.classList.toggle('empty', !pane.textContent); } };
      tw.mark(marks[s] || []);
      ctx.$$('.say').forEach((p) => p.classList.toggle('cur', +p.dataset.at === s));
      if (inst || s === 0 || stops[s] === stops[s - 1]) { tw.show(stops[s]); show(s); return; }
      show(s - 1);
      typeInto(ctx, tw, stops[s - 1], stops[s], 40, () => show(s));
    },
  };
}

// Up to four short points (head + body), revealed one per step after the first.
// side sits after the points in the flow; pass fill: false when it is in the flow too (an absolute side is fine).
export function points({ id, ch, title, lead, items, side = '', notes = '', min = 2, reveal = true, cols = items.length > 3 ? 2 : 1, fill = true }) {
  return {
    id, ch, kind: 'explain', title, notes, min, steps: reveal ? items.length - 1 : 0,
    html: `<div class="title-zone"><div class="h2">${title}</div>${lead ? `<p class="lead" style="max-width:none">${lead}</p>` : ''}</div>
      <div class="${fill ? 'mid ' : ''}pts c${cols}">${items.map(([h, b], i) => `<div class="pt"${reveal && i ? ` data-step="${i}"` : ''}><b>${h}</b><p>${b}</p></div>`).join('')}</div>${side}`,
    enter(ctx, o) { BG.show(ctx, { instant: o.instant }); },
  };
}

// Two columns side by side. tone: 'bad' | 'good' | '' colours the column rule.
export function compare({ id, ch, title, lead, left, right, notes = '', min = 2, reveal = true, fill = true }) {
  const col = (c, k) => `<div class="cmp-col ${c.tone || ''}"${reveal && k ? ' data-step="1"' : ''}><div class="h3">${c.h}</div>
    <ul>${c.items.map((t) => `<li>${t}</li>`).join('')}</ul></div>`;
  return {
    id, ch, kind: 'explain', title, notes, min, steps: reveal ? 1 : 0,
    html: `<div class="title-zone"><div class="h2">${title}</div>${lead ? `<p class="lead" style="max-width:none">${lead}</p>` : ''}</div>
      <div class="${fill ? 'mid ' : ''}cmp">${col(left, 0)}${col(right, 1)}</div>`,
    enter(ctx, o) { BG.show(ctx, { instant: o.instant }); },
  };
}
