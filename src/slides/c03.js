// 03 0.1 K：整个电路穿墙了 (design.md §4).
import { C, makeShape, sample } from '../fx/shapes.js';
import { stationCover, tintTo, shapes as fridgeShapes } from './fridge.js';

// c03-nobel: the particles gather into the three names, then the sharp text fades in on top of them. Baselines are the
// ones .ph-nm-* renders at, so the two line up.
const NAMES = [['约翰·克拉克', 'John Clarke'], ['米歇尔·H·德沃雷', 'Michel H. Devoret'], ['约翰·M·马蒂尼斯', 'John M. Martinis']];
const NX = 140, NY = [344, 460, 576], NFONT = 96;
function names(N) {
  const pts = sample((g) => {
    g.font = `900 ${NFONT}px NotoSerif`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = '#fff';
    NAMES.forEach(([zh], i) => g.fillText(zh, NX, NY[i]));
  }, 2, (r, gg, b, a, x) => (a > 110 ? { c: C.amber, a: 1, d: (x / 1920) * .7 + Math.random() * .3 } : null));
  return makeShape(N, pts, { seed: 53, share: .62, size: 2.2, drift: 1.2, spread: .6, jitter: 1.4, ambient: .16 });
}
export const shapes = { ...fridgeShapes, names };

const cover = stationCover({
  id: 'c03-cover', ch: 3, min: 0.4,
  lead: '前两站，穿墙的是电子。这一站，整块电路的状态一起穿墙：2025 年诺贝尔物理学奖。',
  notes: `【过渡】推进：前两站穿墙的都是电子；这一站，穿墙的是整块电路的状态。
【要点】只用一页讲 2025 年诺奖：发现了什么（宏观量子隧穿、能量量子化），以及它为什么是下一站量子芯片的起点。实验细节课上讲过。
【讲稿】第三站，0.1 K。前两站，穿墙的都是电子，一个个的或者成对的。这一站更怪：一整块电路的状态，像一个量子粒子那样穿墙。这就是 2025 年诺贝尔物理学奖表彰的发现。它怎么证明的，课上讲过，我们只用一页看它发现了什么，以及它为什么是下一站量子芯片的起点。`,
});

// One page: the names, then what they found (on the 3D washboard: the circuit's state is a ball that sits on a few
// levels and tunnels out), then the prize citation, then what became of it.
const WB = { at: [1390, 650], scale: 1.0 };
const LEADS = ['他们发现了两件事，都发生在一整块电路上。右边的小球代表整个电路的状态。',
  '获奖理由：',
  '这块电路最低的两级台阶，就是下一站的量子比特。'];
const nobel = {
  id: 'c03-nobel', ch: 3, kind: 'highlight', title: '2025 年诺贝尔物理学奖', min: 1.8, steps: 3, cls: 'ph-rigpage ph-nb',
  html: `<div class="title-zone"><div class="h2">2025 年诺贝尔物理学奖</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span data-step="${i + 1}"${i < 2 ? ` data-hide="${i + 2}"` : ''}>${t}</span>`).join('')}</p></div>
    <ol class="ph-nm-list" data-hide="1">${NAMES.map(([zh, en], i) => `<li style="top:${NY[i] - 96}px"><b>${zh}</b><span>${en}</span></li>`).join('')}</ol>
    <p class="ph-year">1985 → 2025</p>
    <div class="ph-nb-col" data-step="1" data-hide="2">
      <div class="ph-panel"><b class="h3">宏观量子隧穿</b><p class="small">整个电路的状态，像一个小球那样直接穿过坎，而不是翻过去。越冷越明显，和量子理论一个参数不调就对上。</p></div>
      <div class="ph-panel"><b class="h3">能量量子化</b><p class="small">它只能停在几级台阶上，只吸收恰好对上台阶间隔的微波，像一个“人造原子”。</p></div>
    </div>
    <blockquote class="ph-prize ph-nb-col" data-step="2" data-hide="3">
      <p>“发现电路中的宏观量子力学隧穿和能量量子化”</p>
      <p class="en">“for the discovery of macroscopic quantum mechanical tunnelling and energy quantisation in an electric circuit”</p>
    </blockquote>
    <ul class="ph-after ph-nb-col" data-step="3">
      <li><b>德沃雷</b>加州大学圣塔芭芭拉分校教授，兼任谷歌量子 AI 硬件首席科学家。</li>
      <li><b>马蒂尼斯</b>带队做出谷歌的 Sycamore 芯片，后来联合创办了量子计算公司 Qolab。</li>
      <li><b>四十年</b>从 1985 年的一块电路，到今天一百多个比特的芯片。</li></ul>
    <div class="rig-hit ph-nb-hit" data-interactive data-step="1"></div>
    <p class="ph-riglab" data-anchor="lv0" data-step="1">台阶 0</p>
    <p class="ph-riglab to-l" data-anchor="lv1" data-step="1">台阶 1</p>
    <p class="ph-riglab" data-anchor="mw" data-step="1">微波</p>`,
  notes: `【要点】2025 年诺贝尔物理学奖：在一整块电路上发现了宏观量子隧穿和能量量子化；这块电路最低的两级台阶，就是量子比特。
