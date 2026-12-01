// 04 0.01 K：量子芯片 (design.md §4). Merges the old fourth and fifth stations: the qubit, why it is cold, error
// correction, then what the chip can compute and what that means for passwords.
import gsap from 'gsap';
import { BG } from './common.js';
import { stationCover, shapes as fridgeShapes, fmtK } from './fridge.js';
import { compute } from './c04-compute.js';
import { crypto, shapes as lockShapes } from './c04-crypto.js';
import { chips } from './c04-chips.js';
export const shapes = { ...fridgeShapes, ...lockShapes };

const cover = stationCover({
  id: 'c04-cover', ch: 4, keepChip: true, min: 0.4,
  lead: '前面的台阶，最低两级就是量子比特。一百多个放在一块芯片上，能算什么？',
  notes: `【过渡】推进：上一站留下的问题：这个“人造原子”有什么用？
【要点】这一站把台阶变成量子比特，说明为什么要冷到 0.01 K，再看芯片能算什么、密码怎么办。
【讲稿】第四站，0.01 K，制冷机最底下的混合室，芯片就挂在这里。上一站那个“人造原子”最低的两级台阶，就是量子比特。屏幕上这块芯片有一百多个比特。这一站先讲一个比特怎么用、为什么要这么冷，再看这么一块芯片能算什么，以及它对你们每天用的密码意味着什么。`,
});

