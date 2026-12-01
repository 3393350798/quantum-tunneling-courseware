import { CHAPTERS } from './chapters.js';

const $ = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

const HELP = [
  ['→ ↓ 空格 PgDn', '下一步 / 下一页'], ['← ↑ PgUp', '上一步 / 上一页'], ['数字 + 回车', '跳到指定页'],
  ['O', '总览，点缩略图跳转'], ['S', '讲者视图（第二个窗口）'], ['E', '展开或收起详细说明'], ['T', '练习计时：暂停 / 继续'],
  ['F 或 F5', '全屏'], ['B 或 .', '黑屏'], ['W 或 ,', '白屏'], ['C', '鼠标翻页模式'], ['L', '亮场模式（开灯上课）'],
  ['Q', '切换画质（卡顿时用）'], ['D', '课前自检和基准测试'], ['H 或 ?', '显示本帮助'],
];

export function createHud(stage, deck) {
  const hud = $(`<div id="hud"><div class="hud-chapter"><b></b><span></span></div>
    <div class="hud-track"></div><div class="hud-page"><b></b><span></span><div class="hud-dots"></div></div></div>`);
  stage.appendChild(hud);
  const track = hud.querySelector('.hud-track');
  const segs = CHAPTERS.map((c, k) => {
    const s = $(`<div class="hud-seg" title="${c.no} ${c.name}（${c.min} 分钟）"></div>`);
    s.style.flex = String(c.min ? Math.max(c.min, 3) : 1);
    s.addEventListener('click', () => deck.gotoChapter(k));
    track.appendChild(s);
    return s;
  });

  const help = $(`<div class="overlay" id="help"><h2>演讲者按键</h2><p class="cap">按 H 关闭</p>
    <div class="help-grid">${HELP.map(([k, v]) => `<div>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join('')}</div><div>${v}</div>`).join('')}</div></div>`);
  stage.appendChild(help);

  const toast = $('<div id="toast"></div>');
  const jump = $('<div id="jump"></div>');
  stage.append(toast, jump);
  let toastT = 0;

  const overlays = () => [...stage.querySelectorAll('.overlay.open')];
  const closeAll = () => overlays().forEach((o) => o.classList.remove('open'));

  return {
    update(i, step) {
      const def = deck.slides[i];
      const ch = def.ch;
      hud.classList.toggle('hidden', def.hud === false);
      hud.querySelector('.hud-chapter b').textContent = CHAPTERS[ch].no;
      hud.querySelector('.hud-chapter span').textContent = CHAPTERS[ch].name;
      hud.querySelector('.hud-page b').textContent = String(i + 1).padStart(2, '0');
      hud.querySelector('.hud-page span').textContent = '/ ' + String(deck.slides.length).padStart(2, '0');
      const inCh = deck.slides.map((s, k) => [s, k]).filter(([s]) => s.ch === ch);
      const pos = inCh.findIndex(([, k]) => k === i);
      segs.forEach((s, k) => {
        const f = k < ch ? 100 : k > ch ? 0 : ((pos + (def.steps ? (step + 1) / (def.steps + 1) : 1)) / inCh.length) * 100;
        s.style.setProperty('--fill', f.toFixed(1) + '%');
        s.classList.toggle('cur', k === ch);
      });
      const dots = hud.querySelector('.hud-dots');
      dots.innerHTML = def.steps ? Array.from({ length: def.steps + 1 }, (_, k) => `<i class="${k <= step ? 'on' : ''}"></i>`).join('') : '';
    },
    toggleHelp() { const open = !help.classList.contains('open'); closeAll(); help.classList.toggle('open', open); },
    anyOpen: () => overlays().length > 0,
    closeAll,
    toast(msg) {
      toast.textContent = msg; toast.classList.add('show');
      clearTimeout(toastT); toastT = setTimeout(() => toast.classList.remove('show'), 2600);
    },
    jumpBuffer(txt) { jump.textContent = txt ? '跳到第 ' + txt + ' 页' : ''; jump.classList.toggle('show', !!txt); },
  };
}
