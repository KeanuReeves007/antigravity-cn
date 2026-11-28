const fs = require('fs');
const src = fs.readFileSync('agy_webapp/main.js', 'utf8');
const re = /`((?:[^`\\]|\\.){4,200})`/g;
let m; const tpl = [];
while ((m = re.exec(src))) {
  if (m[1].includes('${') && /[A-Za-z]{3}/.test(m[1])) tpl.push(m[1]);
}
const uniq = [...new Set(tpl)];
const uiLike = uniq.filter(t => /[A-Za-z] [A-Za-z]/.test(t) && !/^[a-z]+[A-Z]/.test(t) && !/[{};=<>]/.test(t.replace(/\$\{[^}]*\}/g, '')));
fs.writeFileSync('patch/templates.json', JSON.stringify(uiLike, null, 0));
console.log('templates total:', uniq.length, 'ui-like:', uiLike.length);
console.log(uiLike.slice(0, 60).join('\n'));