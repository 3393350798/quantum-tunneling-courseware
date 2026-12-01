// 附录：墙与小球、隧穿滑块演示。改版三把这两页原理从第一站移到附录（答疑时输入页码跳过来）。
import gsap from 'gsap';
import { BG } from './common.js';
// Rectangular barrier, exact: T = [1 + V0² sinh²(κa) / (4E(V0−E))]⁻¹, κ = √(2m(V0−E))/ħ. Energies in eV, a in nm.
// Returns log10 T, so a proton's 10^-190 does not underflow. Checked against design.md §6.
const HB = 1.054571817e-34, EV = 1.602176634e-19, M = { e: 9.1093837015e-31, p: 1.67262192369e-27 };
export function log10T(m, E, V, a) {
  const x = Math.sqrt(2 * M[m] * (V - E) * EV) / HB * a * 1e-9, c = V * V / (4 * E * (V - E));
  if (x < 300) { const s = Math.sinh(x); return -Math.log10(1 + c * s * s); }
  return -(Math.log10(c) + (2 * x - 2 * Math.LN2) / Math.LN10);   // sinh x ≈ e^x / 2
}

const CN = (n) => (n >= 1e8 ? `${+(n / 1e8).toPrecision(2)} 亿` : n >= 1e4 ? `${+(n / 1e4).toPrecision(2)} 万` : `${+n.toPrecision(2)}`);
function showT(lg) {
  if (lg > -2) return { big: `${+(100 * 10 ** lg).toPrecision(2)}%`, sub: lg > -1 ? '' : `约 1/${CN(10 ** -lg)}` };
  let e = Math.floor(lg), m = +(10 ** (lg - e)).toFixed(1);
  if (m >= 10) { m = 1; e += 1; }
  return { big: `${m.toFixed(1)}×10<sup>−${-e}</sup>`, sub: lg > -12 ? `约 1/${CN(10 ** -lg)}` : `小数点后先写 ${-e - 1} 个 0，才轮到第一个非零数字` };
}

// Figure geometry (svg px): baseline, eV and nm scales, wall centre, wave amplitude.
const Y0 = 430, PX_EV = 60, PX_NM = 120, XC = 470, A0 = 34;
function draw(ctx) {
  const v = ctx.state.v, E = 1, lg = log10T(v.m, E, v.V, v.a), t = showT(lg), q = (s) => ctx.$(s);
  const x0 = XC - v.a * PX_NM / 2, x1 = XC + v.a * PX_NM / 2, top = Y0 - v.V * PX_EV, yE = Y0 - E * PX_EV;
  ctx.$$('.ph-range').forEach((r) => { r.value = v[r.dataset.k]; r.style.setProperty('--p', ((v[r.dataset.k] - r.min) / (r.max - r.min)) * 100 + '%'); });
  q('[data-o="a"]').textContent = v.a.toFixed(1) + ' nm';
  q('[data-o="V"]').textContent = v.V.toFixed(1) + ' eV';
  ctx.$$('.ph-seg button').forEach((b) => b.classList.toggle('on', b.dataset.m === v.m));
  q('.ph-T').innerHTML = t.big;
  q('.ph-Tsub').textContent = t.sub;
  q('.ph-elv').setAttribute('y1', yE); q('.ph-elv').setAttribute('y2', yE);
  q('.ph-wall').setAttribute('d', `M24 ${Y0}H${x0}V${top}H${x1}V${Y0}H916`);
  // Schematic wave: oscillates before the wall, decays without oscillating inside it, continues smaller behind it.
  // The height behind the wall follows log T (the true √T would be invisible); the readout on the left is exact.
  const amp = Math.max(.06, Math.min(.98, 1 + lg / 9)), L = (x1 - x0) / Math.log(1 / amp);
  let d = '';
  for (let x = 24; x <= 916; x += 3) {
    const y = x < x0 ? A0 * Math.cos((x - x0) / 22) : x < x1 ? A0 * Math.exp(-(x - x0) / L) : A0 * amp * Math.cos((x - x1) / 22);
    d += (d ? 'L' : 'M') + x + ' ' + (yE - y).toFixed(1);
  }
  q('.ph-wave').setAttribute('d', d);
  const tV = q('.ph-tV'), ta = q('.ph-ta');
  tV.setAttribute('x', XC); tV.setAttribute('y', Math.min(top, yE - A0) - 18); tV.textContent = `墙高 ${v.V.toFixed(1)} eV`;
  ta.setAttribute('x', XC); ta.setAttribute('y', Y0 + 44); ta.textContent = `墙厚 ${v.a.toFixed(1)} nm`;
  q('.ph-tE').setAttribute('y', yE - A0 - 16);
}
function stop(ctx) {
  const st = ctx.state;
  if (st.tw) { st.tw.kill(); st.tw = null; }
  if (st.done) { ctx.busy.delete(st.done); st.done = null; }
}

