// c02-squid: 测脑磁，定伏特 (design.md §4). Replaces the old c02-beyond. Particle pictures on the right: step 0 a head in
// profile with field loops rising from it and a superconducting ring with two junctions above (a SQUID); step 1 the same
// particles regroup into a long chain of junctions (the volt standard). Numbers left, counted up.
import { BG } from './common.js';
import { tintTo, K } from './fridge.js';
import { makeShape, rng, sample } from '../fx/shapes.js';
import { countUp } from '../ui/widgets.js';

// Both pictures are drawn on the 1920×1080 stage canvas, right half. Same point count and seed in both, so a morph moves
// particles instead of reshuffling them.
function head(N) {
  const r = rng(17), pts = [];
  const add = (draw, c, a, w = 2) => pts.push(...sample(draw, w, (x, g, b, al, px) => (al > 100 ? { c, a: a * (.75 + r() * .5), d: (px - 1000) / 900 } : null)));
  add((g) => {   // the head in profile, facing left
    g.strokeStyle = '#fff'; g.lineWidth = 7; g.lineJoin = g.lineCap = 'round';
    g.beginPath(); g.moveTo(1500, 960); g.bezierCurveTo(1500, 880, 1520, 840, 1560, 800);
    g.bezierCurveTo(1640, 720, 1650, 600, 1590, 520); g.bezierCurveTo(1530, 440, 1400, 420, 1310, 470);
    g.bezierCurveTo(1230, 515, 1200, 590, 1210, 650); g.lineTo(1170, 730); g.lineTo(1205, 742);
    g.bezierCurveTo(1200, 780, 1215, 800, 1240, 808); g.bezierCurveTo(1236, 840, 1250, 862, 1300, 866);
    g.lineTo(1320, 960); g.stroke();
  }, K.frost, 1.1);
  add((g) => {   // the brain, a faint fill
    g.fillStyle = '#fff'; g.beginPath(); g.ellipse(1420, 560, 150, 100, -.15, 0, 7); g.fill();
  }, K.ice, .28, 4);
  add((g) => {   // field loops coming out of the head
    g.strokeStyle = '#fff'; g.lineWidth = 3;
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(1420, 470 - k * 10, 60 + k * 46, 34 + k * 30, 0, Math.PI, 2 * Math.PI); g.stroke(); }
  }, K.gold, .8);
  add((g) => {   // the SQUID: a ring with two junctions, above the head
    g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(1420, 250, 74, 0, 7); g.stroke();
    g.fillStyle = '#fff'; g.fillRect(1330, 238, 22, 26); g.fillRect(1488, 238, 22, 26);
  }, K.gold, 1.3);
  return pts.map((p) => ({ ...p, z: (r() - .5) * 30 }));
}
function chain() {
  const r = rng(23), pts = [];
  const add = (draw, c, a, w = 2) => pts.push(...sample(draw, w, (x, g, b, al, px) => (al > 100 ? { c, a: a * (.75 + r() * .5), d: (px - 1000) / 900 } : null)));
  // A wire snaking down in three rows, a junction every 42 px.
  const rows = [[1020, 1800, 420], [1800, 1020, 600], [1020, 1800, 780]];
  add((g) => {
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(1020, 420); g.lineTo(1800, 420); g.arc(1800, 510, 90, -Math.PI / 2, Math.PI / 2); g.lineTo(1020, 600);
    g.arc(1020, 690, 90, -Math.PI / 2, Math.PI / 2, true); g.lineTo(1800, 780); g.stroke();
  }, K.gold, .9);
  add((g) => { g.fillStyle = '#fff'; rows.forEach(([a, b, y]) => { for (let x = 1040; x <= 1780; x += 42) g.fillRect(x - 7, y - 14, 14, 28); }); }, K.frost, 1.3);
  return pts.map((p) => ({ ...p, z: (r() - .5) * 30 }));
}
const fit = (pts, n) => { const out = []; for (let i = 0; i < n; i++) out.push(pts[Math.floor(i * pts.length / n)]); return out; };
let cache = null;
const both = () => { if (!cache) { const a = head(), b = chain(), n = Math.min(a.length, b.length, 14000); cache = [fit(a, n), fit(b, n)]; } return cache; };
const OPT = { seed: 37, share: .72, size: 2.2, drift: 1.1, spread: .55, jitter: 1.2, ambient: .14 };
export const shapes = { squidHead: (N) => makeShape(N, both()[0], OPT), squidChain: (N) => makeShape(N, both()[1], OPT) };

