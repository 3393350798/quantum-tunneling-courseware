// c01-stm: 扫描隧道显微镜：一个个看见原子 (design.md §4). Split off the old head page. The 3D rig 'stm': a gold tip scans
// a lattice of atoms, the tunnelling thread brightens over each atom and the trace is drawn behind. Steps: 0 the scan,
// 1 the numbers (gap under 1 nm, 0.1 nm → about ten times), 2 IBM's film made by moving molecules one at a time.
import { BG } from './common.js';
import { tintTo } from './fridge.js';
import { countUp } from '../ui/widgets.js';

const AT = { at: [1300, 690], scale: 1.0 };
const LEADS = ['针尖扫过样品表面，和表面之间留一道不到 1 nm 的缝，电子隧穿过这道缝，形成电流。',
  '缝每变 0.1 nm，电流变约十倍。针尖经过一个原子的顶上，电流猛涨一下，一行行扫过去，就画出了原子。',
  '它还能动手：2013 年，IBM 用它把一氧化碳分子一个个挪到指定位置，拍成一部定格动画。'];

export const stm = {
  id: 'c01-stm', ch: 1, kind: 'highlight', title: '扫描隧道显微镜：一个个看见原子', min: 1.0, steps: 2, cls: 'ph-rigpage ph-stm',
  html: `<div class="title-zone"><div class="h2">扫描隧道显微镜：一个个看见原子</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span${i ? ` data-step="${i}"` : ''}${i < 2 ? ` data-hide="${i + 1}"` : ''}>${t}</span>`).join('')}</p></div>
    <div class="ph-stm-cards">
      <div class="ph-panel" data-step="1" data-hide="2"><p class="ph-big"><span data-o="x">10</span> 倍<small>缝变 0.1 nm</small></p><p class="small">电流对距离极其敏感，所以能分辨一个原子的起伏。</p></div>
      <div class="ph-panel" data-step="2"><p class="ph-big"><span data-o="f">242</span> 帧<small>每帧 45 nm × 25 nm</small></p><p class="small">《一个男孩和他的原子》，吉尼斯纪录里最小的定格动画。1981 年发明的这台显微镜，1986 年获诺贝尔奖。</p></div>
    </div>
    <div class="rig-hit ph-stm-hit" data-interactive></div>
    <p class="ph-riglab to-l" data-anchor="tip">针尖</p>
    <p class="ph-riglab" data-anchor="trace">扫描曲线：电流的高低</p>
    <p class="cap ph-stm-note">亮线的亮度就是隧穿电流：针尖越近越亮。模型是示意，不是实物比例。</p>`,
  notes: `【要点】扫描隧道显微镜靠隧穿电流对距离的极端敏感，一个个看见原子，还能一个个挪动原子。
【过渡】推进：磁头读的是磁化方向；同一个“极其敏感”，换成读距离，就能看见原子。
【操作】进页时针尖一直在扫，背后的曲线一路画出原子的起伏。按 → 出现“十倍”；再按 → 讲 IBM 的定格动画。模型可以用鼠标拖动旋转。
【讲稿】同一个“极其敏感”，换成读距离，就是扫描隧道显微镜。一根很尖的针，离样品表面不到 1 纳米，只有几个原子那么远，电子隧穿过这道缝，形成电流。（按 →）缝每变 0.1 纳米，电流就变大约十倍。所以针尖经过一个原子的顶上，电流猛涨一下；离开，又落下去。一行一行扫过去，后面这条曲线就把原子一个个画出来了。（按 →）它不光能看，还能动手。2013 年，IBM 用它把一氧化碳分子一个个挪到指定位置，每摆一次拍一帧，一共 242 帧，拍成一部定格动画，叫《一个男孩和他的原子》，是吉尼斯世界纪录里最小的定格动画。这台显微镜 1981 年发明，1986 年就拿了诺贝尔奖。
【出处】Binnig, Nobel Lecture 1986（针尖与样品间距几个埃）；0.1 nm 约十倍，按功函数 4.5～5 eV 估算为 8.8～9.9 倍；Guinness World Records "Smallest stop-motion film"（IBM，2013，242 帧，每帧 45 nm × 25 nm）；扫描隧道显微镜 1981 年发明，1986 年诺贝尔物理学奖。`,
  enter(ctx, o) {
    tintTo(ctx, 1, o.instant);
    BG.show(ctx, { ...o, alpha: .25 });
    const r = ctx.fx.rig('stm');
    r.show({ ...AT, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0;
    if (s === 1) countUp(ctx.$('[data-o="x"]'), 10, { from: 1, dur: 1.2, instant: inst });
    if (s === 2) countUp(ctx.$('[data-o="f"]'), 242, { dur: 1.6, instant: inst });
  },
};
