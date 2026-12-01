// Screenshot every slide and step of a built deck and check the layout rules.
//   node qa.cjs [--file deck.html] [--out dir] [--from 1] [--to 999] [--anim] [--size 1920x1080]
// Writes <out>/shots/<page>_<id>_<step>.jpg and <out>/qa.json; prints one line per problem.
// Rules: text >= 24 px (code >= 28 px) at the 1920x1080 design size; nothing clipped, off the stage or under the HUD;
// text blocks do not overlap; zero console errors and warnings. Mark deliberate exceptions with data-qa-ok.
const os = require('os');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const B = process.env.DECK_B || path.resolve(__dirname, '..');
const { chromium } = require(path.join(B, 'node_modules', 'playwright-core'));

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const FILE = path.resolve(arg('--file', path.join(__dirname, '..', 'index.html')));
const OUT = path.resolve(arg('--out', path.join(os.tmpdir(), 'qa')));
const from = +arg('--from', 1) - 1, to = +arg('--to', 999) - 1, anim = process.argv.includes('--anim');
const [VW, VH] = arg('--size', '1920x1080').split('x').map(Number);
const SHOTS = path.join(OUT, 'shots');
fs.rmSync(SHOTS, { recursive: true, force: true });
fs.mkdirSync(SHOTS, { recursive: true });

function check() {
  const stage = document.getElementById('stage'), sr = stage.getBoundingClientRect(), k = sr.width / 1920;
  const slide = document.querySelector('.slide.active'), out = [];
  const hudOn = !document.getElementById('hud').classList.contains('hidden');
  // The part of el that can be seen: its box cut by every overflow-clipping ancestor (null = hidden, transparent,
  // clipped away, or a flipped-away card face).
  const seen = (el) => {
    const q = el.getBoundingClientRect();
    let r = { left: q.left, top: q.top, right: q.right, bottom: q.bottom };
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < .05) return null;
      const flip = n.classList && n.classList.contains('face') && n.closest('.flip');
      if (flip && flip.classList.contains('open') !== n.classList.contains('back')) return null;
      if (n !== el && /(hidden|clip|auto|scroll)/.test(cs.overflow + cs.overflowX + cs.overflowY)) {
        const a = n.getBoundingClientRect();
        r = { left: Math.max(r.left, a.left), top: Math.max(r.top, a.top), right: Math.min(r.right, a.right), bottom: Math.min(r.bottom, a.bottom) };
        if (r.right - r.left < 2 || r.bottom - r.top < 2) return null;
      }
    }
    return { left: r.left, top: r.top, width: r.right - r.left, height: r.bottom - r.top };
  };
  const vis = (el) => !!seen(el);
  const ok = (el) => !!el.closest('[data-qa-ok]');
  const name = (el) => (el.className && typeof el.className === 'string' ? el.tagName.toLowerCase() + '.' + el.className.trim().split(/\s+/).join('.') : el.tagName.toLowerCase());
  const st = (r) => ({ x: Math.round((r.left - sr.left) / k), y: Math.round((r.top - sr.top) / k), w: Math.round(r.width / k), h: Math.round(r.height / k) });
  const texts = [];
  for (const el of slide.querySelectorAll('*')) {
    const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
    if (!own) continue;
    const r = seen(el);
    if (!r || r.width < 1 || r.height < 1) continue;
    const full = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    let scale = 1;
    if (el instanceof SVGElement) { const m = el.getScreenCTM(); scale = m ? Math.hypot(m.a, m.b) / k : 1; }
    else if (el.offsetWidth) scale = full.width / k / el.offsetWidth;
    const px = parseFloat(cs.fontSize) * scale;
    const code = !!el.closest('.code,.term,pre,.mono,.tool');
    const txt = el.textContent.trim().slice(0, 40);
    const s = st(r);
    if (!ok(el) && px < (code ? 27.5 : 23.5)) out.push({ kind: 'small', el: name(el), px: +px.toFixed(1), txt });
    if (!ok(el) && (s.x < -2 || s.y < -2 || s.x + s.w > 1922 || s.y + s.h > 1082)) out.push({ kind: 'offstage', el: name(el), box: s, txt });
    else if (!ok(el) && hudOn && s.y + s.h > 992 && !el.closest('#hud')) out.push({ kind: 'hud', el: name(el), box: s, txt });
    let op = 1;
    for (let n2 = el; n2 && n2 !== document.body; n2 = n2.parentElement) op *= +getComputedStyle(n2).opacity;
    // A box with its own solid fill (tag, button, chip) that does not reach 12 px past the text: the screenshot
    // ring would sample the slide behind it, so hand the fill colour to contrast.py instead.
    let bg = null;
    for (let n2 = el; n2 && n2 !== slide; n2 = n2.parentElement) {
      const c = getComputedStyle(n2).backgroundColor, m = /rgba?\(([^)]+)\)/.exec(c), v = m ? m[1].split(',').map(Number) : [];
      if (v.length >= 3 && (v.length < 4 || v[3] >= .8)) {
        const a = n2.getBoundingClientRect(), pad = 12 * k;
        if (a.left > r.left - pad || a.top > r.top - pad || a.right < r.left + r.width + pad || a.bottom < r.top + r.height + pad) bg = c;
        break;
      }
    }
    texts.push({ el, s, txt, color: cs.color, px: +px.toFixed(1), op: +op.toFixed(2), bg });
  }
  for (const el of slide.querySelectorAll('*')) {
    if (ok(el) || el.closest('[data-clip-ok]') || el.closest('.detail:not(.open)') || !vis(el)) continue;
    const cs = getComputedStyle(el);
    if (!/(hidden|clip|auto|scroll)/.test(cs.overflow + cs.overflowX + cs.overflowY)) continue;
    if (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3)
      out.push({ kind: 'clipped', el: name(el), over: [el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight], txt: el.textContent.trim().slice(0, 40) });
  }
  // Inline runs in one paragraph share a line box (a wrapped <b> spans both lines), so only compare text from
  // different blocks. Each SVG text is positioned on its own, so it is its own block.
  const blk = (el) => { if (el instanceof SVGElement) return el; for (let n = el; n; n = n.parentElement) if (!/^inline/.test(getComputedStyle(n).display)) return n; return el; };
  let n = 0;
  for (let i = 0; i < texts.length && n < 8; i++) for (let j = i + 1; j < texts.length && n < 8; j++) {
    const a = texts[i], b = texts[j];
    if (a.el.contains(b.el) || b.el.contains(a.el) || ok(a.el) || ok(b.el)) continue;
    const ba = blk(a.el), bb = blk(b.el);
    if (ba === bb || ba.contains(b.el) || bb.contains(a.el)) continue;
    const w = Math.min(a.s.x + a.s.w, b.s.x + b.s.w) - Math.max(a.s.x, b.s.x), h = Math.min(a.s.y + a.s.h, b.s.y + b.s.h) - Math.max(a.s.y, b.s.y);
    if (w > 0 && h > 0 && w * h > .3 * Math.min(a.s.w * a.s.h, b.s.w * b.s.h)) { out.push({ kind: 'overlap', a: a.txt, b: b.txt }); n++; }
  }
  return { problems: out, boxes: texts.map((t) => ({ box: t.s, color: t.color, txt: t.txt, px: t.px, op: t.op, bg: t.bg })) };
}

