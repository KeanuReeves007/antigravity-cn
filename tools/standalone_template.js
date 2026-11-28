// Antigravity 一键汉化补丁（独立 exe 主程序模板）。
// 占位符由 tools/make_exe.js 在构建时填充：__SHELL_RULES__ / __INJECT__ / __TRANSLATOR__
'use strict';
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const readline = require('readline');
const { execSync, spawn } = require('child_process');

const SHELL_RULES = __SHELL_RULES__;
const INJECT = __INJECT__;
const TRANSLATOR_CODE = __TRANSLATOR__;

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const ask = (q) => new Promise((r) => rl.question(q, r));

function findInstall() {
  const candidates = [
    process.env.AGY_INSTALL_DIR,
    path.join(process.env.LOCALAPPDATA || '', 'Programs', 'antigravity'),
    path.join(process.env.ProgramFiles || '', 'Antigravity'),
    path.join(process.env['ProgramFiles(x86)'] || '', 'Antigravity'),
  ].filter(Boolean);
  for (const dir of candidates) {
    const asar = path.join(dir, 'resources', 'app.asar');
    if (fs.existsSync(asar)) return { dir, asar };
  }
  return null;
}

function isRunning() {
  if (process.env.AGY_SKIP_RUN_CHECK) return false;
  try {
    const out = execSync('tasklist /FI "IMAGENAME eq Antigravity.exe" /NH', { encoding: 'utf8' });
    return /Antigravity\.exe/i.test(out);
  } catch { return false; }
}

async function waitQuit() {
  while (isRunning()) {
    console.log('\n[!] 检测到 Antigravity 正在运行。');
    console.log('    请完全退出：右键任务栏托盘区的 Antigravity 图标 → 退出（只关窗口不行）。');
    const a = await ask('    退出后按回车键继续（输入 q 回车取消）... ');
    if (a.trim().toLowerCase() === 'q') throw new Error('已取消，未做任何修改。');
  }
}

function readAsarHeader(asarPath) {
  const fd = fs.openSync(asarPath, 'r');
  const b = Buffer.alloc(16); fs.readSync(fd, b, 0, 16, 0);
  const headerBufLen = b.readUInt32LE(4);
  const jsonLen = b.readUInt32LE(12);
  const jb = Buffer.alloc(jsonLen); fs.readSync(fd, jb, 0, jsonLen, 16);
  const header = JSON.parse(jb.toString('utf8'));
  return { fd, header, base: 8 + headerBufLen };
}

const BLOCK = 4194304;
function integrityOf(buf) {
  const blocks = [];
  for (let i = 0; i < buf.length; i += BLOCK) {
    blocks.push(crypto.createHash('sha256').update(buf.slice(i, i + BLOCK)).digest('hex'));
  }
  if (!blocks.length) blocks.push(crypto.createHash('sha256').update(buf).digest('hex'));
  return { algorithm: 'SHA256', hash: crypto.createHash('sha256').update(buf).digest('hex'), blockSize: BLOCK, blocks };
}

function extractDist(asarPath, workDir) {
  const { fd, header, base } = readAsarHeader(asarPath);
  let n = 0;
  (function walk(node, prefix) {
    for (const [k, v] of Object.entries(node.files || {})) {
      const p = prefix + '/' + k;
      if (v.files) { walk(v, p); continue; }
      if (!p.startsWith('/dist/') || v.unpacked) continue;
      const out = path.join(workDir, p.slice(1).split('/').join(path.sep));
      fs.mkdirSync(path.dirname(out), { recursive: true });
      const buf = Buffer.alloc(v.size);
      fs.readSync(fd, buf, 0, v.size, base + Number(v.offset));
      fs.writeFileSync(out, buf); n++;
    }
  })(header, '');
  fs.closeSync(fd);
  return n;
}

function applyShell(workDir) {
  let ok = 0, miss = 0;
  for (const [file, from, to, all] of SHELL_RULES) {
    const p = path.join(workDir, 'dist', file.split('/').join(path.sep));
    if (!fs.existsSync(p)) { miss++; continue; }
    let src = fs.readFileSync(p, 'utf8');
    if (!src.includes(from)) { miss++; continue; }
    src = all ? src.split(from).join(to) : src.replace(from, to);
    fs.writeFileSync(p, src);
    ok++;
  }
  return { ok, miss };
}

