// c04-compute: 量子计算机能算什么 (design.md §4, §6). A guess first, then a growth chart (log axis, trend only) and what gets
// faster. Steps: 0 the guess, 1 the answer, 2 the chart, 3 what gets faster and what does not.
import gsap from 'gsap';
import { BG } from './common.js';
import { tintTo } from './fridge.js';
import { drawIn } from './figs.js';

const OPTS = ['刷网页', '训练大模型', '分解大数', '打游戏'];

// The chart: steps needed against problem size, vertical axis logarithmic. A classical factoring method grows faster than
// any polynomial; Shor's algorithm grows polynomially. Only the trend is drawn, no constants (design.md §6).
// Plot box 90..640 × 40..440.
const X0 = 90, X1 = 640, Y0 = 440, Y1 = 40;
const fc = (u) => Math.min(1, .04 + .96 * Math.pow(u, 2.4)), fq = (u) => .04 + .30 * Math.pow(u, 1.15);
const xy = (f, u) => [X0 + (X1 - X0) * u, Y0 - (Y0 - Y1) * f(u)];
const pts = (f, n = 40) => Array.from({ length: n + 1 }, (_, i) => xy(f, i / n).map((v) => v.toFixed(1)).join(' '));
const classical = 'M' + pts(fc).join('L'), shor = 'M' + pts(fq).join('L');
const gap = 'M' + pts(fc).join('L') + 'L' + pts(fq).reverse().join('L') + 'Z';
const [ex, eyC] = xy(fc, .93), [, eyQ] = xy(fq, .93);
const CHART = `<svg class="ph-fg ph-cmp-chart" viewBox="0 0 700 540" data-step="2">
  <defs><filter id="cpG" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    <linearGradient id="cpA" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff8a5c" stop-opacity="0" /><stop offset="1" stop-color="#ff8a5c" stop-opacity=".26" /></linearGradient></defs>
  ${[1, 2, 3, 4].map((k) => `<line x1="${X0}" x2="${X1}" y1="${Y0 - (Y0 - Y1) * k / 4}" y2="${Y0 - (Y0 - Y1) * k / 4}" stroke="rgba(210,243,255,.1)" stroke-width="1.5" />`).join('')}
  <line class="ax" x1="${X0}" y1="${Y1}" x2="${X0}" y2="${Y0}" /><line class="ax" x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" />
  <path class="cp-gap" d="${gap}" fill="url(#cpA)" />
  <path class="ce cp-line" d="${classical}" filter="url(#cpG)" /><text class="em cp-lab" x="${X1 - 90}" y="${Y1 + 30}" text-anchor="end">经典最好的算法</text>
  <path class="cq cp-line" d="${shor}" filter="url(#cpG)" /><text class="q cp-lab" x="${X1 - 230}" y="${Y0 - 40}">Shor 算法</text>
  <g class="cp-gapl"><path class="pl" d="M${ex} ${eyC + 14}V${eyQ - 14}M${ex - 9} ${eyC + 26}L${ex} ${eyC + 14}L${ex + 9} ${eyC + 26}M${ex - 9} ${eyQ - 26}L${ex} ${eyQ - 14}L${ex + 9} ${eyQ - 26}" />
    <text class="m" x="${ex - 104}" y="${(eyC + eyQ) / 2 + 9}" text-anchor="end">差距越拉越大</text></g>
  <text x="${(X0 + X1) / 2}" y="${Y0 + 56}" text-anchor="middle">问题规模（数字有多长）→</text>
  <text transform="translate(34 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle">所需步数（对数坐标）→</text>
</svg>`;

// What gets faster: [label, how much (meter fill), text]. The meter is a picture of "how much faster", not a measurement.
const FACTS = [
  ['快很多', 1, '分解大数：Shor 算法是多项式，已知最好的经典算法不是。'],
  ['只快一点', .3, '无序搜索：从 N 步降到约 √N 步。'],
  ['被看好', .6, '模拟分子和材料，目前只做了小分子的原理验证。<em>已做到的：</em>2025 年谷歌“量子回声”算量子混沌的一种关联函数，比超算快约 1.3 万倍。'],
  ['不会变快', 0, '刷网页、打游戏、大多数日常程序，包括目前的大模型训练。'],
];

