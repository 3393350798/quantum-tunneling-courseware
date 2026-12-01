// Countdown ring for exercises and breaks. Live state only: (page, step) never depends on it.
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export const timerHtml = (sec, cap = '按 T 暂停或继续') => `<div class="timer" data-sec="${sec}" data-interactive>
  <svg viewBox="0 0 200 200"><circle class="tr-bg" cx="100" cy="100" r="88"/><circle class="tr-fg" cx="100" cy="100" r="88" pathLength="1"/></svg>
  <div class="tr-txt"><b>${fmt(sec)}</b><span>${cap}</span></div></div>`;

// Attach to the .timer inside a slide. start() resets to the full time; toggle() pauses or resumes.
export function timer(ctx) {
  if (ctx.state.timer) return ctx.state.timer;
  const el = ctx.$('.timer'), total = +el.dataset.sec, fg = el.querySelector('.tr-fg'), num = el.querySelector('b');
  let left = total, last = 0, id = 0;
  const draw = () => {
    fg.style.strokeDashoffset = String(1 - left / total);
    num.textContent = left > 0 ? fmt(Math.ceil(left)) : '时间到';
    el.classList.toggle('done', left <= 0);
  };
  const tick = () => {
    const now = Date.now();
    left = Math.max(0, left - (now - last) / 1000);
    last = now;
    draw();
    if (left <= 0) stop();
  };
  function stop() { clearInterval(id); id = 0; el.classList.add('paused'); }
  function run() { if (id || left <= 0) return; last = Date.now(); id = setInterval(tick, 250); el.classList.remove('paused'); }
  const api = {
    start() { stop(); left = total; draw(); if (!ctx.deck.shot) run(); },
    stop,
    toggle() { if (id) stop(); else run(); },
    get running() { return !!id; },
  };
  el.addEventListener('click', () => api.toggle());
  ctx.state.timer = api;
  draw();
  return api;
}
