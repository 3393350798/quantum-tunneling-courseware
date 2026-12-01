// 06 收束 + 附录 (design.md §2、§4).
import gsap from 'gsap';
import { BG } from './common.js';
import { shapes, fmtK } from './fridge.js';
import { barrierHeight } from '../rigs/washboard.js';
import { wall, demo } from './c07-demo.js';
export { shapes };

// The answer to the main question: the same tunnelling, three roles. Each card lights the plate of the station where it shows up.
const ROLE = [
  ['麻烦', 'bad', '晶体管漏电：绝缘层只有几个原子厚，电子直接穿过去。', '300 K'],
  ['工具', 'good', '闪存、磁头、显微镜；黑洞照片的接收机、脑磁图、电压基准。', '300 K 到 4 K'],
  ['算力', 'q', '量子比特：整个电路像一个量子粒子，0.01 K 下用来计算。', '0.01 K'],
];
const LIT = [0, 2, 6];   // the stop each card lights: top plate, 4 K plate, chip

const end = {
  id: 'c06-end', ch: 5, kind: 'highlight', title: '同一个隧穿，三种身份', min: 1, steps: 3, cls: 'ph-rigpage ph-end',
  html: `<div class="title-zone"><div class="h2">同一个隧穿，三种身份</div>
      <div class="ph-leads">
        <p class="lead" data-hide="1">镜头回到室温。穿墙这件怪事，是怎么变成技术的？</p>
        <p class="lead" data-step="1" data-hide="3">在你的处理器里，它是漏电的麻烦；在闪存、磁头和超导探测器里，它是干活的工具。</p>
        <p class="lead" data-step="3">越往下越冷，用到的量子性越多：到了芯片上，它是算力。</p>
      </div></div>
    <p class="ph-end-read"><b data-o="t">300</b> K</p>
    <div class="rig-hit ph-end-hit" data-interactive></div>
    <ol class="ph-end-list">${ROLE.map(([h, c, b, t], i) => `<li class="${c}" data-step="${i + 1}"><b>${h}</b><span>${b}</span><em>${t}</em></li>`).join('')}</ol>
    ${ROLE.map(([h], i) => `<p class="ph-riglab to-l" data-anchor="l${LIT[i]}" data-step="${i + 1}"${i < 2 ? ` data-hide="${i + 2}"` : ''}>${h}</p>`).join('')}`,
  notes: `【要点】回答主线问题：同一个隧穿，在晶体管里是麻烦，在闪存、磁头、显微镜和超导探测器里是工具，在量子芯片里是算力。
【过渡】总结：镜头从芯片一路拉回室温，读数升回 300 K，回到开场“人能穿墙吗”。
【提问】哪个技术用到了隧穿的哪一点？【答】闪存：电子被关进墙里；磁头和显微镜：电流对距离、对磁化方向极其灵敏；晶体管：不想要的漏电。
【操作】进页时镜头自动拉远。按 → 三次，每按一次出现一张卡片并点亮制冷机上对应的一层。讲完停两秒再翻页，然后问回忆问题。
【讲稿】我们回到室温，回到开头的问题：穿墙这件怪事，是怎么变成技术的？答案是：同一个隧穿，三种身份。（按 →）第一种，麻烦。芯片越做越小，晶体管里的绝缘层薄到几个原子，电子直接穿过去，变成漏电。（按 →）第二种，工具。闪存把电子关进墙里存数据，磁头和显微镜用电流对距离、对磁化方向的灵敏去读，拍黑洞照片的接收机、数光子的探测器、定义伏特的芯片，也都靠超导和隧穿。（按 →）第三种，算力。再往下冷到 0.01 K，整个电路像一个量子粒子，最低两级台阶就是量子比特。越往下越冷，用到的量子性越多。最后留一个问题：刚才这些东西，每一样用的是隧穿的哪一点？谢谢大家。
【出处】综合全课。`,
  enter(ctx, o) {
    BG.show(ctx, { ...o, alpha: .3 });
    const r = ctx.fx.rig('fridge3d'), S = .64;
    r.show({ at: [1400, 620], instant: o.instant });
    r.bind(ctx.el);
    r.light('all', { instant: true });
    const b = ctx.$('[data-o="t"]');
    if (ctx.state.pull) { ctx.state.pull.kill(); ctx.state.pull = null; }
    if (o.instant || o.dir < 0) { r.focus('all', { instant: true, scale: S }); b.textContent = '300'; return; }
    // The only pull-back of the course: from the chip out to the whole machine, the readout climbing back to room temperature.
    r.focus(6, { instant: true, scale: 1.2 });
    r.focus('all', { dur: 2.6, scale: S });
    const v = { x: -2 };
    b.textContent = fmtK(.01);
    const tw = gsap.to(v, { x: Math.log10(300), duration: 2.4, ease: 'power2.inOut', onUpdate: () => { b.textContent = fmtK(10 ** v.x); }, onComplete: () => ctx.busy.delete(done) });
    const done = { finish() { tw.progress(1); r.focus('all', { instant: true, scale: S }); } };
    ctx.state.pull = tw; ctx.busy.add(done);
  },
  step(ctx, s) {
    const r = ctx.fx.rig('fridge3d');
    r.light(s === 0 ? 'all' : LIT[s - 1], { instant: s === 0 });
  },
  leave(ctx) { if (ctx.state.pull) ctx.state.pull.kill(); },
};