function applyInject(workDir) {
  const mainPath = path.join(workDir, 'dist', 'main.js');
  let src = fs.readFileSync(mainPath, 'utf8');
  if (src.includes(INJECT.MARK)) return 'exists';
  if (!src.includes(INJECT.ANCHOR)) return 'no-anchor';
  src = src.replace(INJECT.ANCHOR, INJECT.HOOK + INJECT.ANCHOR);
  fs.writeFileSync(mainPath, src);
  return 'ok';
}

function packAsar(origPath, workDir, outPath) {
  const { fd, header: origHeader, base } = readAsarHeader(origPath);
  const datas = [];
  let cursor = 0;

  function buildNode(origNode, relPath) {
    if (origNode.files) {
      const out = { files: {} };
      for (const [name, child] of Object.entries(origNode.files)) {
        out.files[name] = buildNode(child, relPath + '/' + name);
      }
      if (relPath === '/dist') {
        const dir = path.join(workDir, 'dist');
        for (const name of fs.readdirSync(dir)) {
          if (out.files[name]) continue;
          const fp = path.join(dir, name);
          if (!fs.statSync(fp).isFile()) continue;
          const buf = fs.readFileSync(fp);
          out.files[name] = { size: buf.length, offset: String(cursor), integrity: integrityOf(buf) };
          datas.push(buf); cursor += buf.length;
        }
      }
      return out;
    }
    if (origNode.unpacked) return JSON.parse(JSON.stringify(origNode));
    const local = path.join(workDir, relPath.slice(1).split('/').join(path.sep));
    let buf;
    if (relPath.startsWith('/dist/') && fs.existsSync(local)) {
      buf = fs.readFileSync(local);
    } else {
      buf = Buffer.alloc(origNode.size);
      fs.readSync(fd, buf, 0, origNode.size, base + Number(origNode.offset));
    }
    const node = { size: buf.length, offset: String(cursor), integrity: integrityOf(buf) };
    if (origNode.executable) node.executable = true;
    datas.push(buf); cursor += buf.length;
    return node;
  }

  const header = buildNode(origHeader, '');
  fs.closeSync(fd);

  const json = Buffer.from(JSON.stringify(header), 'utf8');
  const pad = (4 - (json.length % 4)) % 4;
  const payload = Buffer.concat([Buffer.alloc(4), json, Buffer.alloc(pad)]);
  payload.writeUInt32LE(json.length, 0);
  const headerBuf = Buffer.concat([Buffer.alloc(4), payload]);
  headerBuf.writeUInt32LE(payload.length, 0);
  const sizeBuf = Buffer.alloc(8);
  sizeBuf.writeUInt32LE(4, 0);
  sizeBuf.writeUInt32LE(headerBuf.length, 4);

  const out = fs.openSync(outPath, 'w');
  fs.writeSync(out, sizeBuf);
  fs.writeSync(out, headerBuf);
  for (const d of datas) fs.writeSync(out, d);
  fs.closeSync(out);

  // 逐文件校验新包完整性
  const v = readAsarHeader(outPath);
  let bad = 0;
  (function verify(n, p) {
    for (const [k, val] of Object.entries(n.files || {})) {
      const cp = p + '/' + k;
      if (val.files) { verify(val, cp); continue; }
      if (val.unpacked) continue;
      const buf = Buffer.alloc(val.size);
      fs.readSync(v.fd, buf, 0, val.size, v.base + Number(val.offset));
      if (crypto.createHash('sha256').update(buf).digest('hex') !== val.integrity.hash) { bad++; console.log('    校验失败:', cp); }
    }
  })(v.header, '');
  fs.closeSync(v.fd);
  if (bad) throw new Error('新包完整性校验失败（' + bad + ' 个文件），已中止安装，原文件未改动。');
}

