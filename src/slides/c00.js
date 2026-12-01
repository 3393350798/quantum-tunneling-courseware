// 00 开场 (design.md §4): 封面、举手投票、主线问题与路线。
import gsap from 'gsap';
import { makeShape, rng, sample } from '../fx/shapes.js';
import { F, K, shapes as fridgeShapes, tintTo } from './fridge.js';
import { STOPS } from '../rigs/fridge3d.js';

// c00-hook: a person made of particles walks into a wall and bounces back. The whole scene is one point list; each pose
// only moves the person's points, so a morph between poses reads as motion instead of a reshuffle.
const FOOT = [1250, 880], WALL = [1610, 1700, 240, 880];
let scene = null;
function hookScene(N) {
  if (scene) return scene;
  const r = rng(41), pts = [];
  const man = sample((g) => {
    g.translate(...FOOT); g.scale(1.42, 1.42);
    g.strokeStyle = g.fillStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; g.lineWidth = 34;
    g.beginPath(); g.arc(14, -318, 46, 0, 7); g.fill();
    g.beginPath(); g.moveTo(8, -240); g.lineTo(-2, -110); g.stroke();
    g.lineWidth = 25;
    g.beginPath(); g.moveTo(8, -222); g.lineTo(58, -160); g.lineTo(112, -196); g.stroke();
    g.beginPath(); g.moveTo(8, -222); g.lineTo(-44, -158); g.lineTo(-66, -96); g.stroke();
    g.lineWidth = 29;
    g.beginPath(); g.moveTo(-2, -110); g.lineTo(52, -62); g.lineTo(48, -6); g.stroke();
    g.beginPath(); g.moveTo(-2, -110); g.lineTo(-40, -58); g.lineTo(-92, -14); g.stroke();
  }, 2, (a, b, c, al) => (al > 128 ? { c: r() < .72 ? K.ember : K.gold, a: .75 + r() * .5, d: r(), man: true } : null));
  pts.push(...man);
  const bricks = sample((g) => {
    const [x0, x1, y0, y1] = WALL, h = 45;
    g.strokeStyle = '#fff'; g.lineWidth = 4;
    g.strokeRect(x0, y0, x1 - x0, y1 - y0);
    for (let y = y0 + h, k = 0; y < y1; y += h, k++) {
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.stroke();
      const x = x0 + (x1 - x0) * (k % 2 ? .28 : .68);
      g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + h); g.stroke();
    }
    g.beginPath(); g.moveTo(1040, y1 + 4); g.lineTo(1800, y1 + 4); g.stroke();
  }, 2, (a, b, c, al) => (al > 90 ? { c: K.gold, a: 1.25, d: r() } : null));
  pts.push(...bricks);
  for (let k = 0; k < 2600; k++) pts.push({ x: WALL[0] + r() * (WALL[1] - WALL[0]) - 960, y: 540 - WALL[2] - r() * (WALL[3] - WALL[2]), z: 0, c: K.brass, a: .5, d: r() });
  while (pts.length < N) {
    const x = (r() - .45) * 2300;
    pts.push({ x, y: (r() - .5) * 1300, z: -200 - r() * 1200, c: r() < .6 ? K.ember : K.brass, a: (.12 + r() * .34) * (x > 0 ? 1 : .5), d: r() });
  }
  return (scene = pts);
}
function pose(N, dx, tilt) {
  const fx = FOOT[0] - 960, fy = 540 - FOOT[1], c = Math.cos(tilt), s = Math.sin(tilt);
  const pts = hookScene(N).map((p) => {
    if (!p.man) return p;
    const x = p.x - fx, y = p.y - fy;
    return { ...p, x: fx + dx + x * c - y * s, y: fy + x * s + y * c };
  });
  return makeShape(N, pts, { seed: 73, share: 1, size: 2.3, drift: 1.2, spread: .45, jitter: .8 });
}
export const shapes = { ...fridgeShapes, hook0: (N) => pose(N, 0, 0), hook1: (N) => pose(N, 196, -.1), hook2: (N) => pose(N, -60, .17) };

// The four stations, labelled beside their plates on the cover (same geometry as the particles).
const STN = [[0, '300 K', '闪存、磁头、显微镜'], [2, '4 K', '磁共振、黑洞'], [4, '0.1 K', '2025 年诺奖'], [5, '0.01 K', '量子芯片']];
const labels = STN.map(([p, t, n], i) => {
  const [y, R] = F.plates[p];
  return `<li${i ? '' : ' class="on"'} style="left:${960 + F.CX + R + 23}px;top:${540 - y}px"><b>${t}</b><span>${n}</span></li>`;
}).join('');

