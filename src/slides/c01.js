// 01 300 K：隧穿在身边 (design.md §4). 改版三：原理页移到附录，这一站只讲应用：闪存、磁头、显微镜、晶体管漏电。
import { stationCover, shapes } from './fridge.js';
export { shapes };
import { flash } from './c01-flash.js';
import { mtj } from './c01-mtj.js';
import { stm } from './c01-stm.js';
import { leak } from './c01-leak.js';

const cover = stationCover({
  id: 'c01-cover', ch: 1, min: 0.4,
  lead: '课上讲过：电子能隧穿过薄墙，而且对墙厚极其敏感，墙薄零点几纳米，电流就涨十倍。这一站看它在你的电脑里干什么活。',
  notes: `【过渡】推进：路线定了，从顶板出发。
【要点】隧穿的原理课上讲过，这里只借用一个结论：对墙厚极其敏感。这一站看它在室温下的四类用处：闪存、磁头、显微镜、晶体管漏电。
【讲稿】我们从制冷机的顶上出发。第一站，300 K，就是这间教室的温度。隧穿的原理课上已经讲过，今天只用它的一个结论：电子穿过薄墙的概率，对墙厚极其敏感，墙薄零点几纳米，穿过去的电流就涨十倍。这一个“敏感”，在你们的 U 盘、硬盘、处理器里各干了一份活，我们一样一样看。被问到公式，附录里有演示。`,
});

export default [cover, flash, mtj, stm, leak];
