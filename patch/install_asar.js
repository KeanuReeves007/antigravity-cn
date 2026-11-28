// 安装汉化后的 asar 到 Antigravity 安装目录。应用必须已完全退出。
// 用法: node patch/install_asar.js
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const TARGET = path.join(process.env.LOCALAPPDATA, 'Programs', 'antigravity', 'resources', 'app.asar');
const NEW = path.join(__dirname, 'app.asar.new');

if (!fs.existsSync(NEW)) { console.error('缺少 patch/app.asar.new，请先运行 pack_asar.js'); process.exit(1); }

let running = '';
try { running = execSync('tasklist /FI "IMAGENAME eq Antigravity.exe" /NH', { encoding: 'utf8' }); } catch {}
if (/Antigravity\.exe/i.test(running)) {
  console.error('Antigravity 仍在运行。请先完全退出（托盘图标右键 → 退出），再运行本脚本。');
  process.exit(1);
}

// 保留当前版本备份（带时间戳），便于回滚
const bak = TARGET + '.bak-' + Date.now();
fs.copyFileSync(TARGET, bak);
fs.copyFileSync(NEW, TARGET);
console.log('已安装汉化 asar:', TARGET);
console.log('原文件备份:', bak);
console.log('现在可以启动 Antigravity 验证效果。');