const cover = {
  id: 'c00-cover', ch: 0, kind: 'highlight', title: '封面', min: 0.5, steps: 1, hud: false, cls: 'ph-cover',
  html: `<p class="ph-kick ph-cv-kick">一路降温到 0.01 K</p>
    <div class="ph-cv-title">会“穿墙”的电路</div>
    <p class="ph-cv-sub">从你的 U 盘到量子芯片</p>
    <ol class="ph-stations" data-step="1">${labels}</ol>
    <p class="ph-chiptag cap" data-step="1">量子芯片挂在最冷的一层，温度只有宇宙背景的约 1/270<i></i></p>
    <p class="cover-hint cap">按 → 开始降温</p>`,
  notes: `【要点】开场钩子：这节课发生在一台稀释制冷机里，越往下越冷；每一层有一类技术。
【操作】先停在这一页，等大家安静。按 →，橙色的热运动冷却下来，聚成金色的冷板和最底下的芯片。
【讲稿】大家好。（按 →）屏幕上这台机器叫稀释制冷机。它的最底层只有约 0.01 K，也就是零下 273.14 摄氏度，温度只有宇宙微波背景 2.7 K 的两百多分之一。今天我们就从顶上的室温出发，一层一层往下走。每一层，看一类用到“穿墙”的技术：从你们口袋里的 U 盘，一直到量子芯片。
【出处】宇宙微波背景温度约 2.725 K；稀释制冷机混合室基温约 10 mK（Bluefors 等厂商的产品指标）。`,
  step(ctx, s, o) {
    ctx.$('.cover-hint').style.display = s ? 'none' : '';
    tintTo(ctx, s ? 0 : 'heat', o.instant);
    ctx.fx.show(s ? 'fridge' : 'heat', s ? { dur: 3.2, swirl: .9, spread: .6, instant: o.instant } : { dur: 1.2, swirl: .3, instant: o.instant });
  },
};

// log10 of the tunnelling probability: a 60 kg person, a 10 cm wall, a barrier 1 J above the kinetic energy.
// κ = √(2m·ΔV) / ħ, T ~ exp(−2κa). A toy order-of-magnitude model (design.md §6).
const LOG10_HUMAN = (() => { const hbar = 1.0545718e-34; return -2 * Math.sqrt(2 * 60 * 1) / hbar * 0.1 / Math.LN10; })();
const humanText = () => {
  const e = Math.floor(Math.log10(-LOG10_HUMAN));
  return `10<sup>−${(-LOG10_HUMAN / 10 ** e).toFixed(0)}×10<sup>${e}</sup></sup>`;
};

const hook = {
  id: 'c00-hook', ch: 0, kind: 'interact', title: '人能穿墙吗？', min: 1.0, steps: 1, cls: 'ph-hook',
  html: `<div class="title-zone"><div class="h2">人穿过一面墙的概率有多大？</div>
      <div class="ph-leads">
        <p class="lead" data-hide="1">把人当成一个 60 kg 的粒子，墙厚 10 cm。先举手选一个，再揭晓。</p>
        <p class="lead" data-step="1">答案是 D：比这些都小得多。人穿不过墙，可你口袋里 U 盘里的电子，每天都在穿墙。</p>
      </div></div>
    <div class="ph-votes">${['百万分之一', '10<sup>−100</sup>', '10<sup>−1000</sup>', '比这些都小得多'].map((t, i) => `<div class="ph-vote${i === 3 ? ' right' : ''}"><b>${'ABCD'[i]}</b><span>${t}</span></div>`).join('')}</div>
    <div class="ph-hook-ans" data-step="1">
      <p class="ph-hook-num"><span>约</span>${humanText()}</p>
      <p class="small">把小数点后的 0 写出来，每个 0 占 1 毫米，长度约是可观测宇宙直径的<b>一万倍</b>。</p>
    </div>
    <i class="ph-hit"></i>
    <p class="cap ph-hook-note" data-step="1">数量级估算：把墙看成比人的动能高 1 焦耳的势垒，参数改一个数量级，结论不变。这是玩具模型，不是精确计算。</p>`,
  notes: `【要点】人穿墙的概率小到无法想象，先把“指数小”这个感觉立住。
【过渡】转折：先问一个更夸张的问题，人能不能穿墙。
【操作】四个选项一进页就在屏幕上。先请大家举手选 A、B、C、D，再按 → 揭晓：小人撞墙弹回，D 亮起，数字出现。
【提问】人穿过一面墙的概率有多大？【答】D，比 10 的负 1000 次方还小得多，约为 10 的负 9×10³³ 次方。
【讲稿】说电路之前，先问大家一个更夸张的问题：人能穿墙吗？物理上不是绝对不能，而是概率小得离谱。我们把人当成一个 60 千克的粒子，墙厚 10 厘米，把墙当成比人的动能高 1 焦耳的势垒。（举手）选 A 百万分之一的举手……选 B……选 C……选 D……（按 →）答案是 D。这个概率大约是 10 的负 9×10³³ 次方，负号后面是 9，再跟 33 个零。把小数点后面的零写出来，每个零占 1 毫米，这条纸带的长度大约是可观测宇宙直径的一万倍。参数改一个数量级，结论也不会变。所以人穿不过墙。可是，你们口袋里的 U 盘里，电子每天都在穿墙，这一点我们待会儿就看。
【出处】方形势垒的数量级估算：T ~ exp(−2κa)，κ = √(2m·ΔV)/ħ，m = 60 kg，ΔV = 1 J，a = 0.1 m；可观测宇宙直径约 8.8×10²⁶ m。`,
  enter(ctx, o) { tintTo(ctx, 'heat', o.instant); },
  step(ctx, s, o) {
    ctx.$('.ph-votes').classList.toggle('done', s >= 1);
    if (ctx.state.hit) { ctx.state.hit.kill(); ctx.state.hit = null; }
    if (s === 0) ctx.fx.show('hook0', { dur: 1.4, swirl: .3, instant: o.instant });
    else if (o.instant || o.dir < 0) ctx.fx.show('hook2', { instant: true });
    else {
      // Into the wall, then back: the second morph is queued behind the first.
      ctx.fx.show('hook1', { dur: .5, swirl: 0 });
      ctx.fx.show('hook2', { delay: .55, dur: 1.2, swirl: 0 });
      ctx.state.hit = gsap.delayedCall(.5, () => ctx.fx.burstAt(ctx.$('.ph-hit'), '#ff8a5c'));
    }
  },
  leave(ctx) { if (ctx.state.hit) ctx.state.hit.kill(); },
};

