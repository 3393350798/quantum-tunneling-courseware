// Example module: one page of each kind. Copy it per chapter, rename the ids, replace the content.
import gsap from 'gsap';
import { chapterCover, points, compare, codeDemo, quiz, exercise, breakPage, detail } from './common.js';
import { CHAPTERS, TOTAL_MIN } from '../chapters.js';

const cover = {
  id: 'c00-cover', ch: 0, kind: 'highlight', title: '封面', min: 1, steps: 1, hud: false, transition: 'depth',
  html: `<div class="cover-title"><p class="cover-org" data-step="1">单位名称<br>课程名称</p>
      <div class="display" data-step="1">课件标题</div>
      <p class="lead" data-step="1">一句话：这门课要回答的问题。</p></div>
    <p class="cover-hint cap">按 → 开始</p>`,
  notes: '【要点】开场两分钟内给出钩子：一个反常识的事实、一个具体的问题或一次演示。\n【操作】按 →，粒子聚成标志，标题出现。',
  enter(ctx, o) { ctx.fx.show('nebula', { instant: o.instant }); },
  step(ctx, s, o) {
    ctx.$('.cover-hint').style.display = s ? 'none' : '';
    ctx.fx.show(s ? (window.ASSETS.logo ? 'logoCover' : 'hub') : 'nebula', { dur: o.instant ? .9 : 3, swirl: 1, instant: o.instant });
  },
};

const map = {
  id: 'c00-map', ch: 0, kind: 'explain', title: '课程地图', min: 1, steps: 0,
  html: `<div class="title-zone"><div class="h2">${TOTAL_MIN} 分钟，${CHAPTERS.length} 段路</div>
      <p class="lead" style="max-width:none">每章回答主线问题的一部分。</p></div>
    <div class="map">${CHAPTERS.map((c) => `<div class="map-row"><b>${c.no}</b><strong>${c.name}</strong>
      <div><div class="bar" data-min="${c.min}"></div></div><em>${c.min} 分钟</em></div>`).join('')}</div>`,
  notes: '【要点】全课的地图：每段讲什么、多长时间。\n【过渡】先看整体，再一段一段走。',
  enter(ctx, o) {
    ctx.fx.show('nebula', { instant: o.instant });
    const bars = ctx.$$('.bar'), max = Math.max(...CHAPTERS.map((c) => c.min));
    bars.forEach((b) => { b.style.width = Math.max(6, (+b.dataset.min / max) * 660) + 'px'; });
    if (!o.instant) gsap.from(bars, { width: 0, duration: 1.1, ease: 'power3.out', stagger: .08, delay: .3 });
  },
};

const ch1 = chapterCover({ id: 'c01-cover', ch: 1, emblem: 'gear', lead: '这一章要解决的问题，一句话。',
  notes: '【过渡】用上一章的结论引出本章的问题。\n【要点】封面停半分钟：说清这一章要解决什么。' });

const pts = points({
  id: 'c01-points', ch: 1, title: '一页一个要点', min: 2,
  lead: '先给具体例子，再讲概念。每步揭示一条。',
  items: [['第一条', '用短句。一句一个意思。'], ['第二条', '正文不小于 36 px，后排才看得清。'], ['第三条', '能用画面说明的，就别用文字。']],
  notes: '【要点】这一页要讲清楚的事。\n【提问】一个问学生的问题。【答】参考答案。',
});

const cmp = compare({
  id: 'c01-compare', ch: 1, title: '左右对比', min: 2,
  left: { h: '原来的做法', tone: 'bad', items: ['问题一', '问题二'] },
  right: { h: '新的做法', tone: 'good', items: ['好处一', '好处二'] },
  notes: '【要点】先讲左栏的问题，再按一次下一步亮出右栏。\n【提问】你遇到过左边哪一种情况？',
});

const demo = codeDemo({
  id: 'c01-demo', ch: 1, title: '代码逐行打出来', min: 3, file: 'sum.py',
  code: 'total = 0\nfor i in range(1, 101):\n    total += i\nprint(total)',
  stops: [1, 3, 4], marks: [[0], [1, 2], [3]], out: ['', '', '5050'],
  say: ['先准备一个从 0 开始的计数器。', '<code>range(1, 101)</code> 从 1 数到 100，每次加到 total 上。', '打印结果：5050。'],
  notes: '【要点】代码按步骤打出来，右边的输出跟着变。代码要实际运行过，输出原样贴上。\n【出处】在 Python 3.11 上运行。',
  extra: detail('详细说明', '<p>按 E 或点这里展开。放补充内容、常见错误、出处。</p>'),
});

const q = quiz({
  id: 'c01-quiz', ch: 1, q: '<code>range(1, 5)</code> 会给出几个数？', code: 'for i in range(1, 5):\n    print(i)',
  opts: ['3 个', '4 个', '5 个', '报错'], right: 1, why: 'range 包含开头、不包含结尾：1、2、3、4。',
  notes: '【要点】先让学生举手投票，再点选项或按 → 揭晓。\n【过渡】答错的选项会抖一下，正确答案亮起。',
});

const ex = exercise({
  id: 'c01-ex', ch: 1, title: '动手试一试', sec: 180, file: 'sum3.py',
  task: '<ol><li>新建 <code>sum3.py</code></li><li>算 1～100 中 3 的倍数之和</li></ol>',
  hint: '<code>range(3, 101, 3)</code> 从 3 开始，每次加 3。',
  bonus: '改成 5 的倍数再算一次。',
  answer: 'total = 0\nfor i in range(3, 101, 3):\n    total += i\nprint(total)', output: '1683',
  notes: '【要点】练习后按 → 揭晓参考答案。\n【操作】倒计时进页自动开始，T 暂停。',
});

const brk = breakPage({ id: 'c01-break', ch: 1, next: '收束', notes: '【操作】课间 10 分钟，倒计时进页自动开始。\n【要点】提醒没装好环境的同学找助教。' });

const end = {
  id: 'c02-end', ch: 2, kind: 'highlight', title: '结尾', min: 3, steps: 0, transition: 'warp',
  html: `<div class="end"><div class="h1">主线问题的完整回答</div><p class="lead">下一步做什么。</p></div>`,
  notes: '【要点】回到开场的问题，给出完整回答。\n【操作】停在这一页，留出提问时间。',
  enter(ctx, o) { ctx.fx.show(window.ASSETS.logo ? 'logoEnd' : 'hub', { delay: o.instant ? 0 : .6, dur: 2.6, swirl: 1, instant: o.instant }); },
};

export default [cover, map, ch1, pts, cmp, demo, q, ex, brk, end];
