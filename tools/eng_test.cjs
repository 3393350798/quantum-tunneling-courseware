// Engine smoke test.  node eng_test.cjs <deck.html> [outdir] [--bench]
// Presenter window, overview, page jump, screens, mouse mode, F5, lit-room mode, check panel, safe mode,
// WebGL context loss, touch buttons, and (for a --content build) editable text and the broken-JSON banner.
// Also: no network requests, and a lone copy of the file (network blocked) in Chrome and Edge.
const os = require('os'), path = require('path'), fs = require('fs');
const { pathToFileURL } = require('url');
const B = process.env.DECK_B || path.resolve(__dirname, '..');
const { chromium } = require(path.join(B, 'node_modules', 'playwright-core'));
const FILE = path.resolve(process.argv[2]);
const OUT = path.resolve(process.argv[3] && !process.argv[3].startsWith('--') ? process.argv[3] : path.join(os.tmpdir(), 'eng'));
fs.mkdirSync(OUT, { recursive: true });
let fails = 0;
const ok = (c, m) => { if (!c) fails++; console.log((c ? 'PASS ' : 'FAIL ') + m); };
const url = (f, q = '') => pathToFileURL(f).href + q;

async function open(b, f, q, opts = {}) {
  const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 }, ...opts });
  const p = await ctx.newPage();
  p.errs = [];
  p.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') p.errs.push(m.type() + ': ' + m.text().slice(0, 200)); });
  p.on('pageerror', (e) => p.errs.push('pageerror: ' + e.message));
  await p.goto(url(f, q));
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  return p;
}
const state = (p) => p.evaluate(() => [window.__deck.cur, window.__deck.step]);

