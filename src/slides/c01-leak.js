// c01-leak: 芯片越做越小，隧穿成了麻烦 (design.md §4, §6). Left: a transistor with electrons running source → drain;
// once the layer is thin, some of them leak up into the gate. Right, steps 0–1: a zoom on the insulating layer, row by row
// of atoms, 9 rows then 5; electrons bounce back from the thick wall and go through the thin one. Steps 2–3: the leakage
// trend draws itself in; step 3 the high-k fix.
import gsap from 'gsap';
import { BG } from './common.js';
import { tintTo } from './fridge.js';
import { ar, decades, drawIn } from './figs.js';

const GLOW = (id) => `<defs><filter id="${id}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5" result="b"/>
  <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;

// Gate over an insulating layer over the silicon. Three versions of gate and layer: thick SiO2, thin SiO2, high-k.
const LEAKX = [270, 390, 510];
const TR = `<svg class="ph-fg ph-leak-tr" viewBox="0 0 780 560">${GLOW('lkG1')}
  <g data-in="0">
    <rect class="gate" x="190" y="56" width="400" height="94" /><text class="in" x="390" y="112">栅极</text>
    <rect class="ins" x="190" y="150" width="400" height="50" /><text class="q" x="610" y="182">绝缘层够厚</text>
  </g>
  <g data-in="1 2">
    <rect class="gate" x="190" y="56" width="400" height="134" /><text class="in" x="390" y="132">栅极</text>
    <rect class="ins lk-thin" x="190" y="190" width="400" height="10" /><text class="q" x="610" y="96">二氧化硅层</text><text class="q" x="610" y="132">约 1.2 nm</text><text class="q" x="610" y="168">五个原子厚</text>
    ${LEAKX.map((x) => `<path class="tun em" d="M${x} 222 L${x} 150" />`).join('')}
  </g>
  <g data-in="3">
    <rect class="gate" x="190" y="56" width="400" height="104" /><text class="in" x="390" y="117">栅极</text>
    <rect class="hik" x="190" y="160" width="400" height="40" /><text class="q" x="610" y="150">高 k 层</text><text class="q" x="610" y="186">更厚</text>
  </g>
  <rect class="sub" x="60" y="200" width="660" height="250" /><text class="in" x="390" y="400">硅衬底：电流从源极流向漏极</text>
  <rect class="sc" x="80" y="200" width="140" height="84" /><text class="in" x="150" y="252">源极</text>
  <rect class="sc" x="560" y="200" width="140" height="84" /><text class="in" x="630" y="252">漏极</text>
  <g filter="url(#lkG1)">${[0, 1, 2, 3, 4, 5].map(() => '<circle class="e lk-run" cx="230" cy="228" r="7" />').join('')}
    <g data-in="1 2">${LEAKX.map((x) => `<circle class="e em lk-up" cx="${x}" cy="226" r="8" />`).join('')}</g>
    <g data-in="3"><circle class="e em lk-up3" cx="390" cy="226" r="7" /></g></g>
  <text class="g in" x="390" y="26" data-in="0">绝缘层够厚：电子穿不过，栅极不漏电</text>
  <text class="em in" x="390" y="26" data-in="1 2">电子直接穿过绝缘层：漏电</text>
  <text class="q in" x="390" y="26" data-in="3">换成更厚的高 k 材料：漏电降到十分之一以下</text>
