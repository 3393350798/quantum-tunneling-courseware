// c02-sis: 第一张黑洞照片背后的超导结 (design.md §4, §5). The particles gather into a lopsided bright ring (a sketch,
// not the real image: the page says so), eight dots mark the telescopes, then the page shows what is inside each receiver.
// Steps: 0 the ring, 1 eight telescopes, 2 inside the receiver (a superconducting junction), 3 what it does.
import { BG } from './common.js';
import { tintTo, K } from './fridge.js';
import { makeShape, rng, sample } from '../fx/shapes.js';
import { ar } from './figs.js';
import { countUp } from '../ui/widgets.js';

// The ring sits right of the text. Brightness is higher on the lower left, like the 2019 image; colour runs gold to ember.
const CXR = 1380 - 960, CYR = 560 - 540;      // ring centre in particle space (x right, y up)
const RING_R = 210, RING_W = 36;
function ring(N) {
  const r = rng(61), pts = [];
  for (let k = 0; k < 9000; k++) {
    const t = r() * Math.PI * 2, w = (r() + r() + r() - 1.5) * RING_W, R = RING_R + w;
    const bright = .25 + .75 * Math.pow((1 - Math.cos(t - 3.9)) / 2, 1.3);   // peak towards the lower left
    pts.push({ x: CXR + Math.cos(t) * R, y: CYR + Math.sin(t) * R * .96, z: (r() - .5) * 40,
      c: r() < bright ? K.gold : K.ember, a: .35 + bright * 1.1, d: r() });
  }
  for (let k = 0; k < 2200; k++) {                                   // dim haze inside and around the ring
    const t = r() * Math.PI * 2, R = Math.sqrt(r()) * (RING_R + 90);
    if (R < RING_R - 60 && r() < .75) continue;
    pts.push({ x: CXR + Math.cos(t) * R, y: CYR + Math.sin(t) * R, z: -60 - r() * 80, c: K.ember, a: .12 + r() * .12, d: r() });
  }
  return makeShape(N, pts, { seed: 91, share: .72, size: 2.3, drift: 1.2, spread: .6, jitter: 1.2, ambient: .14 });
}
export const shapes = { ring };

// The receiver as a 3D junction (rig 'junction', glass blocks, single electrons, an incoming photon) and a small
// signal-chain strip underneath: 230 GHz in, low frequency out.
const RX = `<svg class="ph-fg ph-sis-rx" viewBox="0 0 1640 120" data-step="2">
  <path class="wave" d="M0 60 q 14 -36 28 0 t 28 0 t 28 0 t 28 0 t 28 0" />
  <text class="g" x="0" y="112">230 GHz 的电波</text>
  ${ar(170, 60, 300, 60, 'g', 5)}
  <text class="q" x="330" y="72">超导隧道结（SIS）混频器</text>
  ${ar(680, 60, 810, 60, 'i', 5)}
  <path class="wave" style="stroke:var(--ice)" d="M840 60 q 30 -22 60 0 t 60 0" /><text class="q" x="840" y="112">低频信号：电脑能记录</text>
</svg>`;
const GL = { at: [1330, 640], scale: 1 }, JX = { at: [1300, 600], scale: .92 };

const LEADS = ['2019 年，人类第一次拍到黑洞的照片：M87 中心的黑洞，这一圈亮环，是它周围发光的气体。',
  '它不是一台望远镜拍的，而是分布在全球的射电望远镜联合观测（2017 年的阵列共 8 个台站），波长 1.3 mm（230 GHz）的电波。',
  '每台望远镜的接收机里，核心是超导隧道结（SIS 混频器）。',
  '光子帮电子隧穿过薄墙，把 230 GHz 的信号搬到电脑能记录的低频。它的噪声只有量子极限的几倍，比别的混频器低得多。']