// Three steps of one picture: a ball that bounces off, a wave that leaks through, then the region behind the wall lit.
export const wall = {
  id: 'c07-wall', ch: 6, kind: 'highlight', title: '附录一 墙与小球', min: 0, steps: 2, cls: 'ph-rigpage',
  html: `<div class="title-zone"><div class="h2">附录一　经典的球会弹回，量子的球会漏过去</div>
      <p class="lead ph-leads"><span data-hide="1">经典的小球撞到墙上，弹回来。能量不够翻过这面墙，墙后永远找不到它。</span>
        <span data-step="1" data-hide="2">换成电子，它的波在墙前起伏，在墙里迅速衰减，墙后还剩一小截。</span>
        <span data-step="2">在墙后找到它的概率不是零。这就是量子隧穿。</span></p></div>
    <div class="rig-hit" data-interactive></div>
    <p class="ph-riglab" data-anchor="ball" data-hide="1">弹回来</p>
    <p class="ph-riglab" data-anchor="wall" data-step="1">墙里迅速衰减</p>
    <p class="ph-riglab" data-anchor="behind" data-step="2">墙后还剩一小截</p>`,
  notes: `【要点】答疑备用：量子的球会漏过墙，在墙后找到它的概率不是零。正片不讲，被问到“隧穿到底是什么”时输入 26 跳过来。
【过渡】答疑：讲完输入 25 回到出处页。
【操作】按 → 两次：先把小球换成电子的波，再点亮墙后的区域。鼠标可以拖动旋转。
【讲稿】这个现象课上学过，我们快速过一遍。经典的小球能量不够，撞到墙就弹回，墙后永远找不到它。（按 →）换成电子，它的状态是一道波，钻进墙里迅速衰减，可墙的另一边还剩一小截。（按 →）这一小截就是：在墙后找到电子的概率不是零。这就是量子隧穿。后面所有的技术，都建立在这一点上。
【出处】方形势垒的标准图景，教材。`,
  enter(ctx, o) {
    BG.show(ctx, { ...o, alpha: .3 });
    const r = ctx.fx.rig('barrier');
    r.show({ at: [980, 700], scale: 1.18, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) { ctx.fx.rig('barrier').set(s, { instant: o.instant || o.dir < 0 }); },
};

export const demo = {
  id: 'c07-demo', ch: 6, kind: 'explain', title: '附录二 隧穿滑块', min: 0, steps: 2,
  html: `<div class="title-zone"><div class="h2">附录二　墙厚翻倍，穿过去的概率变成多少？</div>
      <div class="ph-leads">
        <p class="lead" data-hide="1">能漏过去，那漏多少？墙从 1 nm 加厚到 2 nm，概率会变成多少？一半，还是十分之一？先猜，再揭晓。</p>
        <p class="lead" data-step="1" data-hide="2">从约 <b>1/7000</b> 降到约 <b>1/2 亿</b>：墙厚翻倍，概率小了约 <b>2.8 万倍</b>，不是减半。</p>
        <p class="lead" data-step="2">墙厚在指数上，所以对墙厚<b>极其敏感</b>。第一站的闪存、磁头、显微镜，用的都是这一点。（左边已换成质子：同样 1 nm 的墙，概率约 <b>10<sup>−190</sup></b>。）</p>
      </div></div>
    <div class="ph-ctl" data-interactive>
      <label class="ph-row"><span>墙厚 a</span><input class="ph-range" data-k="a" type="range" min="0.2" max="2" step="0.1"><output data-o="a"></output></label>
      <label class="ph-row"><span>墙高 V<sub>0</sub></span><input class="ph-range" data-k="V" type="range" min="1.2" max="4" step="0.1"><output data-o="V"></output></label>
      <div class="ph-row"><span>粒子</span><div class="ph-seg"><button data-m="e">电子</button><button data-m="p">质子</button></div></div>
      <p class="cap ph-fixed">粒子能量固定为 1 eV</p>
      <div class="ph-card"><p class="small">穿过去的概率 T</p><p class="ph-T"></p><p class="small ph-Tsub"></p></div>
    </div>
    <div class="ph-fig"><svg viewBox="0 0 940 520">
      <line class="ph-elv" x1="24" x2="916" /><path class="ph-wall" /><path class="ph-wave" />
      <text class="ph-tE" x="36">E = 1 eV</text><text class="ph-tV" text-anchor="middle"></text><text class="ph-ta" text-anchor="middle"></text>
    </svg></div>
    <p class="cap ph-figcap">波形是示意：墙后波的高度按概率的对数画，否则小得看不见。左边的概率读数按方形势垒公式精确计算。</p>`,
  notes: `【要点】隧穿概率随墙厚按指数下降：墙厚翻倍，概率不是减半，而是小几万倍。
【过渡】答疑：被问到“为什么说极其敏感”时输入 27 跳过来；讲完输入 25 回到出处页。
【提问】墙从 1 nm 加厚到 2 nm，电子穿过去的概率会变成多少？一半，还是十分之一？【答】都不是，小了约 2.8 万倍。
【操作】先让大家猜、举手表态。按 →，墙自动从 1 nm 加厚到 2 nm；再按 →，点明“极其敏感”（页面上顺带给出质子的数字）。滑块和按钮也能用鼠标拖、点，翻页笔不会动到它们。
【讲稿】电子能漏过墙。那到底漏多少？我们来算一算。现在是一个电子，能量 1 电子伏，墙高 2 电子伏，墙厚 1 纳米，它穿过去的概率大约是七千分之一。请大家猜：墙加厚到 2 纳米，概率会变成多少？觉得是一半的举手；觉得是十分之一的举手。（按 →）答案是大约两亿分之一，小了将近三万倍。墙厚只翻了一倍，概率却掉了四个多数量级，因为它是按指数下降的。（按 →）这个“极其敏感”，就是下面三种技术共同的钥匙：墙厚差一点点，电流差好几个数量级，所以它能用来存数据，也能用来看原子，也会在芯片里捣乱。顺便说一句，换成质子，质量是电子的一千八百多倍，同样 1 纳米的墙，概率大约是 10 的负 190 次方，所以日常的东西根本看不到隧穿。
【出处】方形势垒的精确透射公式，见附录三；数值用脚本验算过。`,
  enter(ctx, o) {
    BG.show(ctx, o);
    const st = ctx.state;
    if (st.bound) return;
    st.bound = true;
    st.v = { a: 1, V: 2, m: 'e' };
    ctx.$$('.ph-range').forEach((r) => r.addEventListener('input', () => { stop(ctx); st.v[r.dataset.k] = +r.value; draw(ctx); }));
    ctx.$$('.ph-seg button').forEach((b) => b.addEventListener('click', () => { stop(ctx); st.v.m = b.dataset.m; draw(ctx); }));
  },
  // Step 0: electron, 1 nm. Step 1: the wall thickens to 2 nm. Step 2: a proton at 1 nm. Drags in between are transient.
  step(ctx, s, o) {
    stop(ctx);
    const v = ctx.state.v;
    v.V = 2; v.m = s >= 2 ? 'p' : 'e';   // step 2 shows the proton the page text mentions
    if (s === 1 && !(o.instant || o.dir < 0)) {
      v.a = 1; draw(ctx);
      const tw = gsap.to(v, { a: 2, duration: 1.6, delay: .3, ease: 'power2.inOut', onUpdate: () => draw(ctx), onComplete: () => ctx.busy.delete(done) });
      const done = { finish() { tw.progress(1); } };
      ctx.state.tw = tw; ctx.state.done = done; ctx.busy.add(done);
    } else { v.a = s === 1 ? 2 : 1; draw(ctx); }
  },
  leave(ctx) { stop(ctx); },
};