</svg>`;
// The zoom: atoms of the layer as rows of circles between the gate (top) and the silicon (bottom). Thick: 9 rows; thin: 5.
const ZX = Array.from({ length: 13 }, (_, i) => 70 + i * 40), ZT = 130, ZR = 28, ZBOT = 470;
const ZE = [130, 230, 330, 430, 530];   // x of the electrons in the zoom
const zb = (n) => ZT + n * ZR;   // bottom of the layer with n rows
const atoms = (n) => {
  let a = '';
  for (let r = 0; r < n; r++) ZX.forEach((x) => { a += `<circle class="za" cx="${x + (r % 2) * 20}" cy="${ZT + 14 + r * ZR}" r="10" />`; });
  for (let y = zb(n) + 18; y < ZBOT - 4; y += 34) ZX.forEach((x, i) => { if ((i + Math.round(y / 34)) % 2) a += `<circle class="zs" cx="${x + 10}" cy="${y}" r="7" />`; });
  return a;
};
const brace = (n, t1, t2) => { const y0 = ZT, y1 = zb(n), x = 600;
  return `<path class="zbr" d="M${x} ${y0}h14V${y1}h-14" /><text class="q" x="${x + 32}" y="${(y0 + y1) / 2 - 6}">${t1}</text><text class="m" x="${x + 32}" y="${(y0 + y1) / 2 + 30}">${t2}</text>`; };
const ZOOM = `<svg class="ph-fg ph-leak-zoom" viewBox="0 0 780 540" data-hide="2">${GLOW('lkG2')}
  <rect class="zbox" x="20" y="8" width="740" height="500" rx="16" />
  <text class="m" x="50" y="50">放大：栅极和硅之间这层墙（示意）</text>
  <rect class="zgate" x="50" y="72" width="530" height="${ZT - 72}" rx="4" /><text class="g" x="66" y="112">栅极</text>
  <g data-in="0">${atoms(9)}${brace(9, '9 层原子', '电子撞回来')}
    <g filter="url(#lkG2)">${ZE.map((x) => `<circle class="e lk-z0" cx="${x}" cy="${ZBOT}" r="9" />`).join('')}</g></g>
  <g data-in="1">${atoms(5)}${brace(5, '5 层原子', '约 1.2 nm')}
    <g filter="url(#lkG2)">${ZE.map((x) => `<circle class="e em lk-z1" cx="${x}" cy="${ZBOT}" r="9" />`).join('')}</g></g>
  <text class="m" x="66" y="${ZBOT + 24}">硅</text>
</svg>`;

// The trend: log leakage against layer thickness, thinner to the right. A straight line on a log axis is a factor of
// ten for every 0.2 nm (design.md §6: κ ≈ 5.8 nm⁻¹, T ∝ exp(−2κa)). Plot box 90..740 × 40..440, thickness 3.0 → 1.0 nm.
const X0 = 90, X1 = 740, Y0 = 440, Y1 = 40, xAt = (a) => X0 + (3 - a) / 2 * (X1 - X0), yAt = (d) => Y0 - d / 10 * (Y0 - Y1);
const P90 = [xAt(1.2), yAt(9)], PHK = [xAt(1.2), yAt(8)];
const CH = `<svg class="ph-fg ph-leak-ch" viewBox="0 0 780 560">${GLOW('lkG3')}
  <defs><linearGradient id="lkA" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#ff8a5c" stop-opacity="0" /><stop offset="1" stop-color="#ff8a5c" stop-opacity=".28" /></linearGradient></defs>
  ${decades(X0, X1, Y1, Y0, 10)}
  <line class="ax" x1="${X0}" y1="${Y1}" x2="${X0}" y2="${Y0}" /><line class="ax" x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}" />
  <text class="m" x="${X0}" y="${Y0 + 40}" text-anchor="middle">3 nm</text><text class="m" x="${xAt(2)}" y="${Y0 + 40}" text-anchor="middle">2 nm</text><text class="m" x="${xAt(1)}" y="${Y0 + 40}" text-anchor="middle">1 nm</text>
  <text x="${(X0 + X1) / 2}" y="${Y0 + 84}" text-anchor="middle">绝缘层厚度（越往右越薄）</text>
  <text transform="translate(40 ${(Y0 + Y1) / 2}) rotate(-90)" text-anchor="middle">栅极漏电（每格 10 倍）</text>
  <path class="lk-area" d="M${X0} ${yAt(0)} L${xAt(1)} ${yAt(10)} L${xAt(1)} ${Y0} Z" fill="url(#lkA)" />
  <path class="ce lk-line" d="M${X0} ${yAt(0)} L${xAt(1)} ${yAt(10)}" filter="url(#lkG3)" />
  <g class="lk-tri"><path class="pl" d="M${xAt(2)} ${yAt(5)} H${xAt(1.8)} V${yAt(6)}" />
    <text class="q" x="${(xAt(2) + xAt(1.8)) / 2}" y="${yAt(5) + 36}" text-anchor="middle">薄 0.2 nm</text>
    <text class="q" x="${xAt(1.8) + 16}" y="${(yAt(5) + yAt(6)) / 2 + 9}">×10</text></g>
  <g class="lk-p90"><circle class="lk-ring" cx="${P90[0]}" cy="${P90[1]}" r="11" fill="none" stroke="var(--ember)" stroke-width="3" />
    <circle class="dot em" cx="${P90[0]}" cy="${P90[1]}" r="11" filter="url(#lkG3)" />
    <text class="em" x="${P90[0] - 24}" y="${P90[1] - 30}" text-anchor="end">90 nm 工艺：1.2 nm</text></g>
  <g data-in="3">${ar(P90[0], P90[1] + 18, PHK[0], PHK[1] - 16, 'i', 5)}<circle cx="${PHK[0]}" cy="${PHK[1]}" r="11" fill="none" stroke="var(--ice)" stroke-width="4" />
    <text class="q" x="${PHK[0] - 24}" y="${PHK[1] + 44}" text-anchor="end">换高 k：降到 1/10 以下</text></g>