const REFS = [
  ['闪存', 'Y. Cai 等, arXiv:1711.11427（NAND 闪存的错误与寿命）；JEDEC JESD218（固态硬盘寿命与保存要求）。'],
  ['磁头', '维基“Tunnel magnetoresistance”；IBM, A Boy and His Atom（2013）。晶体管：Intel 90 nm（2002）和 45 nm（2007）工艺新闻稿。'],
  ['超导', 'Event Horizon Telescope, arXiv:1906.11239；S. Reddy 等, Optica（2020）；Liu 等, PRL 130, 210801（2023）；NIST 约瑟夫森电压基准。'],
  ['医院', '磁共振：NbTi 超导磁体，Philips BlueSeal；脑磁图：Hämäläinen 等, Rev. Mod. Phys. 65, 413（1993）；Clarke & Braginski《The SQUID Handbook》。'],
  ['诺奖', 'The Nobel Prize in Physics 2025（nobelprize.org）；M. H. Devoret 等, Phys. Rev. Lett. 55, 1908 和 1543（1985）。'],
  ['芯片', 'Google Quantum AI, Nature 638, 920（2025）；祖冲之三号, PRL 134, 090601（2025）；IBM Condor；天衍-504；J. Koch 等, PRA 76, 042319（2007）。'],
  ['密码', 'C. Gidney, arXiv:2505.15917（2025）；Pinnacle, arXiv:2602.11457（2026）；NIST FIPS 203/204/205（2024）；NIST IR 8547。'],
];
const refs = {
  id: 'c06-refs', ch: 5, kind: 'explain', title: '出处与致谢', min: 0.3, steps: 0,
  html: `<div class="title-zone"><div class="h2">谢谢大家，欢迎提问</div>
      <p class="lead" style="max-width:none">本课的主要出处。原理和演示在附录：第 26 到 31 页，输入页码再按回车。</p></div>
    <ul class="ph-refs">${REFS.map(([h, t]) => `<li><b>${h}</b><span>${t}</span></li>`).join('')}</ul>
    <p class="cap ph-refs-note">感谢老师和全组同学。画面全部由代码实时生成，没有使用生成式图像。</p>`,
  notes: `【要点】给出主要出处，致谢，进入提问。
【过渡】收尾：交代出处，进入提问。
【操作】这一页不用翻步。提问时被问到原理：输入 26 到 31 再按回车跳到附录（26 墙与小球，27 隧穿滑块，28 方形势垒公式，29 搓衣板与逃逸速率，30 搓衣板演示，31 能级阶梯）；答完输入 25，回到这一页。
【讲稿】这是本课用到的主要出处，都写在屏幕上，欢迎课后核对。原理课上讲过，今天没讲的公式和演示都放在附录里：隧穿的墙与小球、隧穿滑块、方形势垒的透射概率、搓衣板与逃逸速率，还有为什么非要约瑟夫森结的能级阶梯。谢谢大家，欢迎提问。
【出处】见本页。`,
  enter(ctx, o) { BG.show(ctx, o); },
};

