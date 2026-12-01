// Overview (O or M): every slide as a card, grouped by chapter; a click jumps there.
import { CHAPTERS } from '../chapters.js';

export function createOverview(stage, deck) {
  const ov = document.createElement('div');
  ov.className = 'overlay ov';
  ov.innerHTML = '<h2>总览</h2><p class="cap">点一页就跳过去。按 O 或 Esc 关闭。也可以直接输入页码再按回车。</p><div class="ov-body"></div>';
  stage.appendChild(ov);
  const body = ov.querySelector('.ov-body'), T = window.THUMBS || {};
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  body.innerHTML = CHAPTERS.map((c, k) => {
    const items = deck.slides.map((s, i) => [s, i]).filter(([s]) => s.ch === k);
    if (!items.length) return '';
    return `<div class="ov-ch"><b>${c.no}</b><strong>${c.name}</strong><em>${c.min ? c.min + ' 分钟' : '不计时'}</em></div><div class="ov-grid">` +
      items.map(([s, i]) => `<div class="ov-card${s.kind === 'break' ? ' ov-break' : ''}" data-i="${i}" data-interactive>` +
        (T[s.id] ? `<img src="${T[s.id]}" alt="">` : `<div class="ov-ph">${esc(s.title || '')}</div>`) +
        `<span><i>${i + 1}</i>${esc(s.title || '')}</span></div>`).join('') + '</div>';
  }).join('');
  body.addEventListener('click', (e) => {
    const c = e.target.closest('.ov-card');
    if (c) { toggle(false); deck.go(+c.dataset.i, 0); }
  });
  function toggle(force) {
    const open = force ?? !ov.classList.contains('open');
    if (open) deck.hud.closeAll();
    ov.classList.toggle('open', open);
    if (!open) return;
    ov.querySelectorAll('.ov-card').forEach((c) => c.classList.toggle('cur', +c.dataset.i === deck.cur));
    const cur = ov.querySelector('.ov-card.cur');
    if (cur) cur.scrollIntoView({ block: 'center' });
  }
  deck.actions.overview = () => toggle();
  return { toggle };
}
