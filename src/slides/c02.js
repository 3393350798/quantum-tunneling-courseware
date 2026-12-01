// 02 4 K：超导电路已经在用 (design.md §4). 改版三：库珀对、约瑟夫森结两页原理删掉；先用磁共振讲超导零电阻，
// 再看超导结拍黑洞、数光子、测脑磁、定伏特，最后一道小测。
import { quiz } from './common.js';
import { stationCover, shapes as fridgeShapes } from './fridge.js';
import { shapes as sisShapes, sis } from './c02-sis.js';
import { snspd } from './c02-snspd.js';
import { mri } from './c02-mri.js';
import { shapes as squidShapes, squid } from './c02-squid.js';
export const shapes = { ...fridgeShapes, ...sisShapes, ...squidShapes };

const cover = stationCover({
  id: 'c02-cover', ch: 2, min: 0.4,
  lead: '冷到 4 K，金属变成超导体，一点电阻都没有。用超导做的线圈和结，已经在医院、天文台和量子通信里干活。',
  notes: `【过渡】转折：室温下，是一个个电子穿过薄墙。再冷一些，金属本身变了。
【要点】超导的原理课上讲过。这一站只看超导已经做成的东西：医院的磁共振、拍黑洞照片的接收机、数光子的探测器、脑磁图和电压基准，最后一个小测分清哪些靠隧穿。
【讲稿】第二站，我们下降到 4 K 的冷板。冷到这里，铌、铌钛这样的金属变成了超导体，电阻变成零。超导为什么会出现，课上讲过，今天不推。我们直接看用超导做出来的东西：先是大家都见过的医院磁共振，然后是拍黑洞照片的接收机、数光子的探测器、测脑磁的仪器，最后做一个小测，看谁靠隧穿、谁不靠。
【出处】铌的超导转变温度约 9.2 K，铌钛约 10 K，教材。`,
});

// Which of these four does NOT rely on tunnelling?
const test = quiz({
  id: 'c02-quiz', ch: 2, title: '小测：哪一个不靠隧穿', min: 1.0, right: 3,
  q: '下面四样东西，哪一个不靠隧穿？',
  opts: ['U 盘写入数据', '硬盘磁头读数据', '扫描隧道显微镜看原子', '核磁共振的超导磁体'],
  why: '核磁共振的磁体靠的是零电阻：电流在超导线圈里一直流，磁场很强。前三个，电子都要穿过一层薄墙。',
  notes: `【要点】检验：分清哪些应用靠隧穿，哪些只靠超导的零电阻。
【过渡】检验：用一道题收住前两站。
【提问】哪一个不靠隧穿？【答】D：超导磁体靠零电阻。
【操作】先请大家举手选 A、B、C、D，再点选项或按 → 揭晓。
【讲稿】前两站讲了好几样东西，做一道题收一下。下面四样，哪一个不靠隧穿？选 A 的举手……选 B……选 C……选 D……（揭晓）答案是 D。核磁共振的磁体，靠的是超导的零电阻：电流在线圈里一直流，磁场做得很强，里面没有电子穿墙。前三个，写入数据是电子穿过薄氧化层，磁头读数据靠电子穿过那层约 1 纳米的绝缘层，显微镜靠针尖和样品之间的隧穿电流。所以超导和隧穿是两件事：黑洞接收机、SQUID 和电压基准把它们合在了一起。下一站，合在一起的东西变得更怪：整个电路一起穿墙。
【出处】综合本站内容。`,
});

export default [cover, mri, sis, snspd, squid, test];
