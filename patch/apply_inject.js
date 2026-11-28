// 向解包后的 dist/main.js 注入汉化钩子：强制中文 locale + 向 Hub 页面注入翻译引擎。
// 用法: node patch/apply_inject.js
const fs = require('fs');
const path = require('path');

const MARK = '// === AGY-ZH 汉化补丁开始 ===';

const HOOK = `${MARK}
electron_1.app.commandLine.appendSwitch('lang', 'zh-CN');
try {
    const zhTranslatorPath = path.join(__dirname, 'zh_translator.js');
    const zhIsHubFrame = (url) => {
        try {
            const u = new URL(url);
            if (u.hostname !== '127.0.0.1' && u.hostname !== 'localhost' && u.hostname !== '[::1]') return false;
            const port = Number(u.port || (u.protocol === 'https:' ? 443 : 80));
            const lsPort = typeof languageServer_1.getLsPort === 'function' ? languageServer_1.getLsPort() : 0;
            const activePort = typeof authBootstrap_1.getActiveLsPort === 'function' ? authBootstrap_1.getActiveLsPort() : 0;
            return (lsPort > 0 && port === lsPort) || (activePort > 0 && port === activePort);
        } catch { return false; }
    };
    electron_1.app.on('web-contents-created', (_zhEvent, zhWc) => {
        zhWc.on('did-frame-finish-load', (_zhEv, _zhIsMain, zhProcId, zhRoutingId) => {
            try {
                const zhFrame = electron_1.webFrameMain.fromId(zhProcId, zhRoutingId);
                if (!zhFrame || zhFrame.detached || !zhIsHubFrame(zhFrame.url)) return;
                const zhCode = fs.readFileSync(zhTranslatorPath, 'utf8');
                zhFrame.executeJavaScript(zhCode).catch(() => undefined);
            } catch { /* 汉化注入失败不影响原功能 */ }
        });
    });
} catch { /* 汉化补丁加载失败不影响原功能 */ }
// === AGY-ZH 汉化补丁结束 ===
`;

const ANCHOR = 'const gotTheLock = electron_1.app.requestSingleInstanceLock();';

module.exports = { MARK, HOOK, ANCHOR };

if (require.main === module) {
    const MAIN = path.join(__dirname, '..', 'antigravity_extracted', 'dist', 'main.js');
    let src = fs.readFileSync(MAIN, 'utf8');
    if (src.includes(MARK)) { console.log('注入钩子已存在，跳过'); process.exit(0); }
    if (!src.includes(ANCHOR)) { console.error('找不到注入锚点'); process.exit(1); }
    src = src.replace(ANCHOR, HOOK + ANCHOR);
    fs.writeFileSync(MAIN, src);
    console.log('注入完成');
}