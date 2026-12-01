// c01-flash: U 盘和固态硬盘把电子关进墙里 (design.md §4). Left: the states of one cell, then a show of hands, then the
// answer. Right: the 3D rig 'flash' (four NAND cells cut open, electrons crossing the thin oxide).
// Steps: 0 write, 1 hold, 2 erase, 3 show of hands, 4 the answer (worn cells leak).
import { BG } from './common.js';
import { tintTo } from './fridge.js';

const STATES = [['写入', '控制栅加十几到二十伏，薄氧化层被压斜、变薄，电子隧穿进浮栅。'],
  ['保存', '电压一撤，电子出不来。有电子读出 0，没电子读出 1（或反过来）。'],
  ['擦除', '反向加电压，电子隧穿回衬底，浮栅清空。']];
const VOTES = ['一定还在', '新盘多半还在，写满寿命的旧盘可能丢', '早就丢光了'];
const MODE = ['write', 'hold', 'erase', 'hold', 'wear'];
const AT = { at: [1330, 650], scale: .86 };

export const flash = {
  id: 'c01-flash', ch: 1, kind: 'explain', title: 'U 盘和固态硬盘：把电子关进墙里', min: 2.0, steps: 4, cls: 'ph-rigpage ph-fl',
  html: `<div class="title-zone"><div class="h2">U 盘和固态硬盘：把电子关进墙里</div>
      <p class="lead ph-leads"><span data-hide="1">闪存里的一个比特，是一个关得住电子的小盒子。写入时，电子要隧穿过一层薄墙。</span>
        <span data-step="1" data-hide="2">电压一撤，电子被关在里面，这就是存下来的数据。</span>
        <span data-step="2" data-hide="3">擦除，是让电子反着穿回去。</span>
        <span data-step="3" data-hide="4">先举手：写好数据的固态硬盘，断电放上好几年，数据还在吗？</span>
        <span data-step="4">电子会慢慢漏走；薄氧化层每擦写一次，也多一点损伤（右图橙点）。</span></p></div>
    <ol class="ph-states ph-fl-col" data-hide="3">${STATES.map(([h, t], i) => `<li data-at="${i}"><b>${h}</b><span>${t}</span></li>`).join('')}</ol>
    <div class="ph-votes ph-fl-col ph-fl-votes" data-step="3" data-hide="4">${VOTES.map((t, i) => `<div class="ph-vote${i === 1 ? ' right' : ''}"><b>${'ABC'[i]}</b><span>${t}</span></div>`).join('')}</div>
    <div class="ph-fl-col ph-fl-facts" data-step="4">
      <div class="ph-panel"><p class="ph-big">10 万次 <small>SLC，每单元 1 位</small></p><p class="ph-big">约 1000 次 <small>QLC，每单元 4 位</small></p><p class="small">擦写寿命：一个单元存的位越多，寿命越短。今天的消费级固态硬盘多是 TLC 和 QLC，只有三千到一千次。</p></div>
      <div class="ph-panel"><p class="small">行业标准只担保：写到额定寿命的消费级固态硬盘，30 °C 下断电保存 1 年。放得更久、更热，就可能丢。</p></div>
    </div>
    <div class="rig-hit ph-fl-hit" data-interactive></div>
    <p class="ph-riglab" data-anchor="cg">控制栅</p>
    <p class="ph-riglab" data-anchor="fg">浮栅</p>
    <p class="ph-riglab to-l" data-anchor="tox">薄氧化层：墙</p>
    <p class="ph-riglab" data-anchor="sub">硅衬底</p>`,
  notes: `【要点】NAND 闪存（U 盘和固态硬盘用的那种）的写入和擦除都靠电子隧穿过一层很薄的氧化层；擦写损伤氧化层，所以有寿命，断电也会慢慢丢。
【过渡】转折：隧穿对墙厚极其敏感，那它在你的电脑里干什么活？先看每个人口袋里的 U 盘。
【提问】写好数据的固态硬盘断电放上好几年，数据还在吗？【答】B：新盘多半还在；写满寿命的旧盘，标准只担保 30 °C 下保存 1 年，超过就可能丢。
【操作】进页时控制栅亮起，电子从衬底一个个穿过金色的薄墙进到浮栅（第二个单元不写，表示存的是另一个值）。按 → 四次：保存、擦除、举手、揭晓。揭晓时墙里出现橙色损伤点，有两颗电子慢慢漏回衬底。第四步请大家举手选 A、B、C，计数的组员数手。右边的模型可以用鼠标拖动旋转。
【讲稿】先看每个人口袋里的 U 盘和固态硬盘。右边是四个闪存单元切开的样子。里面的一个比特，是一个关得住电子的小盒子：中间这层冰蓝色的叫浮栅，下面金色的薄层是很薄的氧化层，就是墙。写入的时候，控制栅加十几到二十伏的电压，把这层氧化层压斜、压薄，衬底里的电子就一个个隧穿进浮栅。（按 →）电压一撤，电子被关在里面，出不来，这就是存下来的数据。（按 →）擦除是反过来，反向加电压，让电子再隧穿回衬底。（按 →）问一个和你们有关的问题：写好数据的固态硬盘，断电放上好几年，数据还在吗？选 A 一定还在的举手……选 B 新盘多半还在、写满寿命的旧盘可能丢的……选 C 早就丢光的……（按 →）答案是 B。电子关在里面也会慢慢漏走，而且每擦写一次，那层氧化层就多一点损伤，就是这些橙色的点，所以闪存有擦写寿命：一个单元存一位的 SLC 约十万次，存四位的 QLC 只有一千次左右。你们笔记本里的固态硬盘，多半是存三位的 TLC 或者 QLC，寿命只有三千到一千次。行业标准只担保一件事：消费级固态硬盘写到额定寿命以后，在 30 摄氏度下断电，数据还能保存一年。放得更久、放的地方更热，就可能丢。所以重要的资料，别只放在一块断电的盘里。现在的 3D NAND 大多把浮栅换成了电荷俘获层，写入还是靠隧穿。
【出处】NAND 闪存的写入和擦除靠电子隧穿氧化层：Cai 等，arXiv:1711.11427；擦写寿命数字见 TechTarget "P/E cycle" 词条和 Cai 等（SLC 约 10 万次，QLC 约 1000 次）；断电保存要求见 JEDEC JESD218（经 Seagate TP618 转载：消费级 30 °C 保存 1 年，企业级 40 °C 保存 3 个月）；3D NAND 多数厂商用电荷俘获层，Solidigm 仍用浮栅（The Memory Guy）。模型是示意：单元个数、电子个数和层厚比例都不是实物比例。`,
  enter(ctx, o) {
    tintTo(ctx, 1, o.instant);
    BG.show(ctx, { ...o, alpha: .25 });
    const r = ctx.fx.rig('flash');
    r.show({ ...AT, instant: o.instant });
    r.bind(ctx.el);
  },
  step(ctx, s, o) {
    ctx.$$('.ph-states li').forEach((li) => li.classList.toggle('cur', +li.dataset.at === Math.min(s, 2)));
    ctx.$('.ph-fl-votes').classList.toggle('done', s >= 4);
    const r = ctx.fx.rig('flash');
    if (ctx.state.done) { ctx.busy.delete(ctx.state.done); ctx.state.done = null; }
    const inst = o.instant || o.dir < 0 || s === 3;
    const tl = r.set(MODE[s], { instant: inst });
    if (tl) {
      const done = { finish() { r.finish(); } };
      tl.eventCallback('onComplete', () => ctx.busy.delete(done));
      ctx.state.done = done; ctx.busy.add(done);
    }
  },
  leave(ctx) { if (ctx.state.done) ctx.busy.delete(ctx.state.done); },
};