const tunnel = {
  id: 'c07-tunnel', ch: 6, kind: 'explain', title: '附录三　方形势垒的透射概率', min: 0, steps: 0, cls: 'ph-app',
  html: `<div class="title-zone"><div class="h2">附录三　方形势垒的透射概率</div>
      <p class="lead" style="max-width:none">第一站演示里的每个数字都由下面这条公式算出。</p></div>
    <div class="ph-eqs">
      <p class="ph-eq"><span class="v">T</span> = <span class="pa">[</span> 1 + <span class="fr"><span class="n"><span class="v">V</span><sub>0</sub><sup>2</sup> sinh<sup>2</sup>(<span class="v">κa</span>)</span><span class="d">4<span class="v">E</span>(<span class="v">V</span><sub>0</sub> − <span class="v">E</span>)</span></span> <span class="pa">]</span><sup>−1</sup></p>
      <p class="ph-eq"><span class="v">κ</span> = <span class="fr"><span class="n"><span class="rt-s">√</span><span class="rt">2<span class="v">m</span>(<span class="v">V</span><sub>0</sub> − <span class="v">E</span>)</span></span><span class="d"><span class="v">ℏ</span></span></span></p>
      <p class="ph-eq sm"><span class="v">κa</span> ≫ 1 时　<span class="v">T</span> ≈ 16 (<span class="v">E</span>/<span class="v">V</span><sub>0</sub>)(1 − <span class="v">E</span>/<span class="v">V</span><sub>0</sub>) e<sup>−2<span class="v">κa</span></sup></p>
    </div>
    <ul class="ph-app-notes">
      <li><span class="v">E</span> 是粒子动能，<span class="v">V</span><sub>0</sub> 是墙高，<span class="v">a</span> 是墙厚，<span class="v">m</span> 是粒子质量。</li>
      <li>指数里是 −2<span class="v">κa</span>，<span class="v">κ</span> 正比于 √<span class="v">m</span>：墙厚和质量都在指数上，所以墙加厚一倍，概率不是减半，是缩小几万倍。</li>
      <li>电子取 <span class="v">E</span> = 1 eV、<span class="v">V</span><sub>0</sub> = 2 eV，得 <span class="v">κ</span> ≈ 5.12 nm⁻¹：墙厚 1 nm 时 <span class="v">T</span> ≈ 1.4×10⁻⁴，2 nm 时 ≈ 5×10⁻⁹。</li>
    </ul>`,
  notes: `【要点】给出第一站演示所用的方形势垒精确公式，并指出指数依赖是关键。
【操作】被问到“数字怎么算的”时，输入 28 再按回车跳到这里。不讲推导。
【讲稿】演示里的数字都来自这条公式。T 是穿过去的概率，E 是粒子的动能，V₀ 是墙的高度，a 是墙的厚度。关键看第二条里的 κ：它和墙厚 a 相乘之后出现在指数上，所以墙厚一变，概率是按指数变的，不是按比例变的。墙厚超过 1 纳米时，下面那条近似就很好用了。
【出处】量子力学教材的方形势垒透射系数；数值用脚本验算过。`,
  enter(ctx, o) { BG.show(ctx, o); },
};

const escape = {
  id: 'c07-escape', ch: 6, kind: 'explain', title: '附录四　搓衣板与逃逸速率', min: 0, steps: 0, cls: 'ph-app',
  html: `<div class="title-zone"><div class="h2">附录四　搓衣板与逃逸速率</div>
      <p class="lead" style="max-width:none">第三站演示里“搓衣板”的形状和逃逸速率。</p></div>
    <div class="ph-eqs">
      <p class="ph-eq"><span class="v">U</span>(<span class="v">δ</span>) = −<span class="v">E</span><sub>J</sub> (cos <span class="v">δ</span> + <span class="v">s δ</span>)，　<span class="v">s</span> = <span class="v">I</span>/<span class="v">I</span><sub>c</sub></p>
      <p class="ph-eq">Δ<span class="v">U</span> = 2<span class="v">E</span><sub>J</sub> <span class="pa">[</span> <span class="rt-s">√</span><span class="rt">1 − <span class="v">s</span><sup>2</sup></span> − <span class="v">s</span> arccos <span class="v">s</span> <span class="pa">]</span></p>
      <p class="ph-eq sm">热激发　Γ ∝ e<sup>−Δ<span class="v">U</span>/<span class="v">kT</span></sup>　　低温隧穿　Γ ∝ e<sup>−7.2 Δ<span class="v">U</span>/<span class="v">ℏω</span><span class="dn">p</span></sup></p>
    </div>
    <ul class="ph-app-notes">
      <li><span class="v">δ</span> 是结两侧的相位差，<span class="v">s</span> 是偏置电流占临界电流的比例，Δ<span class="v">U</span> 是坎的高度，<span class="v">ω</span><sub>p</sub> 是坑底小振荡的角频率。</li>
      <li>电流越大，搓衣板越倾斜，坎越矮。热激发的速率随降温急剧下降；低温下的隧穿速率几乎与温度无关，系数 7.2 来自无阻尼的三次势近似。</li>
      <li>1985 年的实验测到了这条与温度无关的逃逸速率，数值又和没有可调参数的理论一致，才确认是整个电路在隧穿。</li>
    </ul>`,
  notes: `【要点】给出搓衣板势能、坎高和两种逃逸速率的公式，说明低温下速率与温度无关。
【操作】被问到“逃逸速率怎么算”时，输入 29 再按回车跳到这里。不讲推导，7.2 这个系数只说是该模型下的计算结果。
【讲稿】搓衣板的形状由第一条给出：δ 是结两边超导波函数的相位差，电流越大，板越倾斜。第二条是坎的高度，s 是偏置电流占临界电流的比例。逃逸有两种：温度高时靠热激发，越冷越慢；温度很低时靠隧穿，速率几乎不再随温度变化。1985 年测到的就是这条不随温度变化的速率，数值和没有可调参数的理论一致。
【出处】Devoret, Martinis, Clarke, Phys. Rev. Lett. 55, 1908 (1985)；Martinis, Devoret, Clarke, Phys. Rev. Lett. 55, 1543 (1985)。`,
  enter(ctx, o) { BG.show(ctx, o); },
};