const qubit = {
  id: 'c04-qubit', ch: 4, kind: 'explain', title: '最低的两级台阶，就是 0 和 1', min: 0.8, steps: 2, cls: 'ph-rigpage ph-qb',
  html: `<div class="title-zone"><div class="h2">最低的两级台阶，就是 0 和 1</div>
      <p class="lead ph-leads"><span data-hide="1">诺奖页说过：这块电路只能停在几级台阶上。台阶怎么用来计算？先看普通比特：它像开关，不是 0，就是 1。</span>
        <span data-step="1" data-hide="2">量子比特拿电路最低的两级台阶当 0 和 1，可以处在两者的叠加里。</span>
        <span data-step="2">测量时，以一定的概率得到 0 或 1。台阶不等距，才能单独挑出这两级：这就是非要约瑟夫森结的原因。</span></p></div>
    <div class="rig-hit ph-qb-hit" data-interactive></div>
    <p class="ph-riglab" data-anchor="n">|0⟩</p>
    <p class="ph-riglab" data-anchor="s" data-step="1">|1⟩</p>
    <p class="ph-riglab mid" data-anchor="b0">测到 0</p>
    <p class="ph-riglab mid" data-anchor="b1" data-step="1">测到 1</p>
    <div class="ph-bit"><p class="small">普通比特：一个开关</p><div class="ph-switch"><i></i><b>0</b><span>或</span><b>1</b></div></div>
    <div class="ph-lv2" data-step="1"><p class="small">量子比特：电路最低的两级台阶</p>
      <svg viewBox="0 0 560 300">
        <path class="w" d="M40 10 C 90 380, 470 380, 520 10" />
        <line class="d" x1="71" x2="489" y1="126" y2="126" /><line x1="97" x2="463" y1="176" y2="176" /><line x1="148" x2="412" y1="236" y2="236" />
        <circle cx="280" cy="154" r="20" /><circle cx="280" cy="214" r="20" />
        <text x="478" y="188">1</text><text x="428" y="248">0</text>
      </svg></div>`,
  notes: `【要点】量子比特用最低两级台阶当 0 和 1，可以处在叠加中；测量时以一定概率得到其中一个。
【过渡】承接诺奖页：上一站最后说，整块电路只能停在几级台阶上，最低两级就是这一站的量子比特。
【操作】按 → 箭头从北极扫到赤道，表示叠加；再按 → 讲测量。不要说“同时是 0 和 1”，说“两者的一种组合”。为什么非要约瑟夫森结，只说一句；被问到再跳附录六看能级阶梯演示。
【讲稿】上一站的诺奖页最后说：这块超导电路整体只能停在几级能量台阶上。这一站就用它来计算。台阶怎么用来计算？先看普通计算机。普通的比特像一个开关，不是 0 就是 1，没有第三种状态。（按 →）量子比特的做法，是拿电路里最低的两级台阶当 0 和 1。它和开关的差别在于：它可以处在两者的一种组合里，叫叠加。球上这支箭头不在北极也不在南极，就表示这种组合。（按 →）一旦去测量，结果仍然只有 0 或 1 两种，但得到哪一个是有概率的，概率由这个组合决定。注意：不是“同时既是 0 又是 1”，而是测量之前处于两者的一种组合。最后补一句：普通 LC 电路的台阶间隔相等，微波会一级一级往上推，挑不出 0 和 1；约瑟夫森结让台阶越往上越密，一道微波就只能在最低两级之间来回，所以量子比特离不开约瑟夫森结。
【出处】量子力学和量子计算教材。`,
  enter(ctx, o) {
    BG.show(ctx, { ...o, alpha: .3 });
    const r = ctx.fx.rig('bloch');
    r.show({ at: [1320, 680], scale: .85, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const r = ctx.fx.rig('bloch');
    if (s === 0) r.to(0, { instant: o.instant || o.dir < 0, spin: 0 });
    else if (s === 1) r.to(Math.PI / 2, { instant: o.instant || o.dir < 0, spin: .6, dur: 1.6 });
    else r.to(Math.PI / 2, { instant: true, spin: .6 });
  },
};

// Two-level Boltzmann factor 1 / (e^(hf/kT) + 1), hf/k = 0.240 K at 5 GHz (design.md §6).
const PSHOW = [[300, '约 50%'], [4, '约 49%'], [0.1, '约 8%'], [0.01, '约 4×10<sup>−11</sup>']];
// Stop, zoom and height of the camera at each step: the whole chandelier first, then down to the chip.
const SHOT = [[0, .7, 280], [2, .86, 150], [4, 1.04, 30], [6, 1.5, -40]];

const cold = {
  id: 'c04-cold', ch: 4, kind: 'highlight', title: '为什么要冷到 0.01 K', min: 0.9, steps: 3, cls: 'ph-rigpage ph-cold',
  html: `<div class="title-zone"><div class="h2">为什么要冷到 0.01 K</div>
      <p class="lead">比特有了，为什么不能在 4 K 用？5 GHz 的台阶间隔折合只有约 0.24 K，温度得远低于它。</p></div>
    <div class="ph-cold-read">
      <p class="ph-temp"><b data-o="t">300</b> K</p>
      <p class="small">热扰动把比特从 0 踢到 1 的概率</p>
      <p class="ph-T" data-o="p">约 50%</p>
    </div>
    <ol class="ph-cold-list">${PSHOW.map(([t, p], i) => `<li data-step="${i}"><b>${fmtK(t)} K</b><span>${p}</span></li>`).join('')}</ol>
    <div class="rig-hit ph-cold-hit" data-interactive></div>
    <p class="cap ph-cold-note">只算最低两级的玻尔兹曼平衡值。真实芯片的残余激发高得多，常见 0.1% 到几个百分点。</p>`,
  notes: `【要点】台阶间隔折合约 0.24 K，所以要冷到 0.01 K，热扰动才远小于它。
【过渡】追问：比特有了，为什么不能在 4 K 用？
【操作】进页是 300 K，整盏金色吊灯。按 → 三次，镜头一路降到芯片，概率读数同步变化：50%、49%、8%、4×10⁻¹¹。
【讲稿】结有了，比特也有了。为什么不能在 4 K 用，非要再冷四百倍？因为台阶太小了：5 GHz 的台阶间隔，折合成温度大约是 0.24 K。热扰动会把比特从 0 踢到 1，这个概率由温度决定。先看 300 K，也就是室温，概率约 50%：0 和 1 完全分不清。（按 →）4 K，铌已经超导了，可概率还有约 49%，几乎没变。（按 →）0.1 K，降到约 8%，刚刚能看见。（按 →）0.01 K，约 4×10 的负 11 次方，热扰动终于远小于台阶间隔，比特才能安稳地待在 0 上。这就是芯片要挂在最底下的原因。说明一句：这些是只算最低两级的玻尔兹曼平衡值。真实芯片里残留的激发要高得多，常见 0.1% 到几个百分点，相当于比特的有效温度有几十毫开，比制冷机本身还热。到这里，一个量子比特需要的条件都齐了。
【出处】两能级的玻尔兹曼分布，hf/k ≈ 0.240 K；数值用脚本验算过。残余激发：Jin 等, Phys. Rev. Lett. 114, 240501 (2015)。`,
  enter(ctx, o) {
    BG.show(ctx, { ...o, alpha: .25 });
    const r = ctx.fx.rig('fridge3d');
    r.show({ at: [1380, 560], instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const r = ctx.fx.rig('fridge3d'), [k, scale, dy] = SHOT[s], inst = o.instant || o.dir < 0 || s === 0;
    r.focus(k, { instant: inst, dur: 1.5, scale, dy });
    r.light(k, { instant: inst });
    const T = PSHOW[s][0];
    const b = ctx.$('[data-o="t"]');
    if (ctx.state.roll) { ctx.state.roll.kill(); ctx.state.roll = null; }
    if (inst) b.textContent = fmtK(T);
    else {
      const v = { x: Math.log10(PSHOW[s - 1][0]) };
      const tw = gsap.to(v, { x: Math.log10(T), duration: 1.3, ease: 'power2.inOut',
        onUpdate: () => { b.textContent = fmtK(10 ** v.x); }, onComplete: () => ctx.busy.delete(done) });
      const done = { finish() { tw.progress(1); } };
      ctx.state.roll = tw; ctx.busy.add(done);
    }
    ctx.$('[data-o="p"]').innerHTML = PSHOW[s][1];
  },
  leave(ctx) { if (ctx.state.roll) ctx.state.roll.kill(); },
};

// Surface code: distance d is a d×d grid of data qubits; the error bar shrinks by Λ ≈ 2.14 at each step.
const QEC = [
  [3, '码距 3', '起步'],
  [5, '码距 5', '约减半'],
  [7, '码距 7', '再减半'],
];
const qec = {
  id: 'c04-qec', ch: 4, kind: 'highlight', title: '纠错：越大越准', min: 1.1, steps: 2, cls: 'ph-rigpage ph-qec',
  html: `<div class="title-zone"><div class="h2">纠错：越大越准</div>
      <p class="lead ph-leads"><span data-hide="1">比特越多，出错越多，噪声是最大的敌人。办法：用很多物理比特编码一个逻辑比特，互相检查。</span>
        <span data-step="1" data-hide="2">格点从 3×3 长到 5×5，逻辑错误率大约减半。</span>
        <span data-step="2">长到 7×7，一共用了 101 个比特，每轮错误率约 0.143%，大约 700 轮错一次。和内存、硬盘里的纠错码一样，用冗余换可靠。</span></p></div>
    <div class="rig-hit ph-qec-hit" data-interactive></div>
    <div class="ph-qec-bar">
      ${QEC.map(([d, h, s], i) => `<div data-step="${i}"><b>${h}</b><i style="height:${(300 / 2.14 ** i).toFixed(0)}px"></i><span>${s}</span></div>`).join('')}
    </div>
    <p class="ph-qec-axis cap">逻辑错误率（柱高按 1/2.14 递减）</p>
    <p class="cap ph-qec-note">数据来自谷歌 Willow：码距每加 2，逻辑错误率降到约 1/2.14。画面是示意：白色十字是数据比特，金色十字是测量比特。</p>`,
  notes: `【要点】Willow 第一次展示纠错“越大越准”：码距每加 2，逻辑错误率降到约 1/2.14。
【过渡】转折：比特多了，新的麻烦也来了。
【操作】按 → 两次，格点从码距 3 长到 5 再长到 7，右边的柱子每次约减半。绿色光环是测量比特抓住了错误。
【讲稿】比特越做越多，新的麻烦也来了。量子比特最怕噪声：一点扰动，叠加就散了。比特越多，出错的机会越多。办法是用很多物理比特编码成一个“逻辑比特”，让它们互相检查、纠正错误。做过计算机的同学会觉得眼熟：和内存、硬盘里的纠错码一样，用多出来的比特换可靠，金色的测量比特就是奇偶校验位。（按 →）这是 Willow 芯片上的数据。纠错用的格点越大，码距越大，逻辑错误率反而越低：码距每增加 2，错误率降到大约 2.14 分之一。（按 →）码距 7 的时候用了 101 个物理比特，每一轮的错误率大约是 0.143%。谷歌说，这是第一次看到纠错越做越大、结果反而越准。
【出处】Google Quantum AI，Nature 638, 920（2025），doi:10.1038/s41586-024-08449-y。`,
  enter(ctx, o) {
    BG.show(ctx, { ...o, alpha: .3 });
    const r = ctx.fx.rig('chip');
    r.show({ at: [590, 610], scale: .84, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s) { ctx.fx.rig('chip').code([3, 5, 7][Math.min(s, 2)]); },
};

// The cover swaps the particle chip for the real one: 105 qubits wake up from the centre outward.
const coverEnter = cover.enter;
cover.enter = (ctx, o) => {
  coverEnter(ctx, o);
  const r = ctx.fx.rig('chip');
  r.show({ at: [1430, 560], scale: .72, instant: o.instant, delay: o.instant ? 0 : 1.6 });
  r.light(105, { instant: o.instant });
};


export default [cover, qubit, cold, qec, chips, compute, crypto];