async function restore(install) {
  console.log('\n== 还原原版 ==');
  const resDir = path.dirname(install.asar);
  const baks = fs.readdirSync(resDir)
    .filter((f) => /^app\.asar\.bak-\d+$/.test(f))
    .sort();
  if (!baks.length) {
    console.log('[!] 没有找到备份文件（app.asar.bak-时间戳）。');
    console.log('    可以重新安装官方安装包来恢复原版。');
    return;
  }
  const latest = baks[baks.length - 1];
  await waitQuit();
  fs.copyFileSync(path.join(resDir, latest), install.asar);
  console.log('\n[OK] 已还原为备份版本:', latest);
  console.log('     现在可以启动 Antigravity。');
}

async function patch(install) {
  await waitQuit();

  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), 'agy-cn-'));
  try {
    console.log('\n[1/5] 解包应用文件...');
    const n = extractDist(install.asar, workDir);
    console.log('      解包 ' + n + ' 个文件');

    console.log('[2/5] 汉化菜单 / 托盘 / 系统对话框...');
    const { ok, miss } = applyShell(workDir);
    console.log('      替换 ' + ok + ' 处' + (miss ? '（' + miss + ' 处未匹配，可能是版本差异，不影响其余汉化）' : ''));

    console.log('[3/5] 注入界面翻译引擎...');
    const inj = applyInject(workDir);
    if (inj === 'no-anchor') {
      console.log('      [!] 当前应用版本结构有变化，界面翻译注入失败。');
      console.log('          菜单等外壳仍会汉化；请到项目 Issues 反馈此版本。');
    } else {
      fs.writeFileSync(path.join(workDir, 'dist', 'zh_translator.js'), TRANSLATOR_CODE);
      console.log('      完成（词典 ' + (TRANSLATOR_CODE.length / 1024).toFixed(0) + 'KB）');
    }

    console.log('[4/5] 重新打包并校验...');
    const newAsar = path.join(workDir, 'app.asar.new');
    packAsar(install.asar, workDir, newAsar);
    console.log('      校验通过 (' + (fs.statSync(newAsar).size / 1048576).toFixed(1) + 'MB)');

    console.log('[5/5] 安装汉化文件...');
    await waitQuit();
    const bak = install.asar + '.bak-' + Date.now();
    fs.copyFileSync(install.asar, bak);
    fs.copyFileSync(newAsar, install.asar);
    console.log('      原版已备份: ' + path.basename(bak));

    console.log('\n========================================');
    console.log('  汉化完成！');
    console.log('  想恢复原版时，再次运行本程序并加参数 --restore');
    console.log('========================================');

    const exe = path.join(install.dir, 'Antigravity.exe');
    if (fs.existsSync(exe)) {
      const a = await ask('\n按回车键立即启动 Antigravity，输入 q 回车退出: ');
      if (a.trim().toLowerCase() !== 'q') {
        spawn(exe, { detached: true, stdio: 'ignore' }).unref();
      }
    }
  } finally {
    fs.rmSync(workDir, { recursive: true, force: true });
  }
}

(async () => {
  try { execSync('chcp 65001', { stdio: 'ignore' }); } catch {}
  console.log('========================================');
  console.log('  Antigravity 一键汉化补丁');
  console.log('  项目: github.com/KeanuReeves007/antigravity-cn');
  console.log('========================================');

  try {
    const install = findInstall();
    if (!install) {
      console.log('\n[!] 未找到 Antigravity 安装目录。');
      console.log('    请先安装官方 Antigravity 桌面版（默认安装路径）。');
      await ask('\n按回车键退出...');
      rl.close();
      return;
    }
    console.log('\n安装目录: ' + install.dir);

    if (process.argv.includes('--restore')) await restore(install);
    else await patch(install);
  } catch (e) {
    console.log('\n[出错] ' + (e && e.message ? e.message : e));
    console.log('如反复出错，请带截图到项目 Issues 反馈。');
    console.log('恢复原版：运行本程序加参数 --restore，或重装官方安装包。');
    try { await ask('\n按回车键退出...'); } catch {}
  }
  rl.close();
})();