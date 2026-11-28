// 重新打包 app.asar：保留原始文件树与 unpacked 标记，dist 内容取自汉化后的解包目录，
// 重算所有文件的 SHA256 integrity。输出 patch/app.asar.new。
// 用法: node patch/pack_asar.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, '..');
const ORIG = path.join(ROOT, 'backup', 'app.asar.orig');
const EXTRACTED = path.join(ROOT, 'antigravity_extracted');
const OUT = path.join(ROOT, 'patch', 'app.asar.new');
const BLOCK = 4194304;

const fd = fs.openSync(ORIG, 'r');
const b = Buffer.alloc(16); fs.readSync(fd, b, 0, 16, 0);
const headerBufLen = b.readUInt32LE(4);
const jsonLen = b.readUInt32LE(12);
const jb = Buffer.alloc(jsonLen); fs.readSync(fd, jb, 0, jsonLen, 16);
const origHeader = JSON.parse(jb.toString('utf8'));
const base = 8 + headerBufLen;

function integrityOf(buf) {
  const blocks = [];
  for (let i = 0; i < buf.length; i += BLOCK) {
    blocks.push(crypto.createHash('sha256').update(buf.slice(i, i + BLOCK)).digest('hex'));
  }
  if (!blocks.length) blocks.push(crypto.createHash('sha256').update(buf).digest('hex'));
  return { algorithm: 'SHA256', hash: crypto.createHash('sha256').update(buf).digest('hex'), blockSize: BLOCK, blocks };
}

const datas = [];
let cursor = 0;
let replaced = 0, kept = 0, unpacked = 0, added = 0;

function buildNode(origNode, relPath) {
  if (origNode.files) {
    const out = { files: {} };
    for (const [name, child] of Object.entries(origNode.files)) {
      out.files[name] = buildNode(child, relPath + '/' + name);
    }
    // 新增文件（仅 dist 目录下的新文件，如 zh_translator.js）
    if (relPath === '/dist') {
      const dir = path.join(EXTRACTED, 'dist');
      for (const name of fs.readdirSync(dir)) {
        if (out.files[name]) continue;
        const fp = path.join(dir, name);
        if (!fs.statSync(fp).isFile()) continue;
        const buf = fs.readFileSync(fp);
        out.files[name] = { size: buf.length, offset: String(cursor), integrity: integrityOf(buf) };
        datas.push(buf); cursor += buf.length; added++;
      }
    }
    return out;
  }
  if (origNode.unpacked) { unpacked++; return JSON.parse(JSON.stringify(origNode)); }
  const local = path.join(EXTRACTED, relPath.replace(/^\//, '').replace(/\//g, path.sep));
  let buf;
  if (relPath.startsWith('/dist/') && fs.existsSync(local)) {
    buf = fs.readFileSync(local); replaced++;
  } else {
    buf = Buffer.alloc(origNode.size);
    fs.readSync(fd, buf, 0, origNode.size, base + Number(origNode.offset));
    kept++;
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

const out = fs.openSync(OUT, 'w');
fs.writeSync(out, sizeBuf);
fs.writeSync(out, headerBuf);
for (const d of datas) fs.writeSync(out, d);
fs.closeSync(out);
console.log(`replaced: ${replaced}, kept: ${kept}, unpacked: ${unpacked}, added: ${added}`);
console.log('输出:', OUT, (fs.statSync(OUT).size / 1048576).toFixed(2) + 'MB');

// ---- 验证：重新读取新 asar，逐文件比对 ----
const fd2 = fs.openSync(OUT, 'r');
const b2 = Buffer.alloc(16); fs.readSync(fd2, b2, 0, 16, 0);
const jl2 = b2.readUInt32LE(12);
const jb2 = Buffer.alloc(jl2); fs.readSync(fd2, jb2, 0, jl2, 16);
const h2 = JSON.parse(jb2.toString('utf8'));
const base2 = 8 + b2.readUInt32LE(4);
let checked = 0, bad = 0;
(function verify(n, p) {
  for (const [k, v] of Object.entries(n.files || {})) {
    const cp = p + '/' + k;
    if (v.files) { verify(v, cp); continue; }
    if (v.unpacked) continue;
    const buf = Buffer.alloc(v.size);
    fs.readSync(fd2, buf, 0, v.size, base2 + Number(v.offset));
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    if (hash !== v.integrity.hash) { bad++; console.log('HASH MISMATCH:', cp); }
    const local = path.join(EXTRACTED, cp.replace(/^\//, '').replace(/\//g, path.sep));
    if (cp.startsWith('/dist/') && fs.existsSync(local)) {
      if (!buf.equals(fs.readFileSync(local))) { bad++; console.log('CONTENT MISMATCH:', cp); }
    }
    checked++;
  }
})(h2, '');
fs.closeSync(fd2);
console.log(`验证: ${checked} 个文件, 错误 ${bad}`);
if (bad) process.exit(1);