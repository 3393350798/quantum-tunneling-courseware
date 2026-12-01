// c02-mri: 医院的核磁共振：超导磁体 (design.md §4). The 3D rig 'pairs' shows why the magnet must be superconducting:
// step 0 electrons scatter (resistance, heat); step 1 they pair up and flow in step (no resistance); step 2 the numbers.
import { BG } from './common.js';
import { tintTo } from './fridge.js';
import { countUp } from '../ui/widgets.js';

const AT = { at: [1330, 640], scale: .9 };
const LEADS = ['做核磁共振，要一个比地磁场强几万倍的磁场，而且一连几年不能停。普通铜线圈里，电子撞来撞去，这么大的电流会发热烧掉。',
  '冷到 4 K 左右，铌钛合金变成超导体：电子两两结成对，齐步走，一点电阻都没有。电流一旦接通，就在线圈里一直转下去。',
  '所以医院里大多数磁共振的磁体，就是一个泡在液氦里的超导线圈。'];

export const mri = {
  id: 'c02-mri', ch: 2, kind: 'highlight', title: '医院的核磁共振：超导磁体', min: 1.3, steps: 2, cls: 'ph-rigpage ph-mri',
  html: `<div class="title-zone"><div class="h2">医院的核磁共振：超导磁体</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span${i ? ` data-step="${i}"` : ''}${i < 2 ? ` data-hide="${i + 1}"` : ''}>${t}</span>`).join('')}</p></div>
    <div class="ph-mri-cards">
      <div class="ph-panel" data-hide="1"><p class="small">普通铜线：电子乱撞</p><p class="ph-big ph-hot">有电阻<small>发热</small></p></div>
      <div class="ph-panel" data-step="1" data-hide="2"><p class="small">超导线：电子结对齐步走</p><p class="ph-big">零电阻<small>不发热</small></p></div>
      <div class="ph-mri-nums" data-step="2">
        <div class="ph-panel"><p class="ph-big"><span data-o="t">3</span> T<small>常见 1.5 T、3 T</small></p><p class="small">地磁场约 50 μT，这里强了几万倍。</p></div>
        <div class="ph-panel"><p class="ph-big"><span data-o="l">1500</span> L<small>液氦</small></p><p class="small">传统机型要一千多升液氦泡着线圈；新一代机型只用几升，靠制冷机维持。</p></div>
      </div>
    </div>
    <div class="rig-hit ph-mri-hit" data-interactive></div>
    <p class="ph-riglab" data-anchor="top" data-hide="1">室温：电子各自乱撞</p>
    <p class="ph-riglab" data-anchor="top" data-step="1">4 K：两两配对，齐步走</p>`,
  notes: `【要点】超导最大的应用就在医院：磁共振的磁体是超导线圈，因为只有零电阻的线圈能常年通着大电流、产生强磁场而不发热。
【过渡】转折：第一站是一个个电子穿过薄墙。冷到 4 K，电子的行为整个变了，先看它在医院里干的活。
【操作】进页时右边是室温的金属：橙色电子乱撞。按 →，电子两两配对、齐步流动；再按 →，出现两个数字。模型可以用鼠标拖动旋转。
【讲稿】第二站最常见的应用，大家多半见过：医院的核磁共振。它需要一个很强的磁场，常见的是 1.5 特斯拉和 3 特斯拉，比地磁场强几万倍，而且要一连几年都开着。要是用普通铜线绕线圈，就像右边这样：电子在金属里各自乱撞，这就是电阻。这么大的电流一直通着，线圈会发热，电费也受不了。（按 →）冷到 4 K 左右，铌钛合金变成超导体：电子两两结成对，像一支齐步走的队伍穿过金属，一点电阻都没有。电流一旦接通，就在线圈里一直转下去，不用一直供电。（按 →）所以医院里大多数磁共振的磁体，就是一个泡在液氦里的超导线圈。传统机型要一千多升液氦；新一代机型只用几升，靠制冷机维持。这个应用靠的是超导的零电阻，还没用到隧穿，记住这一点，小测要考。
【出处】临床磁共振常用 1.5 T 和 3 T，磁体为 NbTi 超导线圈，工作在液氦温度（约 4.2 K）；传统机型液氦约 1000～1500 L，飞利浦 BlueSeal 只用 7 L；地磁场约 25～65 μT。模型是示意。`,
  enter(ctx, o) {
    tintTo(ctx, 2, o.instant);
    BG.show(ctx, { ...o, alpha: .25 });
    const r = ctx.fx.rig('pairs');
    r.show({ ...AT, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    const inst = o.instant || o.dir < 0;
    ctx.fx.rig('pairs').setCold(s >= 1, { instant: inst });
    if (s === 2) { countUp(ctx.$('[data-o="t"]'), 3, { dur: 1.2, instant: inst, fmt: (v) => v.toFixed(1).replace(/\.0$/, '') }); countUp(ctx.$('[data-o="l"]'), 1500, { dur: 1.6, instant: inst }); }
  },
};