// The tilted washboard: the slider is the current, the ball is the phase difference.
const wash = {
  id: 'c07-wash', ch: 6, kind: 'explain', title: '附录五　搓衣板演示', min: 0, steps: 0, cls: 'ph-rigpage ph-wash',
  html: `<div class="title-zone"><div class="h2">附录五　搓衣板演示</div>
      <p class="lead">相位差的方程，和小球在倾斜搓衣板上滚动一模一样。拖动电流，板越来越斜；小球一逃出坑，结两端就有了电压。</p></div>
    <div class="ph-ctl ph-wash-ctl" data-interactive>
      <label class="ph-row"><span>电流 I/I<sub>c</sub></span><input class="ph-range" data-k="s" type="range" min="0" max="1.05" step="0.01"><output data-o="s"></output></label>
      <button class="ph-btn" data-reset>放回坑里</button>
      <div class="ph-card ph-wash-read"><div><p class="small">坎还剩</p><p class="ph-T" data-o="h"></p></div><div><p class="small">结两端的电压</p><p class="ph-T" data-o="v">0</p></div></div>
    </div>
    <div class="rig-hit ph-wash-hit" data-interactive></div>
    <p class="ph-riglab" data-anchor="ball">相位差</p>
    <p class="ph-riglab" data-anchor="top">坎</p>
    <div class="ph-wash-q"><p class="cap">横轴是相位差，纵轴是能量。这道坎是能量的坎，不是那层绝缘层。实验反复加电流、记下电压出现的时刻，测出逃逸速率。</p>
      <p class="small">留一个问题：小球逃出去，是翻过坎，还是穿过坎？</p></div>`,
  notes: `【要点】相位差这个“小球”待在坑里时结两端没有电压；逃出坑滚下去，电压就出现。
【过渡】附录：被问到“逃逸速率怎么测”时，输入页码跳到这一页。
【操作】这一页没有分步，用鼠标拖“电流”滑块。小球逃出坑后点“放回坑里”重来。翻页笔不会碰到滑块。
【提问】小球逃出去，是翻过坎，还是穿过坎？【答】课上第三站回答：既能翻过去，也能穿过去，冷到一定程度只剩穿。
【讲稿】相位差这个变量会怎么动？它的运动方程，和一个小球在倾斜的搓衣板上滚动一模一样。所以我们直接把相位差画成一个小球。这就是描述约瑟夫森结的标准图像：横轴是相位差，纵轴是能量，形状是一条倾斜的波浪。注意，这里的坎不是刚才那层绝缘层：绝缘层是库珀对的墙，这道坎是相位差这个小球面前的能量坎。小球待在坑底时，结两端没有电压。（拖动滑块）电流越大，搓衣板越斜，坎越来越矮。坎矮到一定程度，小球就逃出坑，顺着斜坡滚下去。大家看电压表：它跳起来了，因为相位差一变化，结两端就有电压。真实的实验就是这样测的：反复慢慢加大电流，记下电压出现的时刻，统计小球逃出去的速率。（点“放回坑里”）小球逃出去的时候，是翻过这道坎，还是穿过这道坎？课上第三站有实验的回答。
【出处】倾斜搓衣板势能 U(δ) = −E_J(cos δ + δ·I/I_c)，公式见附录四。`,
  enter(ctx, o) {
    BG.show(ctx, { ...o, alpha: .3 });
    const st = ctx.state;
    const r = ctx.fx.rig('washboard');
    r.show({ at: [1270, 660], scale: 1.05, instant: o.instant });
    r.bind(ctx.el);
    if (st.bound) return;
    st.bound = true;
    st.s = .35;
    const range = ctx.$('.ph-range');
    const paint = () => {
      range.value = st.s;
      range.style.setProperty('--p', (st.s / 1.05) * 100 + '%');
      ctx.$('[data-o="s"]').textContent = st.s.toFixed(2);
      const h = barrierHeight(Math.min(st.s, .999));
      ctx.$('[data-o="h"]').textContent = st.s >= 1 ? '没有了' : (h / 2 * 100).toFixed(0) + '%';
    };
    range.addEventListener('input', () => { st.s = +range.value; r.setS(st.s); paint(); });
    ctx.$('[data-reset]').addEventListener('click', () => { r.reset(); });
    r.watch((rr) => { ctx.$('[data-o="v"]').textContent = rr.running ? '有电压' : '0'; });
    paint();
  },
  step(ctx, s, o) {
    const r = ctx.fx.rig('washboard');
    r.mode('drive', { s: ctx.state.s ?? .35 });
    if (o.instant) r.reset();
  },
};