</svg>`;

const LEADS = ['晶体管是个开关：栅极加电压，通道才导通。栅极和通道之间，隔着一层绝缘层。',
  '芯片越做越小，这层墙越来越薄。2002 年公布的 90 nm 工艺只剩约 1.2 nm，五个原子厚，电子开始直接穿过去。',
  '这条线是按方形势垒估算的趋势：绝缘层每薄 0.2 nm，漏电约涨十倍。实际上，从 2001 年那一代到两年后的 90 nm，栅极漏电涨了约一百倍。',
  '2007 年，英特尔 45 nm 工艺换成更厚的铪基高 k 材料，栅极漏电降到十分之一以下。同一个隧穿，在闪存里是工具，在晶体管里是麻烦。'];

// Looping electron motion. In shot mode each loop is parked part-way so a still shows electrons along their paths.
function loops(ctx, s) {
  (ctx.state.loops || []).forEach((t) => t.kill());
  const L = [], q = (sel) => ctx.$$(sel), park = (t, k) => { if (ctx.deck.shot) t.progress(k).pause(); L.push(t); };
  const up = { keyframes: { opacity: [0, 1, 1, 0] } };
  q('.lk-run').forEach((e, i) => park(gsap.fromTo(e, { attr: { cx: 230 }, opacity: 0 }, { attr: { cx: 550 }, keyframes: { opacity: [0, 1, 1, 1, 0] },
    duration: 2.4, ease: 'none', repeat: -1, delay: -i * .4 }), (i + .5) / 6));
  if (s === 1 || s === 2) q('.lk-up').forEach((e, i) => park(gsap.fromTo(e, { attr: { cy: 226 }, opacity: 0 }, { attr: { cy: 96 }, ...up,
    duration: 1.5, ease: 'power1.in', repeat: -1, repeatDelay: .5 + i * .3, delay: i * .55 }), .2 + i * .25));
  if (s === 3) q('.lk-up3').forEach((e) => park(gsap.fromTo(e, { attr: { cy: 226 }, opacity: 0 }, { attr: { cy: 120 }, ...up,
    duration: 1.8, ease: 'power1.in', repeat: -1, repeatDelay: 4 }), .4));
  if (s === 0) q('.lk-z0').forEach((e, i) => park(gsap.fromTo(e, { attr: { cy: 470 } }, { attr: { cy: zb(9) + 12 }, duration: .9, ease: 'power2.out',
    yoyo: true, repeat: -1, repeatDelay: .2, delay: i * .33 }), .3 + (i % 3) * .3));
  if (s === 1) q('.lk-z1').forEach((e, i) => park(gsap.fromTo(e, { attr: { cy: 470 }, opacity: 1 }, { attr: { cy: 96 }, keyframes: { opacity: [1, 1, 1, 1, 0] },
    duration: 1.6, ease: 'none', repeat: -1, repeatDelay: .3, delay: i * .38 }), .15 + i * .17));
  ctx.state.loops = L;
}

export const leak = {
  id: 'c01-leak', ch: 1, kind: 'explain', title: '芯片越做越小，隧穿成了麻烦', min: 1.4, steps: 3, cls: 'ph-lk',
  html: `<div class="title-zone"><div class="h2">芯片越做越小，隧穿成了麻烦</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span${i ? ` data-step="${i}"` : ''}${i < 3 ? ` data-hide="${i + 1}"` : ''}>${t}</span>`).join('')}</p></div>
    ${TR}${ZOOM}
    <div data-step="2">${CH}</div>
    <p class="cap ph-leak-cap" data-step="2">示意：只画趋势，纵轴是对数。估算用的是 κ ≈ 5.8 nm⁻¹ 的方形势垒，不是实测数据。</p>`,
  notes: `【要点】隧穿不总是好事：绝缘层薄到几个原子厚时，晶体管的栅极开始漏电，业界用换材料才压下去。
【过渡】转折：前面都是隧穿帮上忙；可芯片越做越小，同一个隧穿反过来捣乱。
【操作】进页时左边晶体管里电子从源极流到漏极，右边放大图里电子撞上九层原子的墙弹回去。按 → 三次：墙变成五层，电子直接穿过去，晶体管里有电子往上漏；右边换成漏电趋势线，自己画出来，90 nm 的点在闪；最后换成高 k 材料，漏的电子变少。右边的线只讲趋势，不当实测数据。
【讲稿】前面几页，隧穿都是在帮忙。可是同一个隧穿，到了处理器里，成了麻烦。晶体管是一个开关：栅极加电压，下面的通道才导通。栅极和通道之间，隔着一层绝缘层，起的作用就是一面墙：电子不许穿过去。（按 →）可芯片要越做越小，这层墙也越来越薄。2002 年公布的 90 纳米工艺，二氧化硅这层只剩约 1.2 纳米，五个原子那么厚，电子开始直接穿过去，栅极就漏电了。（按 →）这条线是按我们第一站的方形势垒估算的趋势：绝缘层每薄 0.2 纳米，漏电大约涨十倍。又是指数。实际更陡：从 2001 年那一代到两年后的 90 纳米，栅极漏电涨了大约一百倍。漏电就是白白发热、白白耗电，是那几年处理器功耗失控的一部分，也是后来换材料的直接原因。（按 →）办法是换材料。2007 年，英特尔的 45 纳米工艺换成更厚的铪基高 k 材料，栅极漏电降到十分之一以下。所以同一个隧穿：在闪存里，它是工具；在晶体管里，它是麻烦。
【出处】英特尔 2002-08-13 新闻稿（90 nm 工艺，栅氧 1.2 nm，五个原子层）；Bohr 等，IEEE Spectrum 2007-10“The High-k Solution”（2001 年那一代到两年后约涨一百倍）；英特尔 2007 年 45 nm 高 k 金属栅新闻稿（栅极漏电降到十分之一以下）。趋势线按方形势垒估算：二氧化硅势垒约 3.1 eV，电子有效质量约 0.4 倍电子质量，κ ≈ 5.8 nm⁻¹，每薄 0.2 nm 约涨 10 倍。`,
  enter(ctx, o) { tintTo(ctx, 1, o.instant); BG.show(ctx, { ...o, alpha: .3 }); },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0;
    ctx.$$('.ph-leak-tr [data-in], .ph-leak-ch [data-in], .ph-leak-zoom [data-in]').forEach((g) => { g.style.opacity = g.dataset.in.split(' ').includes(String(s)) ? 1 : 0; });
    loops(ctx, s);
    const ring = ctx.$('.lk-ring');
    gsap.killTweensOf(ring);
    if (s >= 2 && !ctx.deck.shot) gsap.fromTo(ring, { attr: { r: 11 }, opacity: .9 }, { attr: { r: 46 }, opacity: 0, duration: 1.6, ease: 'power2.out', repeat: -1, delay: inst ? 0 : 2 });
    if (s === 2) {
      const [area, tri, p90] = ctx.$$('.lk-area, .lk-tri, .lk-p90');
      drawIn(ctx, [ctx.$('.lk-line')], { dur: 1.6, delay: .5, instant: inst, more: (tl) => {
        tl.fromTo(area, { opacity: 0 }, { opacity: 1, duration: .8 }, 1.2)
          .fromTo(tri, { opacity: 0 }, { opacity: 1, duration: .5 }, 1.4)
          .fromTo(p90, { opacity: 0, scale: .4, transformOrigin: `${P90[0]}px ${P90[1]}px` }, { opacity: 1, scale: 1, duration: .5, ease: 'back.out(2)' }, 1.9);
      } });
    }
  },
  leave(ctx) { (ctx.state.loops || []).forEach((t) => t.kill()); gsap.killTweensOf(ctx.$('.lk-ring')); },
};