// The route: the camera descends the real refrigerator, one stop per step, and ends on the chip.
const ROUTE = [0, 1, 2, 3, 4, 6];
// The course map: what each stop on the way down is for. Passing plates have no chapter of their own.
const MAP = ['第一站：闪存、磁头、显微镜', '路过', '第二站：磁共振、黑洞照片', '路过', '第三站：2025 年诺奖', '第四站：量子芯片和密码'];
const route = {
  id: 'c00-route', ch: 0, kind: 'explain', title: '这件怪事，怎么变成了技术？', min: 1.0, steps: ROUTE.length - 1, cls: 'ph-rigpage ph-route',
  html: `<div class="title-zone"><div class="h2">这件怪事，怎么变成了技术？</div>
      <p class="lead ph-leads"><span data-hide="1">人穿不过墙，电子却可以。主线问题：“穿墙”这件量子怪事，是怎么变成技术的？</span>
        <span data-step="1">今天的路线：沿着制冷机一路降温，每一站看一类技术。越往下越冷，用到的量子性越多。</span></p></div>
    <ol class="ph-route-list">${ROUTE.map((k, s) => `<li data-step="${s}"${MAP[s] === '路过' ? ' class="pass"' : ''}><b>${STOPS[k].temp}</b><span>${MAP[s]}</span></li>`).join('')}</ol>
    <div class="rig-hit" data-interactive></div>
    ${ROUTE.map((k, s) => `<p class="ph-riglab big to-l" data-anchor="l${k}" data-step="${s}"${s < ROUTE.length - 1 ? ` data-hide="${s + 1}"` : ''}>${STOPS[k].name}<b>${STOPS[k].temp}</b></p>`).join('')}`,
  notes: `【要点】抛出主线问题：“穿墙”这件量子怪事，是怎么变成技术的？镜头沿制冷机往下，每一站一类技术，2025 年诺奖在第三站。
【过渡】转折：人穿不过墙，可电子能，而且已经被人用起来了。
【操作】先是整台制冷机。按 → 五次，镜头沿制冷机往下走，经过 50 K、4 K、0.8 K、0.1 K，最后停在芯片上。鼠标可以拖动旋转。
【讲稿】人穿不过墙，可电子能，而且已经被人用起来了。今天要回答的就是这个问题：“穿墙”这件量子怪事，是怎么变成技术的？我们沿着这台制冷机一层一层往下找。（按 →）第一站，300 K，室温，就是这间教室。这里有你们口袋里的闪存、电脑里的硬盘磁头、看原子的显微镜，还有处理器里的漏电。（依次按 →）50 K 路过。第二站，4 K，超导电路：医院的磁共振、拍黑洞照片的接收机、数光子的探测器。0.8 K 路过。第三站，0.1 K，整个电路一起穿墙，这是 2025 年的诺贝尔物理学奖；它最低的两级台阶，就是量子比特。最底下是芯片，只有 0.01 K，是量子计算机。越往下越冷，用到的量子性越多。
【出处】诺贝尔奖官网 2025 年新闻稿；获奖理由“发现电路中的宏观量子力学隧穿和能量量子化”。`,
  enter(ctx, o) {
    tintTo(ctx, 0, o.instant);
    ctx.fx.show('bg0', { dur: 1.6, swirl: 0, instant: o.instant, alpha: .3 });
    const r = ctx.fx.rig('fridge3d');
    r.show({ at: [1490, 640], instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const r = ctx.fx.rig('fridge3d'), k = ROUTE[s];
    ctx.$$('.ph-route-list li').forEach((li, i) => li.classList.toggle('cur', i === s));
    if (s === 0) { r.focus('all', { instant: true, scale: .62 }); r.light(0, { instant: true }); return; }
    r.focus(k, { instant: o.instant, dur: 1.6, scale: 1 });
    r.light(k, { instant: o.instant });
  },
};

export default [cover, hook, route];
