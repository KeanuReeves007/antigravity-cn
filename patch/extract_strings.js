// Extract human-readable UI string literals from the minified frontend bundle.
const fs = require('fs');
const src = fs.readFileSync(process.argv[2] || 'agy_webapp/main.js', 'utf8');

const counts = new Map();
// double-quoted literals (esbuild minified output)
const re = /"((?:[^"\\\n]|\\.){1,160})"/g;
let m;
while ((m = re.exec(src))) {
  let s;
  try { s = JSON.parse('"' + m[1] + '"'); } catch { continue; }
  counts.set(s, (counts.get(s) || 0) + 1);
}

function looksLikeUI(s) {
  if (s.length < 2 || s.length > 150) return false;
  if (!/[a-zA-Z]/.test(s)) return false;
  // code-ish tokens
  if (/^[A-Z0-9_]+$/.test(s)) return false;            // ENUM_CONST
  if (/^[a-z0-9_]+$/.test(s) && !s.includes(' ')) return false; // identifier
  if (/^[a-z]+([A-Z][a-z0-9]*)+$/.test(s)) return false; // camelCase
  if (/^[A-Z][a-z0-9]*([A-Z][a-z0-9]*)+$/.test(s) && !s.includes(' ')) return false; // PascalCase
  if (/[\\{}<>$#@|*+=~`]/.test(s)) return false;
  if (/\.(js|ts|tsx|css|html|json|png|svg|md|com|org|net|io|dev|exe|pb|txt)\b/i.test(s)) return false;
  if (/^(https?|wss?|file|data|chrome|about):/.test(s)) return false;
  if (/^[a-f0-9-]{8,}$/i.test(s)) return false;
  if (/^[\w.-]+\/[\w./-]+$/.test(s)) return false;      // paths
  if (/^--?[\w-]+$/.test(s)) return false;              // flags
  if (/^[A-Z_]+[A-Za-z]*$/.test(s) && s === s.toUpperCase()) return false;
  if (/\b(px|rem|em|vh|vw|ms)\b/.test(s) && /^[\d\s.,]+(px|rem|em|vh|vw|ms)/.test(s)) return false;
  if (/^[a-z]+(-[a-z0-9]+)+$/.test(s)) return false;    // kebab-case
  if (/^[a-z]+(_[a-z0-9]+)+$/.test(s)) return false;    // snake_case
  // CSS class strings: all-lowercase tokens with hyphens/dots or layout vocabulary
  const toks = s.split(/\s+/);
  const cssVocab = /^(flex|grid|block|inline|hidden|relative|absolute|sticky|fixed|static|contents|table|flow|root|host|client|server|noopener|noreferrer|nofollow|important|inherit|initial|unset|auto|none|self|start|end|center|between|around|evenly|stretch|baseline|wrap|nowrap|col|row|dense|pointer|default|smooth|instant|visible|invisible|collapse|separate|solid|dashed|dotted|double|groove|ridge|inset|outset|currentColor|transparent|antialiased|subpixel|truncate|italic|normal|ordinal|slashed|tabular|diagonal|stacked|fractions|lining|oldstyle|proportional|tabular|caps|small|petite|unicase|titling|all|historical|discretionary|common|contextual|ruby|jis78|jis83|jis90|jis04|simplified|traditional|full|proportional|half|third|quarter|text|bg|border|font|gap|items|justify|place|space|divide|ring|shadow|opacity|mix|blend|isolate|transform|transition|animate|duration|delay|ease|will|change|contain|aspect|object|overflow|overscroll|scroll|snap|touch|select|resize|appearance|cursor|caret|accent|fill|stroke|sr|not|only|print|screen|dark|light|rtl|ltr|forced|colors|motion|contrast|more|less|portrait|landscape)$/;
  if (toks.every(t => /^[a-z0-9][a-z0-9.-]*$/.test(t)) &&
      toks.some(t => t.includes('-') || t.includes('.') || cssVocab.test(t))) return false;
  if (/^(use client|use server|use strict)$/.test(s)) return false;
  if (/^[A-Z][A-Z0-9]*( [A-Z0-9]+)+$/.test(s)) return false; // TITLE CASE ENUMS
  // must look like words
  if (!/^[A-Za-z0-9][A-Za-z0-9 '’.,!?%()/:;\-…]*$/.test(s)) return false;
  const words = s.split(/\s+/);
  // internal code tokens inside phrases
  if (words.some(w => /^[a-z]+[A-Z][A-Za-z0-9]*$/.test(w))) return false;
  if (/\b(iframe|contentWindow|safevalues|uriPattern|msgId|stateId|tab_id|typeName|typeUrl|oneof|protobuf|nanos|lowerCamelCase|matchId|subrange|egress|unallowlisted|lockdown)\b/i.test(s)) return false;
  if (words.length === 1) {
    // single word: capitalized English word, not too long
    if (!/^[A-Z][a-z]{1,20}$/.test(s)) return false;
  } else {
    // phrase: mostly alphabetic words
    const alpha = words.filter(w => /^[A-Za-z][A-Za-z'’.,!?%()\-…]*$/.test(w)).length;
    if (alpha / words.length < 0.6) return false;
  }
  return true;
}

const kept = [...counts.entries()].filter(([s]) => looksLikeUI(s));
kept.sort((a, b) => b[1] - a[1]);
fs.writeFileSync('patch/ui_strings.json', JSON.stringify(kept.map(([s, n]) => ({ s, n })), null, 0));
console.log('total literals:', counts.size, 'kept:', kept.length);
console.log(kept.slice(0, 40).map(([s, n]) => `${n}\t${s}`).join('\n'));