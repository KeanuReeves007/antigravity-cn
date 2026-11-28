// Antigravity 界面运行时汉化引擎。由主进程注入到 Hub 页面（主世界）。
// 词典与模板规则由 build_translator.js 填充到下方占位符。
(() => {
  if (window.__AGY_ZH_INSTALLED__) return;
  window.__AGY_ZH_INSTALLED__ = true;

  const DICT = __DICT__;
  const RAW_PATTERNS = __PATTERNS__;

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'CODE', 'PRE', 'KBD', 'SAMP', 'VAR', 'CANVAS', 'TITLE']);
  const SKIP_CLASS_RE = /monaco|cm-editor|cm-content|code-block|hljs|prism|terminal|xterm/i;
  const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];

  // ---- 模板 → 正则 ----
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const patterns = [];
  const keywordIndex = new Map();
  for (const [en, zh] of Object.entries(RAW_PATTERNS)) {
    try {
      const exprs = [];
      const statics = en.split(/\$\{[^}]*\}/g);
      let m; const reExpr = /\$\{([^}]*)\}/g;
      while ((m = reExpr.exec(en))) exprs.push(m[1]);
      if (!exprs.length) continue;
      let reStr = '^';
      for (let i = 0; i < statics.length; i++) {
        reStr += escRe(statics[i]);
        if (i < exprs.length) reStr += '([\\s\\S]+?)';
      }
      reStr += '$';
      const re = new RegExp(reStr);
      const exprIdx = new Map(exprs.map((e, i) => [e, i + 1]));
      let zhRep = ''; let last = 0;
      const reZh = /\$\{([^}]*)\}/g;
      while ((m = reZh.exec(zh))) {
        zhRep += zh.slice(last, m.index).replace(/\$/g, '$$$$');
        const idx = exprIdx.get(m[1]);
        zhRep += idx ? '$' + idx : m[0];
        last = m.index + m[0].length;
      }
      zhRep += zh.slice(last).replace(/\$/g, '$$$$');
      const words = statics.join(' ').match(/[A-Za-z]{4,}/g) || [];
      if (!words.length) continue;
      words.sort((a, b) => b.length - a.length);
      const key = words[0].toLowerCase();
      const p = { re, rep: zhRep };
      patterns.push(p);
      if (!keywordIndex.has(key)) keywordIndex.set(key, []);
      keywordIndex.get(key).push(p);
    } catch { /* 忽略坏模板 */ }
  }

  function translateText(raw) {
    const trimmed = raw.trim();
    if (!trimmed || trimmed.length > 300) return null;
    if (!/[A-Za-z]/.test(trimmed)) return null;
    const hit = DICT[trimmed];
    if (hit !== undefined) return hit;
    if (trimmed.length < 4) return null;
    const words = trimmed.match(/[A-Za-z]{4,}/g);
    if (!words) return null;
    const tried = new Set();
    for (const w of words) {
      const cands = keywordIndex.get(w.toLowerCase());
      if (!cands) continue;
      for (const p of cands) {
        if (tried.has(p)) continue;
        tried.add(p);
        const m = p.re.exec(trimmed);
        if (m) return trimmed.replace(p.re, p.rep);
      }
    }
    return null;
  }

  function applyToNodeValue(node) {
    const raw = node.nodeValue;
    if (!raw || !raw.trim()) return;
    const zh = translateText(raw);
    if (zh === null) return;
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(raw);
    const next = m[1] + zh + m[3];
    if (next !== raw) node.nodeValue = next;
  }

  function skipped(el) {
    if (!el || el.nodeType !== 1) return true;
    if (SKIP_TAGS.has(el.tagName)) return true;
    if (el.isContentEditable) return true;
    const cls = el.getAttribute && el.getAttribute('class');
    if (cls && SKIP_CLASS_RE.test(cls)) return true;
    const p = el.parentElement;
    if (p && (SKIP_TAGS.has(p.tagName) || p.isContentEditable)) return true;
    if (p) {
      const pc = p.getAttribute && p.getAttribute('class');
      if (pc && SKIP_CLASS_RE.test(pc)) return true;
      const gp = p.parentElement;
      if (gp && (SKIP_TAGS.has(gp.tagName) || (gp.getAttribute && SKIP_CLASS_RE.test(gp.getAttribute('class') || '')))) return true;
    }
    return false;
  }

  function applyToAttr(el, name) {
    const v = el.getAttribute(name);
    if (!v) return;
    const zh = translateText(v);
    if (zh !== null && zh !== v) el.setAttribute(name, zh);
  }

  function applyToElement(el) {
    if (skipped(el)) return;
    for (const a of ATTRS) applyToAttr(el, a);
    if (el.tagName === 'INPUT') {
      const t = (el.getAttribute('type') || '').toLowerCase();
      if (t === 'button' || t === 'submit' || t === 'reset') {
        const zh = translateText(el.value || '');
        if (zh !== null && zh !== el.value) el.value = zh;
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) { if (!skipped(root.parentElement)) applyToNodeValue(root); return; }
    if (root.nodeType !== 1 && root.nodeType !== 9 && root.nodeType !== 11) return;
    if (root.nodeType === 1) applyToElement(root);
    const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let n;
    while ((n = tw.nextNode())) {
      if (n.nodeType === 3) { if (!skipped(n.parentElement)) applyToNodeValue(n); }
      else applyToElement(n);
    }
  }

  const mo = new MutationObserver((muts) => {
    for (const mu of muts) {
      if (mu.type === 'characterData') {
        const t = mu.target;
        if (t.nodeType === 3 && !skipped(t.parentElement)) applyToNodeValue(t);
      } else if (mu.type === 'attributes') {
        const el = mu.target;
        if (!skipped(el)) {
          if (mu.attributeName === 'value') {
            const t = (el.getAttribute('type') || '').toLowerCase();
            if (el.tagName === 'INPUT' && (t === 'button' || t === 'submit' || t === 'reset')) {
              const zh = translateText(el.value || '');
              if (zh !== null && zh !== el.value) el.value = zh;
            }
          } else applyToAttr(el, mu.attributeName);
        }
      } else {
        for (const node of mu.addedNodes) walk(node);
      }
    }
  });

  function start() {
    walk(document.body || document.documentElement);
    mo.observe(document.documentElement, {
      childList: true, subtree: true, characterData: true,
      attributes: true, attributeFilter: [...ATTRS, 'value'],
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();