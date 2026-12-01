// 会"穿墙"的电路：从你的 U 盘到量子芯片（改版二：偏向应用，design.md）
export const CHAPTERS = [
  { no: '00', name: '开场', min: 2.5, goal: '抛出主线问题，知道全课路线', topics: ['封面', '人能穿墙吗', '问题与路线'] },
  { no: '01', name: '300 K：隧穿在身边', min: 6.1, goal: '说出闪存、磁头、显微镜、晶体管各用了隧穿的哪一点', topics: ['U 盘', '硬盘磁头', '扫描隧道显微镜', '晶体管漏电'] },
  { no: '02', name: '4 K：超导电路已经在用', min: 7.0, goal: '举出几种超导电路的应用，分清靠隧穿的和只靠零电阻的', topics: ['磁共振', '黑洞照片', '单光子探测器', '脑磁图和伏特', '小测'] },
  { no: '03', name: '0.1 K：整个电路穿墙了', min: 2.2, goal: '说出 2025 年诺奖发现了什么、为什么是量子芯片的起点', topics: ['诺奖'] },
  { no: '04', name: '0.01 K：量子芯片', min: 8.1, goal: '说出量子计算机能加速什么、不能加速什么，为什么现在就要换密码', topics: ['量子比特', '为什么要冷', '纠错', '谁在造', '能算什么', '密码'] },
  { no: '05', name: '收束', min: 1.3, goal: '回答主线问题', topics: ['三种身份', '出处与致谢'] },
  // Not timed: answers for the Q&A, reached by typing the page number.
  { no: '附录', name: '答疑备用', min: 0, goal: '', topics: ['墙与小球', '隧穿滑块', '公式和演示'] },
];

export const BREAKS = [];
export const BUFFER_MIN = 2.0;
export const TEACH_MIN = CHAPTERS.reduce((s, c) => s + c.min, 0);
export const TOTAL_MIN = TEACH_MIN + BREAKS.reduce((s, b) => s + b.min, 0) + BUFFER_MIN;