const LEADS = ['把一个超导环切出两个约瑟夫森结，就是超导量子干涉仪（SQUID）。穿过环的磁场有一点点变化，电压就跟着变。',
  '成千上万个结串起来，用微波一照，每个结两端的电压只由频率和两个基本常数决定。全世界的“伏特”就这样定下来。'];

export const squid = {
  id: 'c02-squid', ch: 2, kind: 'explain', title: '测脑磁，定伏特', min: 1.3, steps: 1, cls: 'ph-sq',
  html: `<div class="title-zone"><div class="h2">测脑磁，定伏特</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span${i ? ` data-step="${i}"` : ''}${i < 1 ? ` data-hide="${i + 1}"` : ''}>${t}</span>`).join('')}</p></div>
    <div class="ph-sq-cards">
      <div class="ph-panel" data-hide="1"><p class="small">大脑神经活动产生的磁场</p><p class="ph-big">约 10<sup>−13</sup> T</p>
        <p class="small">比地磁场弱几亿倍。医院的脑磁图在头盔里排上约 300 个 SQUID，泡在液氦里，看癫痫病灶在哪儿。克拉克是 SQUID 技术的先驱之一。</p></div>
      <div class="ph-panel" data-step="1"><p class="ph-big">约 <span data-o="j">300000</span> 个结</p>
        <p class="small">美国 NIST 的 10 V 电压芯片。电压 = 结数 × 频率 × h/2e，和用的是哪块芯片、在哪个实验室无关。</p></div>
    </div>
    <p class="ph-sq-tag cap" data-hide="1">粒子示意：头部、磁场线和上方的 SQUID 环</p>
    <p class="ph-sq-tag cap" data-step="1">粒子示意：一长串约瑟夫森结</p>`,
  notes: `【要点】约瑟夫森结还有两个早就实用的用途：SQUID 测极弱的磁场，医院用来做脑磁图；结阵列复现电压单位“伏特”。
【过渡】推进：黑洞和光子都在天上和光纤里；同一个超导结，在医院和计量院里也已经干了几十年。
【操作】进页时粒子聚成一个侧面的人头，头顶上冒出磁场线，再上面是一个带两个结的超导环。按 →，粒子重新排成一长串结。
【讲稿】前两页是天文台和量子通信。同一种超导结，在医院和计量院里也已经干了几十年。把一个超导环切出两个约瑟夫森结，就是超导量子干涉仪，简称 SQUID。穿过环的磁场变一点点，结两端的电压就跟着变，所以它能测极弱的磁场。有多弱？大脑神经活动产生的磁场大约是 10 的负 13 次方特斯拉，比地磁场弱几亿倍。医院的脑磁图，就是在一个头盔里排上大约 300 个 SQUID，泡在液氦里，从头皮外面测这些磁场，用来找癫痫的病灶。2025 年的诺奖得主克拉克，就是 SQUID 技术的先驱之一。（按 →）另一个用法在计量院：把成千上万个结串起来，用微波照射，每个结两端的电压只由微波频率和两个基本常数决定，跟芯片是哪块、在哪个国家都没关系。美国 NIST 的 10 伏电压芯片上大约有 30 万个结，全世界的“伏特”就是这样定的。
【出处】Clarke 与 Braginski 编《The SQUID Handbook》；脑磁信号约 10 fT～1 pT（Hämäläinen 等, Rev. Mod. Phys. 65, 413 (1993)）；商用 MEG 约 300 个通道（MEGIN 306 通道）；NIST 可编程约瑟夫森电压基准资料（10 V 芯片约 30 万个结）；约瑟夫森常数 K_J = 2e/h。`,
  enter(ctx, o) { tintTo(ctx, 2, o.instant); },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0;
    ctx.fx.show(s ? 'squidChain' : 'squidHead', { dur: s ? 1.8 : 2.4, swirl: s ? .2 : .6, instant: o.instant, alpha: .95 });
    if (s === 1) countUp(ctx.$('[data-o="j"]'), 300000, { dur: 1.8, instant: inst, fmt: (v) => Math.round(v).toLocaleString('en-US') });
  },
};
