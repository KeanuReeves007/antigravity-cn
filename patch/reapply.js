// Antigravity 更新后一键重打汉化补丁。
// 前提：应用已退出；本目录的 backup/app.asar.orig 会被刷新为当前安装版本。
// 用法: node patch/reapply.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const TARGET = path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'resources', 'app.asar');

let running = '';
try { running = execSync('tasklist /FI "IMAGENAME eq Antigravity.exe" /NH', { encoding: 'utf8' }); } catch {}
if (/Antigravity\.exe/i.test(running)) { console.error('请先完全退出 Antigravity。'); process.exit(1); }

// 1. 用当前安装版本刷新备份
fs.mkdirSync(path.join(ROOT, 'backup'), { recursive: true });
fs.copyFileSync(TARGET, path.join(ROOT, 'backup', 'app.asar.orig'));

// 2. 重新解包 dist（覆盖旧解包目录）
const fd = fs.openSync(TARGET, 'r');
const b = Buffer.alloc(16); fs.readSync(fd, b, 0, 16, 0);
const jsonLen = b.readUInt32LE(12);
const jb = Buffer.alloc(jsonLen); fs.readSync(fd, jb, 0, jsonLen, 16);
const header = JSON.parse(jb.toString('utf8'));
const base = 8 + b.readUInt32LE(4);
let n = 0;
(function walk(node, prefix) {
  for (const [k, v] of Object.entries(node.files || {})) {
    const p = prefix + '/' + k;
    if (v.files) { walk(v, p); continue; }
    if (!p.startsWith('/dist/') || v.unpacked) continue;
    const out = path.join(ROOT, 'antigravity_extracted', p.replace(/^\//, '').replace(/\//g, path.sep));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const buf = Buffer.alloc(v.size);
    fs.readSync(fd, buf, 0, v.size, base + Number(v.offset));
    fs.writeFileSync(out, buf); n++;
  }
})(header, '');
fs.closeSync(fd);
console.log('解包 dist 文件:', n);

// 3. 依次执行补丁流水线
for (const step of ['apply_shell.js', 'apply_inject.js', 'build_translator.js', 'pack_asar.js', 'install_asar.js']) {
  console.log('--- ' + step + ' ---');
  execSync(`node "${path.join(__dirname, step)}"`, { stdio: 'inherit', cwd: ROOT });
}
console.log('重打完成，可启动 Antigravity。');