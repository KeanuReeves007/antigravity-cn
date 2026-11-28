// 构建一键汉化 exe：填充模板 → Node SEA 打包 → 输出 build/AntigravityCN-Patch.exe
// 用法: node tools/make_exe.js   (需要 Node >= 20，首次会自动下载 postject)
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const ROOT = path.join(__dirname, '..');
const BUILD = path.join(ROOT, 'build');
fs.mkdirSync(BUILD, { recursive: true });

const rules = require('../patch/apply_shell.js');
const inject = require('../patch/apply_inject.js');
const { buildCode } = require('../patch/build_translator.js');
const { code, dictCount, patternCount } = buildCode();
console.log('词典:', dictCount, '模板:', patternCount, '外壳规则:', rules.length);

let tpl = fs.readFileSync(path.join(__dirname, 'standalone_template.js'), 'utf8');
tpl = tpl
  .split('__SHELL_RULES__').join(JSON.stringify(rules))
  .split('__INJECT__').join(JSON.stringify(inject))
  .split('__TRANSLATOR__').join(JSON.stringify(code));
const standalone = path.join(BUILD, 'standalone.js');
fs.writeFileSync(standalone, tpl);
console.log('standalone.js:', (tpl.length / 1024).toFixed(0) + 'KB');

const blob = path.join(BUILD, 'sea-prep.blob');
const config = path.join(BUILD, 'sea-config.json');
fs.writeFileSync(config, JSON.stringify({
  main: standalone,
  output: blob,
  disableExperimentalSEAWarning: true,
}));
execSync(`node --experimental-sea-config "${config}"`, { stdio: 'inherit' });

const exe = path.join(BUILD, 'AntigravityCN-Patch.exe');
fs.copyFileSync(process.execPath, exe);
execSync(`npx --yes postject "${exe}" NODE_SEA_BLOB "${blob}" --sentinel-fuse NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2`, { stdio: 'inherit' });
console.log('输出:', exe, (fs.statSync(exe).size / 1048576).toFixed(1) + 'MB');