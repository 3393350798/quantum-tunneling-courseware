// c01-mtj: 硬盘磁头：用穿墙的电流读数据 (design.md §4). The 3D rig 'junction' stands in for a magnetic tunnel junction:
// two magnetic layers around a thin insulating sheet, an arrow above each for its magnetisation, electrons crossing.
// Steps: 0 the junction, layers aligned, many electrons through; 1 the free layer flips, few get through; 2 MRAM.
import { BG } from './common.js';
import { tintTo } from './fridge.js';

const AT = { at: [1330, 650], scale: 1.0 };
const LEADS = ['硬盘磁头读盘片，靠的是一个磁隧道结：两层磁性金属，中间夹一层约 1 nm 的绝缘层，电子要隧穿过去。',
  '盘片上的磁场一变，右边的自由层跟着转向。两层方向相反时，电子更难穿过去，电流变小。电流大读 1，电流小读 0。',
  '同一类结也能直接存数据，这就是新型内存 MRAM：断电不丢，读写又快。'];

export const mtj = {
  id: 'c01-mtj', ch: 1, kind: 'explain', title: '硬盘磁头：用穿墙的电流读数据', min: 1.3, steps: 2, cls: 'ph-rigpage ph-mt',
  html: `<div class="title-zone"><div class="h2">硬盘磁头：用穿墙的电流读数据</div>
      <p class="lead ph-leads">${LEADS.map((t, i) => `<span${i ? ` data-step="${i}"` : ''}${i < 2 ? ` data-hide="${i + 1}"` : ''}>${t}</span>`).join('')}</p></div>
    <div class="ph-mtj-cards">
      <div class="ph-panel ph-mtj-read"><p class="small">穿过去的电流</p>
        <div class="ph-mtj-bar"><i></i></div>
        <p class="ph-big" data-o="bit">1</p><p class="small" data-o="say">两层同向：电流大</p></div>
      <div class="ph-panel" data-step="2"><b class="h3">MRAM</b><p class="small">磁头拿这个结当传感器，MRAM 拿它直接当存储单元：磁化方向就是数据。</p></div>
    </div>
    <div class="rig-hit ph-mtj-hit" data-interactive></div>
    <p class="ph-riglab" data-anchor="fixB">固定层</p>
    <p class="ph-riglab" data-anchor="freeB">自由层：跟着盘片转</p>
    <p class="ph-riglab mid" data-anchor="gapB">约 1 nm 的绝缘层：墙</p>`,
  notes: `【要点】硬盘磁头靠磁隧道结读数据：两层磁化方向相同，穿墙的电流大；相反，电流小。同一类结做成存储单元，就是 MRAM。
【过渡】推进：闪存是把电子关进墙里；这一页是让电子穿过墙，再读穿过多少。
【操作】进页时电子一直穿过中间的薄墙。按 →，右边那一层的箭头掉头，穿过去的电子少了，左边的电流条变短，读数从 1 变 0；再按 → 出现 MRAM。模型可以用鼠标拖动旋转。
【讲稿】闪存是把电子关进墙里。这一页换一个用法：让电子穿过墙，再去读穿过多少。硬盘的磁头就是这样读数据的。它里面是一个磁隧道结：两层磁性金属，中间夹一层大约 1 纳米的绝缘层，这就是墙。左边一层磁化方向固定，右边一层跟着盘片上那一位的磁场转。现在两层同向，电子容易穿过去，电流大，读出 1。（按 →）盘片上的磁场一变，右边这层掉头了。方向相反，电子就难穿过去了，电流变小，读出 0。电流一大一小，就读出了数据。今天的磁头用氧化镁做这层墙。（按 →）同一类结还能反过来用：不当传感器，直接拿它的磁化方向存数据，这就是新型内存 MRAM，断电不丢，读写又快，已经用在一些芯片和工业设备里。
【出处】隧道磁阻磁头：Computer History Museum《Magnetoresistive Heads》（2004 年 Seagate 首先商用，氧化钛势垒；2005 年初 TDK 用氧化铝；此后业界转向 Parkin、Yuasa 2004 年的氧化镁体系）；MRAM 与读头都用磁隧道结。模型是示意，借用了超导结的画法，层厚比例不是实物比例。`,
  enter(ctx, o) {
    tintTo(ctx, 1, o.instant);
    BG.show(ctx, { ...o, alpha: .25 });
    const r = ctx.fx.rig('junction');
    r.show({ ...AT, instant: o.instant });
    r.bind(ctx.el);
    r.reset(); r.explode(.35, { instant: true }); r.single(true); r.flow(true); r.mag(true); r.glassy(true);
    r.snap();
  },
  step(ctx, s, o) {
    const r = ctx.fx.rig('junction'), flip = s >= 1;
    r.mag(true, flip);
    if (o.instant || o.dir < 0) r.snap();
    ctx.$('[data-o="bit"]').textContent = flip ? '0' : '1';
    ctx.$('[data-o="say"]').textContent = flip ? '两层反向：电流小' : '两层同向：电流大';
    ctx.$('.ph-mtj-bar').classList.toggle('lo', flip);
  },
  leave(ctx) { ctx.fx.rig('junction').reset(); },
};