(async () => {
  const launch = process.platform === 'win32' ? { channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] }
    : { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] };
  const b = await chromium.launch(launch);
  const p = await b.newPage({ viewport: { width: VW, height: VH } });
  const errs = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text().slice(0, 300)); });
  p.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  await p.goto(pathToFileURL(FILE).href + (anim ? '' : '?shot'));
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  const info = await p.evaluate(() => window.__deck.slides.map((s) => ({ id: s.id, steps: s.steps || 0, kind: s.kind, min: s.min, ch: s.ch, title: s.title, notes: (s.notes || '').trim().length, todo: /（制作中）/.test(s.html) })));
  const report = { file: FILE, slides: info.length, pages: [], errors: errs };
  const seen = new Set();
  for (let i = from; i <= Math.min(to, info.length - 1); i++) {
    for (let s = 0; s <= info[i].steps; s++) {
      await p.evaluate(([i, s]) => window.__deck.go(i, s), [i, s]);
      await p.waitForTimeout(anim ? 2500 : 950);
      const f = path.join(SHOTS, `${String(i + 1).padStart(3, '0')}_${info[i].id}_${s}.jpg`);
      await p.screenshot({ path: f, type: 'jpeg', quality: 80 });
      const r = await p.evaluate(check);
      const fresh = r.problems.filter((q) => { const key = i + JSON.stringify({ ...q, box: undefined, over: undefined }); if (seen.has(key)) return false; seen.add(key); return true; });
      fresh.forEach((q) => console.log(`p${i + 1}.${s} ${info[i].id} ${q.kind} ${q.el || ''} ${q.px ? q.px + 'px ' : ''}${q.box ? JSON.stringify(q.box) + ' ' : ''}${q.over ? 'over ' + q.over + ' ' : ''}${q.a ? q.a + ' <> ' + q.b : q.txt || ''}`));
      report.pages.push({ page: i + 1, id: info[i].id, step: s, shot: f, problems: fresh, boxes: r.boxes });
      if (s === info[i].steps && await p.evaluate(() => { const d = document.querySelector('.slide.active .detail'); if (d) d.classList.add('open'); return !!d; })) {
        await p.waitForTimeout(700);
        const fd = path.join(SHOTS, `${String(i + 1).padStart(3, '0')}_${info[i].id}_${s}d.jpg`);
        await p.screenshot({ path: fd, type: 'jpeg', quality: 80 });
        const rd = (await p.evaluate(check)).problems.filter((q) => q.kind !== 'overlap' && q.kind !== 'hud');
        rd.forEach((q) => console.log(`p${i + 1}.${s} ${info[i].id} detail-open ${q.kind} ${q.el || ''} ${q.px ? q.px + 'px ' : ''}${q.box ? JSON.stringify(q.box) + ' ' : ''}${q.txt || ''}`));
        report.pages.push({ page: i + 1, id: info[i].id, step: s + 'd', shot: fd, problems: rd });
        await p.evaluate(() => document.querySelector('.slide.active .detail').classList.remove('open'));
      }
    }
  }
  const mins = info.reduce((t, x) => t + (x.min || 0), 0);
  const missing = info.filter((x) => x.min === undefined || !x.title || !x.kind).map((x) => x.id);
  const noNotes = info.filter((x) => x.notes < 20).map((x) => x.id), todo = info.filter((x) => x.todo).map((x) => x.id);
  console.log(`slides ${info.length}, planned minutes ${mins.toFixed(1)}${missing.length ? ', missing min/title/kind: ' + missing.join(' ') : ''}`);
  if (noNotes.length) console.log('no speaker notes: ' + noNotes.join(' '));
  if (todo.length) console.log('placeholder pages still in the deck: ' + todo.join(' '));
  console.log(errs.length ? errs.join('\n') : 'no console errors');
  report.minutes = mins;
  fs.writeFileSync(path.join(OUT, 'qa.json'), JSON.stringify(report, null, 1));
  await b.close();
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
