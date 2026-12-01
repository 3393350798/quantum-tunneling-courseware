// Build the single-file deck.
//   node tools/build.cjs                -> index.html (fonts from tools/fonts.cache.css)
//   node build.cjs --fonts              -> regenerate the font subset first (python fonts.py, about 60 s)
//   node build.cjs --only py1 --out X   -> a deck with just these slide modules (comma-separated), for checking one chapter
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const B = process.env.DECK_B || ROOT;
const NM = path.join(B, 'node_modules');
const esbuild = require(path.join(NM, 'esbuild'));

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const ONLY = arg('--only') ? arg('--only').split(',').map((s) => s.trim()).filter(Boolean) : null;
const OUT = path.resolve(arg('--out') || path.join(ROOT, 'index.html'));
const FONT_CACHE = path.join(__dirname, 'fonts.cache.css');

function fonts() {
  if (process.argv.includes('--fonts') || !fs.existsSync(FONT_CACHE)) {
    execFileSync(process.platform === 'win32' ? 'python' : 'python3', [path.join(__dirname, 'fonts.py'), ROOT, FONT_CACHE], { stdio: 'inherit', env: { ...process.env, DECK_NM: NM } });
  }
  return fs.readFileSync(FONT_CACHE, 'utf8');
}

// With --only, replace slides/index.js by the same module list filtered to the named modules.
const onlyPlugin = {
  name: 'only',
  setup(b) {
    if (!ONLY) return;
    b.onLoad({ filter: /slides[\\/]index\.js$/ }, (a) => {
      const src = fs.readFileSync(a.path, 'utf8');
      const mods = [...src.matchAll(/import \* as (\w+) from '\.\/(\w+)\.js';/g)].map((m) => m[2]);
      const miss = ONLY.filter((m) => !mods.includes(m));
      if (miss.length) throw new Error('unknown module(s): ' + miss.join(', ') + '; known: ' + mods.join(', '));
      const use = mods.filter((m) => ONLY.includes(m));
      return {
        contents: use.map((m) => `import * as ${m} from './${m}.js';`).join('\n') +
          `\nexport const MODULES = [${use.join(', ')}];\nexport default MODULES.flatMap((m) => m.default);\nexport const SHAPES = Object.assign({}, ...MODULES.map((m) => m.shapes || {}));\n`,
        resolveDir: path.dirname(a.path), loader: 'js',
      };
    });
  },
};

(async () => {
const js = (await esbuild.build({
  entryPoints: [path.join(ROOT, 'src/main.js')],
  bundle: true, format: 'iife', minify: true, target: 'chrome109', charset: 'utf8',
  nodePaths: [NM], write: false, logLevel: 'warning', plugins: [onlyPlugin],
})).outputFiles[0].text;

// Core CSS in a fixed order, then any per-chapter files (css/ch-*.css) alphabetically.
const core = ['base', 'hud', 'components', 'slides'];
const extra = fs.readdirSync(path.join(ROOT, 'css')).filter((f) => f.endsWith('.css') && !core.includes(f.slice(0, -4))).sort();
const css = [...core.map((n) => n + '.css'), ...extra].map((f) => fs.readFileSync(path.join(ROOT, 'css', f), 'utf8')).join('\n');

const MIME = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml' };
const assets = {};
const assetDir = path.join(ROOT, 'assets');
for (const f of fs.existsSync(assetDir) ? fs.readdirSync(assetDir) : []) {
  const ext = path.extname(f).toLowerCase();
  if (!MIME[ext]) continue;
  assets[path.basename(f, ext)] = `data:${MIME[ext]};base64,` + fs.readFileSync(path.join(assetDir, f)).toString('base64');
}

// --thumbs <json>: { slideId: dataURL } from make_thumbs.py, for the overview and the presenter view.
const THUMBS = arg('--thumbs') ? fs.readFileSync(path.resolve(arg('--thumbs')), 'utf8') : '{}';
const safe = (s) => s.replace(/<\/script/gi, '<\\/script');
const notices = fs.readdirSync(path.join(ROOT, 'licenses')).sort().map((f) =>
  `${f}\n${fs.readFileSync(path.join(ROOT, 'licenses', f), 'utf8').trim()}`).join('\n\n');
const parts = {
  '/*THIRD_PARTY_NOTICES*/': notices.replace(/-->/g, '-- >'),
  '/*FONTS*/': fonts(), '/*CSS*/': css,
  '/*ASSETS*/': 'window.ASSETS=' + JSON.stringify(assets) + ';window.THUMBS=' + THUMBS + ';',
  '/*JS*/': safe(js),
};
let html = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');
for (const [k, v] of Object.entries(parts)) html = html.split(k).join(v);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html);

// --content: open the built deck once, read every slide's title, notes and html, and put them as formatted JSON
// in <script id="deck-content"> right after <meta charset>, so the text can be edited after delivery.
if (process.argv.includes('--content')) {
  const { chromium } = require(path.join(NM, 'playwright-core'));
  const { pathToFileURL } = require('url');
  const b = await chromium.launch(process.platform === 'win32' ? { channel: 'chrome' } : {});
  const p = await b.newPage();
  await p.goto(pathToFileURL(OUT).href + '?shot&safe');
  await p.waitForFunction(() => window.__ready, null, { timeout: 90000 });
  const slides = await p.evaluate(() => window.__deck.slides.map((s) => ({ id: s.id, title: s.title || '', notes: (s.notes || '').split('\n'), html: s.html.split('\n') })));
  await b.close();
  const data = {
    说明: [
      '这里是课件每一页的标题、讲稿和页面文字。用 VS Code 打开本文件，Ctrl+F 搜到要改的字，直接改，保存后刷新浏览器即可。',
      '只改英文双引号里面的文字，不要删除引号、逗号、方括号和尖括号里的标签。文字里需要引号时，用中文引号“”。',
      '改坏了也不会白屏：页面顶部会提示出错的大致行号，并先显示修改前的版本。',
    ],
    slides,
  };
  const json = JSON.stringify(data, null, 1).replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '\\u003c!--');
  const tag = '<meta charset="utf-8">', at = html.indexOf(tag) + tag.length;
  const line = html.slice(0, at).split('\n').length + 1;   // file line of the <script> tag (one below <meta charset>)
  html = html.slice(0, at) + `\n<script type="application/json" id="deck-content" data-line="${line}">\n` + json + '\n</script>' + html.slice(at);
  fs.writeFileSync(OUT, html);
  console.log('content json:', slides.length, 'slides,', (json.length / 1024).toFixed(0), 'KB');
}
console.log('wrote', OUT, (fs.statSync(OUT).size / 1048576).toFixed(2), 'MB; js', (js.length / 1024).toFixed(0), 'KB' + (ONLY ? '; modules ' + ONLY.join(',') : ''));
})().catch((e) => { console.error(e.message); process.exit(1); });
