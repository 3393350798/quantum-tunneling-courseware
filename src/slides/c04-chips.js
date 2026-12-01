// c04-chips: 谁在造量子计算机 (design.md §4). The 3D rig 'chip' on the left, lighting up as many qubits as the card in
// focus; four chips on the right, one per step, qubit counts rolling up.
import { BG } from './common.js';
import { tintTo } from './fridge.js';
import { countUp } from '../ui/widgets.js';

// [who, chip, qubits, year, note]. The rig lights min(qubits, 225): the model chip has 15 × 15 sites.
const CHIPS = [
  ['谷歌', 'Willow', 105, 2024, '超导体系里第一次做到阈值以下'],
  ['中国科大', '祖冲之三号', 105, 2025, '超导量子计算优越性实验'],
  ['中国电信、国盾量子', '天衍-504', 504, 2024, '接入“天衍”云平台，对外开放'],
  ['IBM', 'Condor', 1121, 2023, '比特数最多的超导芯片之一'],
];
const AT = { at: [560, 640], scale: .78 };

export const chips = {
  id: 'c04-chips', ch: 4, kind: 'explain', title: '谁在造量子计算机', min: 1.3, steps: 3, cls: 'ph-rigpage ph-chips',
  html: `<div class="title-zone"><div class="h2">谁在造量子计算机</div>
      <p class="lead">纠错开始起作用了，比特数也在涨。中美的大学和公司都在造，而且很多已经能在云上用。</p></div>
    <ol class="ph-chip-list">${CHIPS.map(([who, name, n, y, note], i) => `<li data-step="${i}">
        <div><p><b>${name}</b><span>${who} · ${y}</span></p><em>${note}</em></div><p class="ph-big"><span data-o="q${i}">${n}</span><small>比特</small></p></li>`).join('')}</ol>
    <div class="rig-hit ph-chips-hit" data-interactive></div>
    <p class="cap ph-chips-note">比特数不等于算力：错误率和连通性同样要紧。左边的模型芯片只有 225 个格点，亮起的格点数按右边的比特数画，超过 225 就全亮。</p>`,
  notes: `【要点】做超导量子芯片的不止一家：谷歌、IBM，国内有中国科大、中国电信和国盾量子；比特数从一百多到一千多，但比特数不等于算力。
【过渡】推进：纠错开始起作用了，那现在谁在造、做到多大了？
【操作】每按一次 → 多一块芯片，右边的比特数滚动，左边模型上亮起对应数量的比特（超过 225 全亮）。模型可以用鼠标拖动旋转。
【讲稿】纠错开始起作用了，那现在谁在造量子计算机？先看谷歌，上一页的数据就来自它的 Willow 芯片，105 个比特，2024 年底发布。（按 →）国内，中国科学技术大学的祖冲之三号，也是 105 个比特，2025 年发表了量子计算优越性的实验。（按 →）中国电信和国盾量子做的天衍-504，504 个比特，接在“天衍”云平台上，对外开放。（按 →）IBM 的 Condor，1121 个比特，是比特数最多的超导芯片之一。但是要注意：比特数不等于算力。错误率高、比特之间连得不好，比特再多也算不准，所以 IBM 后来主推的是比特更少、错误率更低的芯片。这几家用的都是同一种东西：约瑟夫森结做的超导比特，挂在制冷机最底下，0.01 K。
【出处】Google Quantum AI，Willow（2024-12），105 比特，Nature 638, 920（2025）；Gao 等，祖冲之三号，105 比特，Phys. Rev. Lett. 134, 090601（2025）；中国电信、国盾量子，天衍-504（2024-12）；IBM Quantum，Condor，1121 比特（2023-12）。`,
  enter(ctx, o) {
    tintTo(ctx, 4, o.instant);
    BG.show(ctx, { ...o, alpha: .25 });
    const r = ctx.fx.rig('chip');
    r.show({ ...AT, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0, n = CHIPS[s][2];
    ctx.fx.rig('chip').light(Math.min(n, 225), { instant: inst });
    ctx.$$('.ph-chip-list li').forEach((li, i) => li.classList.toggle('cur', i === s));
    countUp(ctx.$(`[data-o="q${s}"]`), n, { dur: 1.4, instant: inst, fmt: (v) => String(Math.round(v)) });
  },
};