(async () => {
  const b = await chromium.launch({ channel: 'chrome', args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await open(b, FILE, '');
  await p.waitForTimeout(1500);
  ok(!(await p.$('#loading')), 'loading screen removed after boot');
  const n = await p.evaluate(() => window.__deck.slides.length);

  // Presenter window
  const [pop] = await Promise.all([p.waitForEvent('popup', { timeout: 5000 }).catch(() => null), p.keyboard.press('KeyS')]);
  ok(!!pop, 'S opens the presenter window');
  if (pop) {
    await pop.waitForTimeout(500);
    ok((await pop.textContent('#ctitle')).length > 0, 'presenter shows the current title: ' + (await pop.textContent('#ctitle')));
    await pop.keyboard.press('ArrowRight');
    await pop.waitForTimeout(700);
    ok(JSON.stringify(await state(p)) !== '[0,0]', 'arrow key in the presenter window pages the deck: ' + (await state(p)));
    await pop.click('button[data-a="next"]');
    await pop.waitForTimeout(700);
    ok((await pop.textContent('#pace')).length > 0, 'pace line: ' + (await pop.textContent('#pace')));
    await pop.screenshot({ path: path.join(OUT, 'presenter.jpg'), type: 'jpeg', quality: 80 });
  }
  await p.bringToFront();

  // Overview and jump
  await p.keyboard.press('KeyO');
  await p.waitForTimeout(500);
  ok(await p.evaluate(() => document.querySelector('.ov').classList.contains('open')), 'O opens the overview');
  ok((await p.$$('.ov-card')).length === n, `overview has one card per slide (${(await p.$$('.ov-card')).length}/${n})`);
  await p.screenshot({ path: path.join(OUT, 'overview.jpg'), type: 'jpeg', quality: 80 });
  await p.click(`.ov-card[data-i="${Math.min(5, n - 1)}"]`);
  await p.waitForTimeout(900);
  ok((await state(p))[0] === Math.min(5, n - 1) && !(await p.evaluate(() => document.querySelector('.ov').classList.contains('open'))), 'clicking a card jumps there and closes the overview');
  await p.keyboard.press('Digit3'); await p.keyboard.press('Enter');
  await p.waitForTimeout(900);
  ok((await state(p))[0] === 2, 'typing 3 then Enter jumps to page 3');

  // Screens, help, mouse mode, F5
  await p.keyboard.press('KeyW');
  ok(await p.evaluate(() => document.getElementById('black').className === 'open white'), 'W shows a white screen');
  await p.keyboard.press('KeyW');
  await p.keyboard.press('KeyB');
  ok(await p.evaluate(() => document.getElementById('black').className === 'open black'), 'B shows a black screen');
  await p.keyboard.press('ArrowRight');
  ok(await p.evaluate(() => document.getElementById('black').className === ''), 'any page key clears the black screen without paging');
  await p.keyboard.press('KeyH');
  ok(await p.evaluate(() => document.getElementById('help').classList.contains('open')), 'H opens help');
  await p.keyboard.press('Escape');
  ok(!(await p.evaluate(() => document.getElementById('help').classList.contains('open'))), 'Esc closes help');
  await p.evaluate(() => { window.__mark = 1; });
  await p.keyboard.press('F5');
  await p.waitForTimeout(800);
  ok(await p.evaluate(() => window.__mark === 1), 'F5 does not reload the page');
  if (await p.evaluate(() => !!document.fullscreenElement)) await p.evaluate(() => document.exitFullscreen());
  const s0 = await state(p);
  await p.keyboard.press('KeyC');
  await p.mouse.click(960, 600);
  await p.waitForTimeout(700);
  ok(JSON.stringify(await state(p)) !== JSON.stringify(s0), 'mouse mode: a click pages forward');
  await p.mouse.click(960, 600, { button: 'right' });
  await p.waitForTimeout(700);
  ok(JSON.stringify(await state(p)) === JSON.stringify(s0), 'mouse mode: a right click pages back');
  await p.keyboard.press('KeyC');

  // Lit-room mode and the check panel
  await p.keyboard.press('KeyL');
  ok(await p.evaluate(() => document.body.classList.contains('bright')), 'L turns on lit-room mode');
  await p.waitForTimeout(600);
  await p.screenshot({ path: path.join(OUT, 'bright.jpg'), type: 'jpeg', quality: 80 });
  await p.keyboard.press('KeyL');
  await p.keyboard.press('KeyD');
  await p.waitForTimeout(600);
  ok(await p.evaluate(() => document.getElementById('dbg').classList.contains('open')), 'D opens the check panel: ' + (await p.textContent('#dbg')).replace(/\s+/g, ' ').slice(0, 160));
  if (process.argv.includes('--bench')) {
    await p.click('#dbg button[data-a="bench"]');
    await p.waitForFunction(() => /推荐画质/.test(document.getElementById('dbg').textContent), null, { timeout: 240000 });
    console.log('INFO ' + (await p.textContent('#dbg .res')));
  }
  await p.keyboard.press('KeyD');
  for (const q of ['mid', 'low', 'high']) { await p.keyboard.press('KeyQ'); ok(await p.evaluate(() => window.__deck.ctx().fx.world.quality) === q, 'Q cycles quality to ' + q); }

  // WebGL context loss -> safe mode, deck still pages
  await p.evaluate(() => { const g = document.getElementById('gl').getContext('webgl2'); g.getExtension('WEBGL_lose_context').loseContext(); });
  await p.waitForTimeout(800);
  ok(await p.evaluate(() => document.body.classList.contains('safe')), 'losing the WebGL context switches to safe mode');
  const s1 = await state(p);
  await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(800);
  ok(JSON.stringify(await state(p)) !== JSON.stringify(s1), 'deck still pages after the context loss');
  const mainErrs = p.errs.filter((e) => !/CONTEXT_LOST|context lost|WebGL: /i.test(e));
  ok(mainErrs.length === 0, 'no console errors in the main run' + (mainErrs.length ? ': ' + mainErrs.slice(0, 5).join(' | ') : ''));

  // Safe mode from the start: every page and step renders without errors
  const ps = await open(b, FILE, '?shot&safe');
  const steps = await ps.evaluate(() => window.__deck.slides.map((s) => s.steps || 0));
  for (let i = 0; i < steps.length; i++) for (let s = 0; s <= steps[i]; s++) await ps.evaluate(([i, s]) => window.__deck.go(i, s), [i, s]);
  ok(await ps.evaluate(() => document.body.classList.contains('safe')), 'safe mode via ?safe');
  ok(ps.errs.length === 0, 'safe mode: every page and step without errors' + (ps.errs.length ? ': ' + ps.errs.slice(0, 5).join(' | ') : ''));
  await ps.evaluate(() => window.__deck.go(0, 1));
  await ps.waitForTimeout(400);
  await ps.screenshot({ path: path.join(OUT, 'safe.jpg'), type: 'jpeg', quality: 80 });

  // Touch screens
  const pt = await open(b, FILE, '?shot', { hasTouch: true });
  ok(!!(await pt.$('.tn-next')), 'touch screens get corner buttons');
  if (await pt.$('.tn-next')) { await pt.tap('.tn-next'); await pt.waitForTimeout(500); ok(JSON.stringify(await state(pt)) !== '[0,0]', 'tapping the corner button pages forward'); }

  // Projector sizes and Windows display scaling: the 16:9 stage is scaled to fit and letterboxed, never cropped.
  for (const [w, h, dpr] of [[1366, 768, 1], [1280, 800, 1], [1024, 768, 1], [1536, 864, 1.25], [1280, 720, 1.5]]) {
    const pr = await open(b, FILE, '?shot', { viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    const r = await pr.evaluate(() => { const s = document.getElementById('stage').getBoundingClientRect(); return { l: s.left, t: s.top, w: s.width, h: s.height, pr: window.__deck.ctx().fx.world.pixelRatio }; });
    const fits = r.l >= -1 && r.t >= -1 && r.l + r.w <= w + 1 && r.t + r.h <= h + 1 && Math.abs(r.w / r.h - 16 / 9) < .01 && (Math.abs(r.w - w) < 2 || Math.abs(r.h - h) < 2);
    ok(fits && r.pr <= 1.5, `${w}x${h} at ${dpr * 100}% scaling: stage ${r.w.toFixed(0)}x${r.h.toFixed(0)} at (${r.l.toFixed(0)}, ${r.t.toFixed(0)}), render pixel ratio ${r.pr}`);
    await pr.context().close();
  }

  // Offline: walking every page and step makes no network request (the videos load only when clicked).
  {
    const ctx = await b.newContext({ viewport: { width: 1920, height: 1080 } });
    const pn = await ctx.newPage(), reqs = [];
    pn.on('request', (r) => { if (!/^(file|data|blob|about):/.test(r.url())) reqs.push(r.url()); });
    await pn.goto(url(FILE, '?shot'));
    await pn.waitForFunction(() => window.__ready, null, { timeout: 90000 });
    await pn.evaluate(() => { const d = window.__deck; d.slides.forEach((s, i) => { for (let k = 0; k <= (s.steps || 0); k++) d.go(i, k); }); });
    ok(reqs.length === 0, 'no network requests across all pages' + (reqs.length ? ': ' + reqs.slice(0, 3).join(' ') : ''));
    await ctx.close();
  }

  // Shared as a lone file: copy the HTML into an empty folder, block the network, walk every page and step.
  // Nothing may load from beside the file, and fonts and images must still be there. Edge too: it opens .html on a fresh Windows.
  {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'share-'));
    const lone = path.join(dir, path.basename(FILE));
    fs.copyFileSync(FILE, lone);
    const self = url(lone).toLowerCase();
    for (const channel of ['chrome', 'msedge']) {
      let bs;
      try { bs = await chromium.launch({ channel }); } catch (e) { console.log(`SKIP lone file in ${channel}: not installed`); continue; }
      const ctx = await bs.newContext({ viewport: { width: 1920, height: 1080 } });
      await ctx.route('**/*', (r) => (/^(file|data|blob|about):/.test(r.request().url()) ? r.continue() : r.abort()));
      const pn = await ctx.newPage(), reqs = [], errs = [];
      pn.on('request', (r) => { const u = r.url(); if (!/^(data|blob|about):/.test(u) && u.split('?')[0].toLowerCase() !== self) reqs.push(u); });
      pn.on('pageerror', (e) => errs.push(e.message));
      pn.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 160)); });
      await pn.goto(url(lone, '?shot'));
      await pn.waitForFunction(() => window.__ready, null, { timeout: 90000 });
      const r = await pn.evaluate(async () => {
        const d = window.__deck;
        d.slides.forEach((s, i) => { for (let k = 0; k <= (s.steps || 0); k++) d.go(i, k); });
        await document.fonts.ready;
        const faces = [...document.fonts].map((f) => [f.family.replace(/["']/g, ''), f.status]);
        return {
          fonts: ['NotoSerif', 'NotoSC', 'JBM'].filter((n) => !faces.some(([f, s]) => f === n && s === 'loaded')),
          errored: faces.filter(([, s]) => s === 'error').map(([f]) => f),
          imgs: [...document.querySelectorAll('img')].filter((im) => im.getAttribute('src') && im.complete && !im.naturalWidth).length,
        };
      });
      const bad = [...reqs, ...errs];
      ok(!bad.length, `lone file in ${channel}: nothing loaded from beside it, no errors` + (bad.length ? ': ' + bad.slice(0, 3).join(' | ') : ''));
      const miss = r.fonts.length || r.errored.length || r.imgs;
      ok(!miss, `lone file in ${channel}: fonts and images all embedded` + (miss ? `: fonts not loaded ${r.fonts.concat(r.errored).join(',')}, broken images ${r.imgs}` : ''));
      await bs.close();
    }
    fs.rmSync(dir, { recursive: true, force: true });
  }

  // Memory: two full passes; the JS heap and the GPU object counts must not keep growing.
  {
    const bm = await chromium.launch({ channel: 'chrome', args: ['--js-flags=--expose-gc'] });
    const pm = await open(bm, FILE, '?shot');
    const pass = () => pm.evaluate(async () => {
      const d = window.__deck;
      for (let i = 0; i < d.slides.length; i++) for (let k = 0; k <= (d.slides[i].steps || 0); k++) { d.go(i, k); await new Promise((r) => requestAnimationFrame(r)); }
      d.go(0, 0);
      await new Promise((r) => setTimeout(r, 1500));
      window.gc && window.gc();
      const m = d.ctx().fx.world.renderer.info.memory;
      return { heap: performance.memory.usedJSHeapSize / 1048576, geo: m.geometries, tex: m.textures };
    });
    const a = await pass(), c = await pass();
    ok(c.heap < a.heap * 1.1 + 5 && c.geo <= a.geo + 2 && c.tex <= a.tex + 2,
      `memory flat over two passes: heap ${a.heap.toFixed(0)} -> ${c.heap.toFixed(0)} MB, geometries ${a.geo} -> ${c.geo}, textures ${a.tex} -> ${c.tex}`);
    await bm.close();
  }

  // A browser with WebGL switched off starts straight in safe mode.
  {
    const bw = await chromium.launch({ channel: 'chrome', args: ['--disable-webgl', '--disable-webgl2', '--disable-3d-apis'] });
    const pw = await open(bw, FILE, '?shot');
    ok(await pw.evaluate(() => document.body.classList.contains('safe')), 'WebGL disabled in the browser: safe mode');
    await pw.evaluate(() => { const d = window.__deck; d.slides.forEach((s, i) => { for (let k = 0; k <= (s.steps || 0); k++) d.go(i, k); }); });
    ok(pw.errs.length === 0, 'WebGL disabled: every page and step without errors' + (pw.errs.length ? ': ' + pw.errs.slice(0, 3).join(' | ') : ''));
    await bw.close();
  }

  // Editable text (only in a --content build)
  const html = fs.readFileSync(FILE, 'utf8');
  if (html.includes('id="deck-content"')) {
    const m = /<script type="application\/json" id="deck-content" data-line="(\d+)">\n([\s\S]*?)\n<\/script>/.exec(html);
    const data = JSON.parse(m[2]);
    const sl = data.slides[1], li = sl.html.findIndex((l) => /class="h2"/.test(l));
    const edited = path.join(OUT, 'edited.html');
    const line = sl.html[li], newLine = line.replace(/(class="h2">)[^<]*/, '$1改字测试一二三');
    fs.writeFileSync(edited, html.replace(JSON.stringify(line), JSON.stringify(newLine)));
    const pe = await open(b, edited, '?shot');
    await pe.evaluate(() => window.__deck.go(1, 0));
    ok(await pe.evaluate(() => document.querySelector('.slide.active').textContent.includes('改字测试一二三')), 'an edit in the content JSON shows on the page');
    const lines = html.split('\n'), at = lines.findIndex((l, k) => k > +m[1] && l.includes('"title"'));
    lines[at] = lines[at].replace(/,\s*$/, '');
    const broken = path.join(OUT, 'broken.html');
    fs.writeFileSync(broken, lines.join('\n'));
    const pb = await open(b, broken, '?shot');
    const banner = await pb.$('#cerr');
    ok(!!banner, 'broken JSON shows the banner: ' + (banner ? (await banner.textContent()).slice(0, 90) : ''));
    ok(banner && (await banner.textContent()).includes(`第 ${at + 1} 行`) || banner && (await banner.textContent()).includes(`第 ${at + 2} 行`), `banner points at the broken line (${at + 1})`);
    ok(await pb.evaluate(() => window.__deck.slides.length) === n, 'broken JSON still shows the built-in deck');
  } else console.log('SKIP content tests (not a --content build)');

  await b.close();
  console.log(fails ? `${fails} FAILED` : 'ALL PASSED');
  if (fails) process.exitCode = 1;
})().catch((e) => { console.error('ERROR', e.message); process.exit(1); });