const ladder = {
  id: 'c07-ladder', ch: 6, kind: 'explain', title: '附录六　为什么非要约瑟夫森结', min: 0, steps: 1, cls: 'ph-rigpage ph-lad',
  html: `<div class="title-zone"><div class="h2">附录六　为什么非要约瑟夫森结</div>
      <p class="lead ph-leads"><span data-hide="1">左边是普通 LC 电路，台阶间隔完全相等；右边是约瑟夫森结电路，台阶越往上越密。哪边能当量子比特？先猜。</span>
        <span data-step="1">微波对准 0→1 的间隔：左边一级一级往上爬，停不下来；右边只在 0 和 1 之间来回。</span></p></div>
    <div class="rig-hit ph-lad-hit" data-interactive></div>
    <p class="ph-riglab mid" data-anchor="lc" data-hide="1">普通 LC 电路：台阶等距</p>
    <p class="ph-riglab mid" data-anchor="jj" data-hide="1">约瑟夫森结电路：越往上越密</p>
    <p class="ph-riglab mid" data-anchor="lc" data-step="1">普通 LC 电路：停不下来</p>
    <p class="ph-riglab mid" data-anchor="jj" data-step="1">约瑟夫森结电路：只在 0 和 1 之间</p>
    <p class="ph-riglab" data-anchor="j0">0</p>
    <p class="ph-riglab" data-anchor="j1">1</p>
    <p class="ph-riglab" data-anchor="j2">2</p>
    <p class="cap ph-lad-note">0→1 约 5 GHz，1→2 比它低约 0.2～0.3 GHz。动画按多能级驱动方程计算，速度放慢了。</p>`,
  notes: `【要点】只有台阶不等距，才能用一道微波单独挑出最低两级，所以量子比特离不开约瑟夫森结。
【过渡】附录：被问到“为什么非要约瑟夫森结”时，输入页码跳到这一页。
【提问】左右两个电路，哪边能当量子比特？【答】右边。左边的台阶间隔相等，微波会把小球一级一级往上送。
【操作】先让大家猜，再按 → 打开微波。动画是按方程算的，但放慢了很多，讲的时候要说明。
【讲稿】拿最低两级当 0 和 1，听起来很简单。可是普通物理里学过的 LC 振荡电路，量子地看也有台阶，为什么非要约瑟夫森结？我们把两种电路放在一起看。左边是普通的 LC 电路，它的台阶间隔完全相等。右边是约瑟夫森结电路，台阶越往上越密。请大家先猜：用一道微波去驱动，哪一边能稳定地当量子比特？（等回答）（按 →）微波的频率对准最低两级的间隔。左边因为每一级的间隔都一样，小球被一级一级往上送，停不下来，0 和 1 根本挑不出来。右边的 1→2 间隔比 0→1 低大约 0.2 GHz，这道微波只要不太强，对它几乎不起作用，小球只在 0 和 1 之间来回。所以超导量子比特离不开约瑟夫森结。补充一句：0→1 大约是 5 GHz，这个动画是按真实的多能级方程算的，只是把速度放慢了，否则一秒钟要振荡几十亿次。
【出处】Koch 等，Phys. Rev. A 76, 042319 (2007)：transmon 的频率和非谐性。`,
  enter(ctx, o) {
    BG.show(ctx, { ...o, alpha: .3 });
    const r = ctx.fx.rig('ladder');
    r.show({ at: [960, 770], scale: .8, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s) { ctx.fx.rig('ladder').drive(s >= 1); },
};

export default [end, refs, wall, demo, tunnel, escape, wash, ladder];
