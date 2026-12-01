// c02-snspd: 一个光子就够了：量子通信的探测器 (design.md §4). The 3D rig 'snspd': a meandering superconducting nanowire on
// a chip; a photon falls, the spot it hits stops being superconducting (ember hot spot), a voltage pulse runs on the
// back panel. Steps: 0 the wire waiting, 1 photons start arriving, 2 the two numbers.
import { BG } from './common.js';
import { tintTo } from './fridge.js';
import { countUp } from '../ui/widgets.js';

const AT = { at: [1330, 680], scale: .92 };
const LEADS = ['光子是光的最小一份。怎么发现一个光子？用一根超导纳米线：约一百纳米宽，来回折叠铺满一小块，冷到几开，电流刚好压在临界值下。',
  '光子打中一点，那一点失去超导，电阻突然出现，电压跳出一个脉冲。一个光子，一次“嘀”。',
  '这样的探测器，最好的能到 95% 以上。它是量子通信的眼睛，也用在光量子计算机里。'];

export const snspd = {
  id: 'c02-snspd', ch: 2, kind: 'explain', title: '一个光子就够了：量子通信的探测器', min: 1.4, steps: 2, cls: 'ph-rigpage ph-sn',
  html: `<div class="title-zone"><div class="h2">一个光子就够了：量子通信的探测器</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span${i ? ` data-step="${i}"` : ''}${i < 2 ? ` data-hide="${i + 1}"` : ''}>${t}</span>`).join('')}</p></div>
    <div class="ph-sn-cards">
      <div class="ph-panel" data-hide="1"><b class="h3">超导纳米线</b><p class="small">约 100 nm 宽，几个开尔文。电流压在临界值下面，一点扰动就能让它失去超导。</p></div>
      <div class="ph-panel" data-step="1" data-hide="2"><b class="h3">一个光子，一个脉冲</b><p class="small">打中的地方变热、出现电阻，电流被挤开，两端跳出一个电压脉冲；几十纳秒后又恢复超导，等下一个。</p></div>
      <div class="ph-panel" data-step="2"><p class="ph-big"><span data-o="e">95</span>%<small>以上</small></p><p class="small">实验室最好的探测效率：一百个光子，漏不到五个。</p></div>
      <div class="ph-panel" data-step="2"><p class="ph-big"><span data-o="k">1002</span> km<small>光纤</small></p><p class="small">2023 年中国科大的量子密钥分发，比北京到上海的直线距离略短。</p></div>
    </div>
    <div class="rig-hit ph-sn-hit" data-interactive></div>
    <p class="ph-riglab" data-anchor="trace" data-step="1">电压脉冲</p>
    <p class="ph-riglab" data-anchor="wire">超导纳米线</p>
    <p class="cap ph-sn-note" data-step="2">它靠的是超导，不是隧穿。但它是第四站“密码”的伏笔。</p>`,
  notes: `【要点】超导纳米线单光子探测器：一个光子让一小段超导线失去超导，产生一个电压脉冲；它是量子通信的探测器。要说明：它靠超导，不靠隧穿。
【过渡】推进：黑洞照片用的是超导隧道结；这一页换成只靠超导本身的探测器，也是第二站的重要应用，后面的密码页还会回来。
【操作】进页时纳米线在发光、等着。按 →，光子开始一个个落下，打中的地方冒出橙色热点，后面的屏上跳出一个个脉冲；再按 → 出现两个数字。别把它说成隧穿的应用，页面下方有一句说明。模型可以用鼠标拖动旋转。
【讲稿】上一页用的是超导隧道结，靠电子穿墙。这一页换一个：只靠超导本身的探测器，叫超导纳米线单光子探测器。光是一份一份的，最小的一份是一个光子。怎么发现一个光子？拿一根大约一百纳米宽的超导细线，来回折叠铺满一小块，就是右边这样，冷到几开，让电流刚好压在临界值下面。（按 →）一个光子打到线上，打中的那一点变热、失去超导，电阻突然出现，电压就跳出一个脉冲。一个光子，一次“嘀”。几十纳秒以后，它又恢复超导，等下一个光子。（按 →）这样的探测器，实验室里最好的探测效率能到 95% 以上，一百个光子漏不到五个；工程系统里加上滤波和光纤，实际能用到六成到九成。它是量子通信的眼睛：2023 年，中国科学技术大学做成了 1002 公里光纤的量子密钥分发，比北京到上海的直线距离略短，是在实验室里把光纤盘成线圈做的，用的就是上海微系统所的超导探测器。光量子计算机“九章”也用这类探测器。说清楚一点，它靠的是超导，不是隧穿，但是第四站讲密码的时候，我们还会回到它。
【出处】探测效率实验室纪录：Reddy 等，Optica 7, 1649 (2020)，1550 nm 下 98%；Chang 等，APL Photonics 6, 036114 (2021)，99.5%。1002 km 光纤量子密钥分发：Liu 等，Phys. Rev. Lett. 130, 210801 (2023)，arXiv:2303.15795（上海微系统所的 NbN 探测器，片上效率 94%，系统效率约 60%，冷板 2.2 K）。“九章”用超导纳米线单光子探测器：Zhong 等，Science 370, 1460 (2020)。恢复时间几十纳秒是常见量级。模型是示意，不是实物比例。`,
  enter(ctx, o) {
    tintTo(ctx, 2, o.instant);
    BG.show(ctx, { ...o, alpha: .25 });
    const r = ctx.fx.rig('snspd');
    r.show({ ...AT, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const r = ctx.fx.rig('snspd'), inst = o.instant || o.dir < 0;
    if (s === 0) r.auto(false);
    else if (ctx.deck.shot) r.still();
    else { if (s === 1 && !inst) r.fire(); r.auto(true); }
    if (s === 2) { countUp(ctx.$('[data-o="e"]'), 95, { dur: 1.3, instant: inst }); countUp(ctx.$('[data-o="k"]'), 1002, { dur: 1.6, instant: inst, fmt: (v) => String(Math.round(v)) }); }
  },
  leave(ctx) { ctx.fx.rig('snspd').auto(false); },
};