export const sis = {
  id: 'c02-sis', ch: 2, kind: 'highlight', title: '第一张黑洞照片背后的超导结', min: 1.6, steps: 3, cls: 'ph-rigpage ph-sis',
  html: `<div class="title-zone"><div class="h2">第一张黑洞照片背后的超导结</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span${i ? ` data-step="${i}"` : ''}${i < 3 ? ` data-hide="${i + 1}"` : ''}>${t}</span>`).join('')}</p></div>
    <div class="ph-sis-cards" data-step="1" data-hide="2">
      <div class="ph-panel"><p class="ph-big"><span data-o="n">8</span> 个台站<small>2017 年</small></p><p class="small">从夏威夷、智利到西班牙和南极，合起来像一台地球那么大的望远镜。</p></div>
      <div class="ph-panel"><p class="ph-big">1.3 mm<small>230 GHz</small></p><p class="small">接收的是毫米波，频率太高，电脑没法直接记录。</p></div>
    </div>
    <div class="ph-sis-cards" data-step="2">
      <div class="ph-panel"><b class="h3">两块超导体夹一层薄墙</b><p class="small">冷到 4 K 左右。穿墙的是被打散的单个电子，不是电子对。</p></div>
      <div class="ph-panel" data-step="3"><b class="h3">光子帮电子穿墙</b><p class="small">一个光子给一份能量，电子正好够穿过去：信号就被搬到了低频。噪声只有量子极限的几倍。</p></div>
    </div>
    ${RX}
    <div class="rig-hit ph-sis-hit" data-interactive data-step="1"></div>
    <p class="ph-riglab" data-anchor="sheet" data-step="2">薄绝缘层：墙</p>
    <p class="cap ph-sis-tag" data-hide="1">示意图：用粒子画出的亮环，不是真实的黑洞照片。</p>`,
  notes: `【要点】第一张黑洞照片的每台望远镜里，接收机核心是超导隧道结（SIS）：光子帮电子隧穿，把极高频信号搬到能记录的低频。注意：这里穿墙的是被打散的单个电子（准粒子），不是电子对；电子对穿墙是下一页约瑟夫森结的事。
【过渡】推进：第一站是一个个电子穿过薄墙；第二站，用超导做的薄墙，先看一个最出名的例子。
【操作】进页时粒子聚成亮环，先别急着讲结。按 → 三次：地球上亮出 8 个台站并连成一台“地球大小的望远镜”；接收机里的超导隧道结（单个电子穿过薄墙）；光子从左上射进来，帮电子穿墙。地球和结都可以用鼠标拖动旋转。页面写明亮环是示意，不是真实照片。
【讲稿】先看第二站最出名的一个应用。2019 年，人类第一次拍到黑洞的照片，M87 星系中心的那个黑洞，周围发光的气体围成一圈亮环。（按 →）这张照片不是一台望远镜拍的，而是分布在全球的射电望远镜一起观测。2017 年的阵列一共 8 个台站，其中南极那台因为纬度看不到 M87，所以这张照片实际用了 7 个台站。接收的是波长 1.3 毫米的电波，频率 230 吉赫。（按 →）这些电波太高频，没法直接记录。每台望远镜的接收机里，核心是超导隧道结，简称 SIS：两块超导体，中间夹一层很薄的绝缘层，也就是一面薄墙。（按 →）电波的光子来了，帮电子隧穿过这面墙，信号就被搬成电脑能记录的低频信号。注意，这里穿过去的是被打散的单个电子，不是电子对。它添的噪声只有量子力学极限的几倍，比别的混频器低得多，所以能从极微弱的信号里提取出黑洞的亮环。一面几纳米的薄墙，帮人类看见了黑洞。
【出处】Event Horizon Telescope Collaboration, 论文 II（ApJL 875, L2，arXiv:1906.11239）：2017 年观测，2019 年发布，8 个台站，230 GHz，接收机用 SIS 混频器靠光子辅助隧穿；论文 IV（ApJL 875, L4）：M87 成像用了 7 个台站、5 个地点。230 GHz 的量子极限 hν/k ≈ 11 K，ALMA Band 6 接收机约 60 K（Kerr 等 2014）。页面上的亮环是粒子示意。`,
  enter(ctx, o) {
    tintTo(ctx, 2, o.instant);
    ctx.fx.show('ring', { dur: 2.4, swirl: .8, instant: o.instant, alpha: .95 });
  },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0, g = ctx.fx.rig('globe'), j = ctx.fx.rig('junction');
    ctx.fx.show(s >= 1 ? 'bg2' : 'ring', { dur: 1.4, swirl: 0, instant: o.instant, alpha: s >= 1 ? .25 : .95 });
    if (s === 1) {
      g.show({ ...GL, instant: o.instant }); g.bind(ctx.el);
      g.lightSites(0, { instant: true }); g.links(false, { instant: true });
      g.lightSites(8, { instant: inst }); g.links(true, { instant: inst });
      countUp(ctx.$('[data-o="n"]'), 8, { dur: 1.3, instant: inst });
    } else g.hide({ instant: inst || s === 0 });
    if (s >= 2) {
      j.show({ ...JX, instant: o.instant }); j.bind(ctx.el);
      j.reset(); j.explode(.25, { instant: true }); j.glassy(true); j.single(true); j.flow(true); j.photon(s >= 3);
      j.snap();
      if (s === 3 && !inst) { j.photon(false); j.snap(); j.photon(true); }
    } else j.hide({ instant: true });
  },
  leave(ctx) { ctx.fx.rig('junction').reset(); },
};
