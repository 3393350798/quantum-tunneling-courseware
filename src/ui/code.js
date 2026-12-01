// Tiny syntax highlighter + typewriter that types into already-highlighted markup.
const RULES = {
  py: [
    ['t-com', /#[^\n]*/y], ['t-str', /"""[\s\S]*?"""|f?"[^"\n]*"|f?'[^'\n]*'/y], ['t-fn', /@[\w.]+/y],
    ['t-kw', /\b(?:import|from|def|return|for|in|if|elif|else|while|with|as|and|or|not|is|True|False|None|lambda|break|continue|pass|try|except|finally|raise|class|global)\b/y],
    ['t-num', /\b\d+(?:\.\d+)?\b/y], ['t-fn', /\b[A-Za-z_]\w*(?=\()/y],
  ],
  json: [['t-key', /"[^"\n]*"(?=\s*:)/y], ['t-str', /"[^"\n]*"/y], ['t-num', /\b\d+\b/y]],
  toml: [['t-com', /#[^\n]*/y], ['t-kw', /^\[[^\]\n]+\]/my], ['t-key', /^[A-Za-z_][\w.-]*(?=\s*=)/my], ['t-str', /"[^"\n]*"|'[^'\n]*'/y], ['t-num', /\b\d+\b/y]],
  sh: [['t-com', /#[^\n]*/y], ['t-fn', /(?:PS [^>\n]*>|[\w.-]+@[\w.-]+:[^$\n]*\$)/y], ['t-str', /"[^"\n]*"/y], ['t-kw', /\b(?:cd|ls|dir|mkdir|python|pip|git|ssh|ssh-keygen|code|exit)\b/y], ['t-fn', /(?<=\s)-{1,2}[\w-]+/y]],
};

export function tokenize(src, lang) {
  const rules = RULES[lang] || [], out = [];
  let i = 0, plain = '';
  while (i < src.length) {
    let hit = null;
    for (const [cls, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(src);
      if (m && m[0].length) { hit = [cls, m[0]]; break; }
    }
    if (hit) { if (plain) out.push(['', plain]), (plain = ''); out.push(hit); i += hit[1].length; }
    else plain += src[i++];
  }
  if (plain) out.push(['', plain]);
  return out;
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Returns the inner HTML of a .code block: one <span class="l"> per line.
export function highlight(src, lang) {
  const lines = [[]];
  for (const [cls, text] of tokenize(src.replace(/^\n/, ''), lang)) {
    text.split('\n').forEach((part, k) => {
      if (k > 0) lines.push([]);
      if (part) lines[lines.length - 1].push(cls ? `<span class="${cls}">${esc(part)}</span>` : esc(part));
    });
  }
  return lines.map((l) => `<span class="l">${l.join('')}</span>`).join('');
}

// Typewriter over a .code element. show(n) = first n lines fully visible, the rest empty.
export function typewriter(el) {
  const lines = [...el.querySelectorAll('.l')].map((l) => {
    const nodes = [];
    const walk = (n) => n.nodeType === 3 ? nodes.push({ n, t: n.textContent }) : n.childNodes.forEach(walk);
    walk(l);
    return { l, nodes, len: nodes.reduce((s, x) => s + x.t.length, 0) };
  });
  const caret = document.createElement('span');
  caret.className = 'caret';
  const setLine = (L, k) => {
    let left = k;
    L.nodes.forEach((x) => { const c = Math.max(0, Math.min(x.t.length, left)); x.n.textContent = x.t.slice(0, c); left -= c; });
  };
  let raf = 0;
  const api = {
    count: lines.length,
    show(n) {
      cancelAnimationFrame(raf);
      lines.forEach((L, i) => setLine(L, i < n ? L.len : 0));
      const last = lines[Math.max(0, Math.min(n, lines.length) - 1)];
      if (last && n > 0) last.l.appendChild(caret); else caret.remove();
    },
    // Type lines [a, b) at cps chars/second; returns a busy handle { finish }.
    type(a, b, cps = 60, onDone) {
      api.show(a);
      let i = a, k = 0, acc = 0, t0 = performance.now();
      const handle = { finish() { api.show(b); onDone && onDone(); handle.done = true; } };
      const frame = (now) => {
        acc += ((now - t0) / 1000) * cps; t0 = now;
        while (acc >= 1 && i < b) {
          const L = lines[i];
          const ch = L.nodes.map((x) => x.t).join('')[k];
          acc -= ch === ' ' ? 0.15 : 1;
          k++;
          setLine(L, k);
          L.l.appendChild(caret);
          if (k >= L.len) { i++; k = 0; acc -= 4; if (i < b) setLine(lines[i], 0), lines[i].l.appendChild(caret); }
        }
        if (i < b) raf = requestAnimationFrame(frame);
        else { handle.done = true; onDone && onDone(); }
      };
      raf = requestAnimationFrame(frame);
      return handle;
    },
    mark(idx) { lines.forEach((L, i) => L.l.classList.toggle('hl', idx.includes(i))); },
  };
  return api;
}

// Wire a typewriter to a slide's busy set: type lines, let → finish early.
export function typeInto(ctx, tw, a, b, cps, then) {
  const h = tw.type(a, b, cps, () => { ctx.busy.delete(h); then && then(); });
  if (!h.done) ctx.busy.add(h);
  return h;
}
