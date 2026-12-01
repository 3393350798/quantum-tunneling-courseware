// c04-crypto: 十年内能破解网银用的加密吗？ (design.md §4). A padlock of particles on the right: gold (today's RSA) while
// the class votes and hears how far away the attack is; at step 2 it re-forms as a frost lock with a lattice inside
// (post-quantum cryptography is built on lattice problems). Left: vote, then a log-scale gap bar, then the two ways out.
import gsap from 'gsap';
import { BG } from './common.js';
import { tintTo, K } from './fridge.js';
import { makeShape, rng, sample } from '../fx/shapes.js';

const LX = 1440, LY = 600;   // lock centre, DOM px
function lock(N, fresh) {
  const r = rng(fresh ? 83 : 81), c1 = fresh ? K.frost : K.gold, c2 = fresh ? K.ice : K.brass;
  const pts = sample((g) => {
    g.strokeStyle = '#f00'; g.lineWidth = 26; g.lineCap = 'round';
    g.beginPath(); g.arc(LX, LY - 150, 112, Math.PI, 0); g.lineTo(LX + 112, LY - 70); g.moveTo(LX - 112, LY - 150); g.lineTo(LX - 112, LY - 70); g.stroke();
    g.lineWidth = 8; g.strokeRect(LX - 190, LY - 70, 380, 300);
    g.fillStyle = '#0f0';
    if (fresh) { for (let x = -150; x <= 150; x += 30) for (let y = -40; y <= 200; y += 30) { g.beginPath(); g.arc(LX + x + (y / 30 % 2) * 15, LY + y, 4, 0, 7); g.fill(); } }
    else g.fillRect(LX - 186, LY - 66, 372, 292);
    g.fillStyle = '#00f'; g.beginPath(); g.arc(LX, LY + 50, 30, 0, 7); g.fill(); g.fillRect(LX - 12, LY + 50, 24, 80);
  }, 2, (R, G, B, a) => {
    if (a < 90) return null;
    if (R > 120) return { c: c1, a: 1.1 + r() * .4, d: r() };
    if (B > 120) return { c: K.ember, a: 1.2, d: r() };
    return r() < (fresh ? .9 : .12) ? { c: c2, a: fresh ? .9 : .3, d: r() } : null;
  });
  return makeShape(N, pts.map((p) => ({ ...p, z: (r() - .5) * 40 })), { seed: 97, share: .7, size: 2.3, drift: 1.1, spread: .55, jitter: 1.2, ambient: .14 });
}
export const shapes = { lockOld: (N) => lock(N, false), lockNew: (N) => lock(N, true) };

// The gap on a log axis from 10^1 to 10^7 qubits: today's chips 10^2 to ~10^3, the attack needs 10^5 to 10^6.
const AX = (e) => ((e - 1) / 6 * 100).toFixed(1) + '%';
const GAP = `<div class="ph-gap">
    <div class="ph-gap-ax">${[1, 2, 3, 4, 5, 6, 7].map((e) => `<i style="left:${AX(e)}">10<sup>${e}</sup></i>`).join('')}
      <div class="ph-gap-bar now" style="left:${AX(2)};width:${AX(2.05)}" data-w="${AX(2.05)}"><span>今天的芯片</span></div>
      <div class="ph-gap-bar need" style="left:${AX(5)};width:${AX(2)}" data-w="${AX(2)}"><span>破解 RSA-2048 要</span></div></div>
    <p class="small">物理比特数（对数坐标）：差着两到四个数量级。</p></div>`;