export const compute = {
  id: 'c04-compute', ch: 4, kind: 'explain', title: '量子计算机能算什么？', min: 1.8, steps: 3, cls: 'ph-cp',
  html: `<div class="title-zone"><div class="h2">量子计算机能算什么？</div>
      <p class="lead ph-leads"><span data-hide="1">先猜：下面哪件事，量子计算机能大大加速？</span>
        <span data-step="1" data-hide="2">答案是分解大数。不是所有事都会变快。</span>
        <span data-step="2" data-hide="3">问题规模变大，分解大数的步数，已知最好的经典算法比任何多项式都涨得快；Shor 算法只按多项式涨。这就是它能威胁 RSA 的原因。</span>
        <span data-step="3">量子计算机不是万能加速器：有的事只快一点，有的事不会快。</span></p></div>
    <div class="ph-cmp-opts" data-hide="3">${OPTS.map((t, i) => `<div class="ph-vote${i === 2 ? ' right' : ''}"><b>${'ABCD'[i]}</b><span>${t}</span></div>`).join('')}</div>
    ${CHART}
    <p class="cap ph-cmp-note" data-step="2">示意：只画增长趋势，不标具体数值。</p>
    <p class="ph-riglab ph-cmp-chiplab" data-anchor="front" data-hide="2">上一页的超导芯片</p>
    <div class="rig-hit ph-cmp-hit" data-interactive data-hide="2"></div>
    <ul class="ph-cmp-facts" data-step="3">${FACTS.map(([b, k, t], i) => `<li class="f${i}"><p><b>${b}</b><i class="ph-meter${i === 2 ? ' maybe' : ''}"><s data-k="${k}"></s></i></p><span>${t}</span></li>`).join('')}</ul>
    <p class="cap ph-cmp-cloud" data-step="3">今天就能在云上用真机写量子程序：本源悟空、天衍、IBM。</p>`,
  notes: `【要点】量子计算机只对特定问题有大幅加速：分解大数（威胁 RSA）、模拟分子和材料被看好但还在原理验证；无序搜索只快一点；日常程序和大模型训练不会变快。
【过渡】追问：芯片有了，纠错也在起作用，那它到底能算什么？
【提问】下面哪件事，量子计算机能大大加速？A 刷网页，B 训练大模型，C 分解大数，D 打游戏。【答】C。
【操作】先请大家举手选 A、B、C、D。按 → 揭晓答案，进页时右边是上一页的超导芯片模型。再按 → 芯片淡出，两条增长曲线自己画出来，中间的差距涂上颜色；再按 → 四类事一条条滑进来，每条右边的小条表示“快多少”，只是示意。图只讲趋势。云平台只点名字，不报比特数和额度，以官网为准。
【讲稿】芯片有了，纠错也开始起作用了。那它到底能算什么？请大家先猜：下面哪件事，量子计算机能大大加速？A 刷网页，B 训练大模型，C 分解大数，D 打游戏。选 A 的举手……选 B……选 C……选 D……（按 →）答案是 C，分解大数。注意，不是所有事都会变快。（按 →）为什么是它？看这张图：横轴是数字有多长，纵轴是需要的步数，对数坐标。红线是目前已知最好的经典分解算法，叫数域筛法，数字稍微长一点，步数就爆炸，比任何多项式增长都快。蓝线是 Shor 算法，在量子计算机上跑，步数只按多项式增长。这就是为什么它能威胁现在网上用的 RSA 加密。（按 →）再看几类事。分解大数，快很多。在没有排序的数据里搜索，只能从 N 步降到大约根号 N 步，快一点。最被看好的用途是模拟分子和材料，不过目前只用十几、二十几个原子的小分子做了原理验证。已经做到比经典快的，是 2025 年 10 月谷歌在 Willow 芯片上用一个叫“量子回声”的算法，算量子混沌里的一种关联函数，比超算上最好的经典算法快了约一万三千倍，用了 65 个比特。但是刷网页、打游戏，还有大多数日常程序，都不会变快；大模型训练主要是海量矩阵运算和数据读写，量子计算机不擅长读入大量经典数据，目前没有可靠的证据说它会变快。最后一句：这些不用等到将来，今天你就能在云上用真机写量子程序，国内有本源悟空、天衍，国外有 IBM，额度和规则以官网为准。
【出处】Shor 算法：多项式时间分解整数（教材）；Grover 搜索平方加速（教材）；谷歌“量子回声”：Google 博文 The Quantum Echoes algorithm breakthrough（2025-10）与 Nature 论文 Observation of constructive interference at the edge of quantum ergodicity：Willow 65 比特算 OTOC，比超算上最好的经典算法快约 1.3 万倍；分子模拟只做了 15 和 28 个原子的原理验证，没有加速声明；经典分解用数域筛法（亚指数）；本源悟空、天衍云平台对外提供真机，页面只写名字。`,
  enter(ctx, o) {
    tintTo(ctx, 4, o.instant);
    BG.show(ctx, { ...o, alpha: .3 });
    const r = ctx.fx.rig('chip');
    r.show({ at: [1430, 600], scale: .7, instant: o.instant });
    r.light(225, { instant: true });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0, r = ctx.fx.rig('chip');
    ctx.$('.ph-cmp-opts').classList.toggle('done', s >= 1);
    if (s < 2) { r.show({ at: [1430, 600], scale: .7, instant: inst }); r.bind(ctx.el); } else r.hide({ instant: inst });
    const meters = ctx.$$('.ph-meter s'), items = ctx.$$('.ph-cmp-facts li');
    gsap.killTweensOf([...meters, ...items]);
    if (s === 2) {
      const gp = ctx.$('.cp-gap'), gl = ctx.$('.cp-gapl'), labs = ctx.$$('.cp-lab');
      drawIn(ctx, ctx.$$('.cp-line'), { dur: 1.8, delay: .5, stagger: .6, instant: inst, more: (tl) => {
        tl.fromTo(labs, { opacity: 0 }, { opacity: 1, duration: .5, stagger: .6 }, 1.6)
          .fromTo(gp, { opacity: 0 }, { opacity: 1, duration: .9 }, 2.4)
          .fromTo(gl, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: .6 }, 2.8);
      } });
    }
    if (s === 3 && !inst) {
      gsap.fromTo(items, { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: .6, stagger: .25, ease: 'power3.out', delay: .3 });
      gsap.fromTo(meters, { scaleX: 0 }, { scaleX: (i, el) => +el.dataset.k, duration: 1, stagger: .25, ease: 'power3.out', delay: .7 });
    } else {
      meters.forEach((m) => gsap.set(m, { scaleX: +m.dataset.k }));
      gsap.set(items, { opacity: 1, x: 0 });
    }
  },
  leave(ctx) { gsap.killTweensOf([...ctx.$$('.ph-meter s'), ...ctx.$$('.ph-cmp-facts li')]); },
};