【过渡】推进：先念名字，再看他们发现了什么，最后接到下一站的芯片。
【操作】进页时粒子聚成三位获奖者的名字。念完名字按 →：名字散开，右边出现搓衣板，小球停在台阶上，被微波抬上一级，然后穿过坎跑出去。再按 → 出现获奖理由（英文原文必须念出来）；再按 → 换成三位获奖者后来的去向。搓衣板可以用鼠标拖动旋转；被问到实验细节，输入页码跳附录。
【讲稿】2025 年 10 月，诺贝尔物理学奖颁给了这三个人：约翰·克拉克、米歇尔·H·德沃雷、约翰·M·马蒂尼斯。（按 →）他们 1984 到 1985 年在伯克利发现了两件事，都发生在一整块电路上。右边这个小球，代表的不是一个电子，而是整个电路的状态。第一件：它能直接穿过这道坎，而不是翻过去，越冷越明显，测出来的数和量子理论一个参数都不用调就对上了。这叫宏观量子隧穿。第二件：它只能停在几级台阶上，只吸收恰好对上台阶间隔的微波，被抬上一级，就像一个原子。这叫能量量子化。一块能握在手里的电路，表现得像一个“人造原子”。（按 →）获奖理由就是这两件事：“发现电路中的宏观量子力学隧穿和能量量子化”，英文原文是 for the discovery of macroscopic quantum mechanical tunnelling and energy quantisation in an electric circuit。（按 →）为什么这是一项“应用的”诺奖？因为这块电路最低的两级台阶，就是下一站的量子比特。三个人后来的路也说明了这一点：德沃雷是加州大学圣塔芭芭拉分校的教授，同时是谷歌量子 AI 的硬件首席科学家；马蒂尼斯带队做出了谷歌的 Sycamore 芯片，2020 年离开谷歌，后来联合创办了一家量子计算公司，叫 Qolab。从 1985 年的一块电路，到今天一百多个比特的芯片，整整四十年。
【出处】诺贝尔奖官网 2025 年新闻稿；中文译名据新华社 2025-10-07 报道；Devoret, Martinis, Clarke, Phys. Rev. Lett. 55, 1908 (1985)（逃逸速率）；Martinis, Devoret, Clarke, Phys. Rev. Lett. 55, 1543 (1985)（能级）；德沃雷：诺奖页面所属机构为 UCSB，同时任 Google Quantum AI chief scientist for quantum hardware；马蒂尼斯 2020 年离开谷歌，2022 年联合创办 Qolab（CTO），见 qolab.ai/team。搓衣板是示意图。`,
  enter(ctx, o) { tintTo(ctx, 3, o.instant); },
  step(ctx, s, o) {
    ctx.fx.show(s ? 'bg3' : 'names', s ? { dur: 1.4, swirl: 0, instant: o.instant, alpha: .25 } : { dur: 2.6, swirl: .7, instant: o.instant, alpha: .9 });
    const r = ctx.fx.rig('washboard');
    if (s === 0) { r.hide({ instant: o.instant || o.dir < 0 }); return; }
    r.show({ ...WB, instant: o.instant }); r.bind(ctx.el);
    if (s === 1 && !(o.instant || o.dir < 0)) r.mode('levels', { s: .25, mw: true, ok: true });
    else if (r.s !== .25) r.mode('levels', { s: .25, mw: true, ok: true });
  },
};

export default [cover, nobel];