export const crypto = {
  id: 'c04-crypto', ch: 4, kind: 'interact', title: '十年内能破解网银用的加密吗？', min: 1.8, steps: 2, cls: 'ph-cry',
  html: `<div class="title-zone"><div class="h2">十年内能破解网银用的加密吗？</div>
      <div class="ph-leads">
        <p class="lead" data-hide="1">Shor 算法能威胁 RSA。先举手：十年内，真能破解吗？</p>
        <p class="lead" data-step="1" data-hide="2">今天的硬件还差得远，但风险比数字显示的更早到来。</p>
        <p class="lead" data-step="2">所以不用等：锁已经在换。</p>
      </div></div>
    <div class="ph-yn" data-hide="1"><b>能</b><b>不能</b></div>
    <div class="ph-cry-col" data-step="1" data-hide="2">
      ${GAP}
      <div class="ph-panel"><b class="h3">但风险提前了：“先存后解”</b><p class="small">今天截获的密文，存起来，将来可能被解开。要保密十年以上的数据，现在就有风险。</p></div>
    </div>
    <ul class="ph-cry-list" data-step="2">
      <li><b>软件升级：抗量子密码</b><span>基于新的数学难题（右边锁里的“格”），直接用在今天的网络上。NIST 2024 年发布首批标准，浏览器已经在用它交换密钥。</span></li>
      <li><b>硬件方案：量子密钥分发</b><span>用极弱的激光脉冲传密钥，接收端靠第二站的单光子探测器。一般要专用设备和光纤。</span></li>
    </ul>
    <p class="ph-cry-tag cap" data-hide="2">粒子示意：今天的锁（RSA）</p>
    <p class="ph-cry-tag cap" data-step="2">粒子示意：新的锁，里面是“格”</p>`,
  notes: `【要点】一项局限、一项应对：离破解 RSA 还差两到四个数量级的比特数，但“先存后解”让风险提前，所以已经在换抗量子密码。
【过渡】追问：比特在变多，纠错也起作用了，它能破解网上的加密吗？
【提问】十年内，量子计算机能破解网银用的加密吗？【答】今天还差得远，但各国和大型网站已经开始换新的密码，因为风险比破解那一天来得更早。
【操作】先举手表态，再按 →：左边出现对数坐标上的差距条，两段一前一后长出来；再按 →：右边的金色锁散开，重新聚成一把冰蓝色的新锁，锁身里是格点。不要把估算说成“已经证明需要这么多”。页面不报抗量子密码在浏览器里的具体占比和时间表，被问到再答：已经在部署，具体数字以官方发布为准。
【讲稿】比特在变多，纠错也开始起作用了。那么问一个大家最关心的问题：十年内，量子计算机能破解网银用的加密吗？注意，是网银和各种网站用的 RSA 这类加密，就是右边这把锁。觉得十年内能破解的举手；觉得不能的举手。（按 →）先说还差多远。2025 年的一篇资源估算说，破解 RSA-2048 要不到一百万个有噪声的物理比特；2026 年初有一篇预印本把这个数字降到十万个以内，但依赖还没有实验验证的假设。今天最大的超导芯片在一百到一千多个比特之间，错误率也还不够低。放在对数坐标上看，差着两到四个数量级。再说为什么不能等：有人今天就把截获的加密数据存起来，等将来有了量子计算机再解，这叫“先存后解”。要保密十年以上的数据，现在就已经有风险。（按 →）所以不用等到那一天，锁已经在换了。一条路是软件升级，叫抗量子密码，基于新的数学难题，比如锁里这种“格”上的问题，直接用在今天的网络上。美国 NIST 在 2024 年发布了首批标准，浏览器和大型网站也已经在部署，现在换的是密钥交换，网站证书的签名还没换。另一条路是硬件：量子密钥分发，用极弱的激光脉冲传密钥，平均每个脉冲不到一个光子，接收端用的就是我们在第二站看到的单光子探测器。一个是软件，一个是硬件。注意，欧美主要的安全机构推荐的是抗量子密码，量子密钥分发目前更多是研究和小范围部署。
【出处】Gidney，arXiv:2505.15917（2025）；Pinnacle 架构，arXiv:2602.11457（2026，预印本）；NIST FIPS 203/204/205（2024，ML-KEM 基于模格问题）；NIST IR 8547（2026 年 10 月，最终版：2030 年后弃用、2035 年后禁用抗量子脆弱的公钥算法）；Chrome、Firefox、Safari 已默认启用混合抗量子密钥交换，证书签名仍是经典算法；NSA、英国 NCSC 不建议用 QKD 保护一般通信；QKD 光源是弱相干脉冲（Liu 等，PRL 130, 210801）；IBM Condor 1121 比特。`,
  enter(ctx, o) { tintTo(ctx, 4, o.instant); },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0;
    ctx.fx.show(s >= 2 ? 'lockNew' : 'lockOld', { dur: s >= 2 ? 2.2 : 2.4, swirl: s >= 2 ? .5 : .6, instant: o.instant, alpha: .95 });
    const bars = ctx.$$('.ph-gap-bar');
    gsap.killTweensOf(bars);
    if (s !== 1 || inst) { bars.forEach((b) => { b.style.width = b.dataset.w; }); return; }
    gsap.fromTo(bars, { width: '0%' }, { width: (i, el) => el.dataset.w, duration: 1.1, ease: 'power3.out', stagger: .5, delay: .4 });
  },
  leave(ctx) { gsap.killTweensOf(ctx.$$('.ph-gap-bar')); },
};
