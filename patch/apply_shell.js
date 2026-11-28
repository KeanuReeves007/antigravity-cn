// Antigravity 桌面版外壳汉化补丁。对解包后的 dist 文件做精确字符串替换。
// 用法: node patch/apply_shell.js   (在包含 antigravity_extracted/ 的目录下运行)
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..', 'antigravity_extracted', 'dist');

// [相对文件, 原文, 译文, 是否替换全部(默认false只替换第一处)]
const R = [
  // ---- main.js: 托盘 / 对话框 ----
  ['main.js', "label: 'New Window',", "label: '新建窗口',"],
  ['main.js', "label: 'No agents running',", "label: '没有智能体在运行',"],
  ['main.js', 'label: `Open ${electron_1.app.getName()}`,', 'label: `打开 ${electron_1.app.getName()}`,'],
  ['main.js', "label: 'Quit',", "label: '退出',"],
  ['main.js', "showErrorBox('Binary not found', msg)", "showErrorBox('未找到二进制文件', msg)"],
  ['main.js', 'const msg = `language_server binary not found at:\\n${languageServer_1.LS_BINARY}\\n\\nPlease build set a valid location.`;',
    'const msg = `未找到 language_server 二进制文件：\\n${languageServer_1.LS_BINARY}\\n\\n请设置有效的文件位置。`;'],
  ['main.js', "title: 'WSL distro not found',", "title: '未找到 WSL 发行版',"],
  ['main.js', 'message: `The WSL distro "${WSL_DISTRO}" is no longer installed.`,', 'message: `WSL 发行版 "${WSL_DISTRO}" 已不再安装。`,'],
  ['main.js', "detail: 'Antigravity opened on Windows instead.',", "detail: 'Antigravity 已改为在 Windows 上打开。',"],
  ['main.js', "showErrorBox('WSL setup failed', msg)", "showErrorBox('WSL 配置失败', msg)"],
  ['main.js', 'const msg = `Failed to install the server into WSL distro "${WSL_DISTRO}":\\n${err.message}`;',
    'const msg = `无法将服务器安装到 WSL 发行版 "${WSL_DISTRO}"：\\n${err.message}`;'],
  ['main.js', "showErrorBox('Startup failed', msg)", "showErrorBox('启动失败', msg)"],
  ['main.js', "buttons: ['Cancel', 'Quit'],", "buttons: ['取消', '退出'],"],
  ['main.js', "title: 'Confirm Quit',", "title: '确认退出',"],
  ['main.js', "message: 'Are you sure you want to quit?',", "message: '确定要退出吗？',"],
  ['main.js', "detail: 'There may be agents or background tasks running.',", "detail: '可能仍有智能体或后台任务在运行。',"],

  // ---- tray.js ----
  ['tray.js', "countItem.label =\n                (count > 0 ? `${count}` : 'No') +\n                    ' agent' +\n                    (count === 1 ? '' : 's') +\n                    ' running';",
    "countItem.label = count > 0 ? `${count} 个智能体运行中` : '没有智能体运行';"],

  // ---- menu.js ----
  ['menu.js', "const viewMenuItem = appMenu.items?.find((item) => item.label === 'View');",
    "const viewMenuItem = appMenu.items?.find((item) => item.label === 'View' || item.label === '视图');"],
  ['menu.js', "label: item.label || 'Actual Size',", "label: '实际大小',"],
  ['menu.js', "label: item.label || 'Zoom In',", "label: '放大',"],
  ['menu.js', "label: 'Zoom In',", "label: '放大',"],
  ['menu.js', "label: item.label || 'Zoom Out',", "label: '缩小',"],
  ['menu.js', "label: 'New Window',", "label: '新建窗口',"],
  ['menu.js', "label: 'Docs',", "label: '文档',"],
  ['menu.js', "return { label: 'Connect to WSL', submenu };", "return { label: '连接到 WSL', submenu };"],
  ['menu.js', "return { label: 'Reopen Locally', click: () => relaunchWithWslDistro('') };",
    "return { label: '在本地重新打开', click: () => relaunchWithWslDistro('') };"],
  ['menu.js', "const submenuItem = appMenu.items.find((item) => item.label === submenuLabel);",
    "const zhLabel = { File: '文件', Edit: '编辑', View: '视图', Window: '窗口', Help: '帮助' }[submenuLabel];\n    const submenuItem = appMenu.items.find((item) => item.label === submenuLabel || item.label === zhLabel);"],

  // ---- updater.js ----
  ['updater.js', 'MenuUpdateStep["CheckForUpdates"] = "Check for Updates";', 'MenuUpdateStep["CheckForUpdates"] = "检查更新";'],
  ['updater.js', 'MenuUpdateStep["CheckingForUpdates"] = "Checking for Updates...";', 'MenuUpdateStep["CheckingForUpdates"] = "正在检查更新...";'],
  ['updater.js', 'MenuUpdateStep["DownloadingUpdate"] = "Downloading Update...";', 'MenuUpdateStep["DownloadingUpdate"] = "正在下载更新...";'],
  ['updater.js', 'MenuUpdateStep["RestartToUpdate"] = "Restart to Update";', 'MenuUpdateStep["RestartToUpdate"] = "重启以更新";'],
  ['updater.js', "title: 'Check for Updates',", "title: '检查更新',"],
  ['updater.js', "message: 'No updates available',", "message: '暂无可用更新',"],
  ['updater.js', "buttons: ['OK'],", "buttons: ['确定'],"],

  // ---- ipcHandlers.js ----
  ['ipcHandlers.js', "showErrorBox('Cannot open folder', t.error)", "showErrorBox('无法打开文件夹', t.error)"],
  ['ipcHandlers.js', "message: 'Folder is on the Windows filesystem',", "message: '文件夹位于 Windows 文件系统上',"],
  ['ipcHandlers.js', "title: 'Open workspace',", "title: '打开工作区',"],
  ['ipcHandlers.js', "title: 'Open workspaces',", "title: '打开工作区',"],
  ['ipcHandlers.js', "title: 'Select Download Folder',", "title: '选择下载文件夹',"],

  // ---- deviceChooser.js ----
  ['deviceChooser.js', "hid: 'HID device',", "hid: 'HID 设备',"],
  ['deviceChooser.js', "usb: 'USB device',", "usb: 'USB 设备',"],
  ['deviceChooser.js', "serial: 'serial port',", "serial: '串口',"],
  ['deviceChooser.js', "'Unknown device'", "'未知设备'", true],
  ['deviceChooser.js', "title: 'Connect a device',", "title: '连接设备',"],
  ['deviceChooser.js', 'message: `${origin} wants to connect to a ${KIND_NOUNS[kind]}`,', 'message: `${origin} 想要连接${KIND_NOUNS[kind]}`,'],
  ['deviceChooser.js', "'Select a device:'", "'选择设备：'"],
  ['deviceChooser.js', "'No compatible devices found.'", "'未找到兼容设备。'"],
  ['deviceChooser.js', "...snapshot.map(({ label }) => label), 'Cancel']", "...snapshot.map(({ label }) => label), '取消']"],

  // ---- webauthn.js ----
  ['webauthn.js', "title: 'Choose a Passkey',", "title: '选择通行密钥',"],
  ['webauthn.js', 'message: `Sign in to ${rpLabel}`,', 'message: `登录 ${rpLabel}`,'],
  ['webauthn.js', "detail: 'Select a passkey account to continue:',", "detail: '选择一个通行密钥账户以继续：',"],
  ['webauthn.js', "...accountLabels, 'Cancel']", "...accountLabels, '取消']"],

  // ---- webviewPopupSecurity.js ----
  ['webviewPopupSecurity.js', "label: 'Connection info…',", "label: '连接信息…',"],
  ['webviewPopupSecurity.js', "title: 'Connection info',", "title: '连接信息',"],
  ['webviewPopupSecurity.js', "buttons: ['OK'],", "buttons: ['确定'],"],
  ['webviewPopupSecurity.js', "(state.url || 'This page')", "(state.url || '此页面')"],

  // ---- ideInstall/wizardHtml.js ----
  ['ideInstall/wizardHtml.js', '<title>Welcome to Antigravity', '<title>欢迎使用 Antigravity'],
  ['ideInstall/wizardHtml.js', '>Setting up…<', '>正在准备…<'],
  ['ideInstall/wizardHtml.js', '<h1>Welcome to the new Antigravity!</h1>', '<h1>欢迎使用全新 Antigravity！</h1>'],
  ['ideInstall/wizardHtml.js', "Antigravity has been redesigned to put agents first with new capabilities. If you'd still like a code editor, you can download it as a separate app named <b>Antigravity IDE</b>.",
    'Antigravity 已重新设计，以智能体为核心并带来全新能力。如果您仍需要代码编辑器，可以将其作为名为 <b>Antigravity IDE</b> 的独立应用下载。'],
  ['ideInstall/wizardHtml.js', '<span>Download the Antigravity IDE</span>', '<span>下载 Antigravity IDE</span>'],
  ['ideInstall/wizardHtml.js', '>Explore the new Antigravity</button>', '>探索全新 Antigravity</button>'],
  ['ideInstall/wizardHtml.js', 'alt="Antigravity Icon"', 'alt="Antigravity 图标"'],

  // ---- remote/disconnectedPage.js ----
  ['remote/disconnectedPage.js', "reconnect: 'Reconnect',", "reconnect: '重新连接',"],
  ['remote/disconnectedPage.js', "stop: 'Stop Server',", "stop: '停止服务器',"],
  ['remote/disconnectedPage.js', "close: 'Close',", "close: '关闭',"],
  ['remote/disconnectedPage.js', "? 'Restarting…'", "? '正在重启…'"],
  ['remote/disconnectedPage.js', "? 'Reconnecting…'", "? '正在重新连接…'"],
  ['remote/disconnectedPage.js', ": 'Disconnected';", ": '已断开连接';"],
  ['remote/disconnectedPage.js', '? `Restarting the Antigravity server on ${host}…`', '? `正在重启 ${host} 上的 Antigravity 服务器…`'],
  ['remote/disconnectedPage.js', '? `Reconnecting to ${host}…`', '? `正在重新连接 ${host}…`'],
  ['remote/disconnectedPage.js', ': `Disconnected from ${host}`;', ': `与 ${host} 的连接已断开`;'],
  ['remote/disconnectedPage.js', "? 'This window opens it again once it has started.'", "? '服务器启动后，此窗口会自动重新打开。'"],
  ['remote/disconnectedPage.js', '? `Its server on ${host} stopped, and its agents with it.`', '? `${host} 上的服务器已停止，其智能体也随之停止。`'],
  ['remote/disconnectedPage.js', ': `Agents keep running on ${host}.`', ': `智能体仍在 ${host} 上运行。`'],
  ['remote/disconnectedPage.js', '? `Its agents on ${host} stopped with it.`', '? `${host} 上的智能体已随之停止。`'],
  ['remote/disconnectedPage.js', ': `Agents keep running on ${host} unless its server stopped.`;', ': `除非服务器已停止，否则智能体仍在 ${host} 上运行。`;'],

  // ---- wsl.js ----
  ['wsl.js', "'Downloading the Antigravity binary\\u2026'", "'正在下载 Antigravity 二进制文件\\u2026'"],

  // ---- cablev2.js: 通行密钥页 ----
  ['cablev2.js', '<title>Passkeys</title>', '<title>通行密钥</title>'],
  ['cablev2.js', '<h1 class="sheet-title">Passkeys</h1>', '<h1 class="sheet-title">通行密钥</h1>'],
  ['cablev2.js', '<p class="mechanism-header">Use your phone or tablet</p>', '<p class="mechanism-header">使用您的手机或平板电脑</p>'],
  ['cablev2.js', 'Scan this QR code with the camera on the device that has your passkey for ${safeRpId}',
    '请用存有 ${safeRpId} 通行密钥的设备相机扫描此二维码'],
  ['cablev2.js', '>Cancel</button>', '>取消</button>'],
  ['cablev2.js', "'Connecting to your device…'", "'正在连接您的设备…'"],
  ['cablev2.js', "'Verify on your device to continue…'", "'在您的设备上验证以继续…'"],

  // ---- remote/remoteManager.js ----
  ['remote/remoteManager.js', "title: 'Choose an SSH config file',", "title: '选择 SSH 配置文件',"],
  ['remote/remoteManager.js', "title: 'Choose another SSH config file',", "title: '选择其他 SSH 配置文件',"],
  ['remote/remoteManager.js', "buttons: ['Choose Another File…', 'Cancel'],", "buttons: ['选择其他文件…', '取消'],"],
  ['remote/remoteManager.js', "message: `${name} can't be the SSH config file`,", "message: `${name} 不能作为 SSH 配置文件`,"],
  ['remote/remoteManager.js', "title: 'SSH connection failed',", "title: 'SSH 连接失败',"],
  ['remote/remoteManager.js', "title: 'Could not restart the SSH server',", "title: '无法重启 SSH 服务器',"],
  ['remote/remoteManager.js', 'message: `${entry.label} still runs Antigravity server ${running}.`,', 'message: `${entry.label} 仍在运行 Antigravity 服务器 ${running}。`,'],
  ['remote/remoteManager.js', "buttons: ['Stop Server', 'Cancel'],", "buttons: ['停止服务器', '取消'],"],
  ['remote/remoteManager.js', "title: 'Stop SSH server',", "title: '停止 SSH 服务器',", true],
  ['remote/remoteManager.js', 'message: `Stop the Antigravity server on ${entry.label}?`,', 'message: `停止 ${entry.label} 上的 Antigravity 服务器？`,'],
  ['remote/remoteManager.js', "detail: 'Agents running on this host will stop and its window will close. ' +\n                        'The server starts again the next time you connect.',",
    "detail: '此主机上运行的智能体将停止，其窗口将关闭。' +\n                        '下次连接时服务器会再次启动。',"],
  ['remote/remoteManager.js', 'message: `Not connected to ${label}`,', 'message: `未连接到 ${label}`,'],
  ['remote/remoteManager.js', "detail: 'Reconnect first, then stop its server.',", "detail: '请先重新连接，再停止其服务器。',"],
  ['remote/remoteManager.js', "buttons: ['Allow', \"Don't Allow\"],", "buttons: ['允许', '不允许'],"],
  ['remote/remoteManager.js', "title: 'Microphone access',", "title: '麦克风访问',"],
  ['remote/remoteManager.js', 'message: `Allow ${label} to use your microphone?`,', 'message: `允许 ${label} 使用您的麦克风？`,'],
  ['remote/remoteManager.js', "detail: `The page in this window comes from ${label}. If you allow it, that ` +\n                \"host can use this computer's microphone for voice whenever one of \" +\n                'its windows is open. Antigravity asks again after you quit it.',",
    "detail: `此窗口中的页面来自 ${label}。如果允许，该` +\n                '主机可以在其任一窗口打开时随时使用此计算机的麦克风进行语音。' +\n                '退出 Antigravity 后会再次询问。',"],
  ['remote/remoteManager.js', "buttons: ['Sign In', 'Cancel'],", "buttons: ['登录', '取消'],"],
  ['remote/remoteManager.js', "title: 'Sign in',", "title: '登录',", true],
  ['remote/remoteManager.js', 'message: `Sign in to your organization for ${entry.label}?`,', 'message: `为 ${entry.label} 登录您的组织？`,'],
  ['remote/remoteManager.js', "detail: 'Continue only if you just chose to sign in with your organization ' +\n                `in this window. ${entry.label} will get access to your ` +\n                \"organization's Google Cloud account.\\n\" +",
    "detail: '仅当您刚刚选择在此窗口中登录组织时才继续。' +\n                `${entry.label} 将获得访问您` +\n                '组织 Google Cloud 账户的权限。\\n' +"],
  ['remote/remoteManager.js', '? `Workforce pool: ${names[1]}  Provider: ${names[2]}`', '? `Workforce 池：${names[1]}  提供方：${names[2]}`'],
  ['remote/remoteManager.js', ': `Identity provider: ${provider}`),', ': `身份提供方：${provider}`),'],
  ['remote/remoteManager.js', "buttons: ['Continue', 'Cancel'],", "buttons: ['继续', '取消'],"],
  ['remote/remoteManager.js', 'message: `Finish this sign-in on ${entry.label}?`,', 'message: `在 ${entry.label} 上完成此登录？`,'],
  ['remote/remoteManager.js', "detail: `Continue only if you just chose to sign in from the ${entry.label} ` +\n                'window. Your browser opens the sign-in page; once you sign in, ' +\n                `${entry.label} gets access to that account.\\n` +",
    "detail: `仅当您刚刚选择从 ${entry.label} ` +\n                '窗口登录时才继续。浏览器将打开登录页面；登录后，' +\n                `${entry.label} 将获得该账户的访问权限。\\n` +"],
  ['remote/remoteManager.js', '`Sign-in page: ${(0, types_1.sanitizeRemoteText)(new URL(origin).host, 200)}`,', '`登录页面：${(0, types_1.sanitizeRemoteText)(new URL(origin).host, 200)}`,'],
  ['remote/remoteManager.js', "buttons: ['Take Over', 'Cancel'],", "buttons: ['接管', '取消'],"],
  ['remote/remoteManager.js', "title: 'Shared home directory',", "title: '共享主目录',"],
  ['remote/remoteManager.js', "? `This window's Antigravity server runs on ${host}, another machine that shares your home directory.`",
    "? `此窗口的 Antigravity 服务器运行在 ${host} 上，那是另一台共享您主目录的机器。`"],
  ['remote/remoteManager.js', '? `Your Antigravity server runs on ${host}, another machine that shares your home directory.`',
    '? `您的 Antigravity 服务器运行在 ${host} 上，那是另一台共享您主目录的机器。`'],
  ['remote/remoteManager.js', ': `${host}, another machine that shares your home directory, started your Antigravity server.`,',
    ': `${host}（另一台共享您主目录的机器）启动了您的 Antigravity 服务器。`,'],
  ['remote/remoteManager.js', '? `${label} reached ${here} this time. Cancel and reconnect to try again for ${host}, or take over to stop the server on ${host}, and its agents, and run it on ${here} instead.`',
    '? `${label} 这次连接到了 ${here}。取消并重新连接以再次尝试 ${host}，或接管以停止 ${host} 上的服务器及其智能体，改为在 ${here} 上运行。`'],
  ['remote/remoteManager.js', '? `${label} reached ${here}. Take over to stop the server on ${host}, and its agents, and run it on ${here} instead. To keep it running, connect to ${host}.`',
    '? `${label} 连接到了 ${here}。接管将停止 ${host} 上的服务器及其智能体，改为在 ${here} 上运行。若要让它继续运行，请连接到 ${host}。`'],
  ['remote/remoteManager.js', ': `${label} reached ${here}. Take over only if that server no longer runs, for example if ${host} was shut down or replaced: if it still runs, both servers would write the same files. To check, connect to ${host}.`,',
    ': `${label} 连接到了 ${here}。仅当该服务器已不再运行时才接管（例如 ${host} 已关机或被替换）：若它仍在运行，两个服务器会写入相同的文件。要确认，请连接到 ${host}。`,'],
  ['remote/remoteManager.js', "buttons: ['Restart', 'Later'],", "buttons: ['重启', '稍后'],"],
  ['remote/remoteManager.js', "title: 'Restart SSH server',", "title: '重启 SSH 服务器',"],
  ['remote/remoteManager.js', 'message: `${label} is running server ${running}; this app is ${expected}. Restart the server now?`,',
    'message: `${label} 正在运行服务器 ${running}；本应用为 ${expected}。立即重启服务器？`,'],
  ['remote/remoteManager.js', "const what = terminals === 0 ? 'agent or task' : 'agent, task or terminal';",
    "const what = terminals === 0 ? '智能体或任务' : '智能体、任务或终端';"],
  ['remote/remoteManager.js', "detail: `Any ${what} still running on it stops. The server starts again with this app's version.`,",
    "detail: `其上仍在运行的${what}将停止。服务器将以本应用的版本重新启动。`,"],

  // ---- remote/sshArgs.js ----
  ['remote/sshArgs.js', "'Invalid SSH config file.'", "'SSH 配置文件无效。'"],
  ['remote/sshArgs.js', "'Antigravity needs a Linux host on x64 or arm64 with glibc 2.26 or newer.'",
    "'Antigravity 需要 x64 或 arm64 架构、glibc 2.26 或更高版本的 Linux 主机。'"],
  ['remote/sshArgs.js', "'SSH authentication failed. Check your password, code or keys, then try again.'",
    "'SSH 认证失败。请检查密码、验证码或密钥后重试。'"],
  ['remote/sshArgs.js', "'SSH authentication failed. Click Reconnect to sign in again.'",
    "'SSH 认证失败。点击“重新连接”再次登录。'"],
  ['remote/sshArgs.js', "'SSH port forwarding failed. Make sure the server allows TCP forwarding (AllowTcpForwarding) for your account, then try again.'",
    "'SSH 端口转发失败。请确保服务器允许您账户的 TCP 转发（AllowTcpForwarding），然后重试。'"],
  ['remote/sshArgs.js', "'Another host that shares your home directory runs the Antigravity server. Connect to that host, or connect again and choose Take Over.'",
    "'另一台共享您主目录的主机正在运行 Antigravity 服务器。请连接到该主机，或重新连接并选择“接管”。'"],
  ['remote/sshArgs.js', "'The Antigravity server on the SSH host stopped. Reconnect to start it again.'",
    "'SSH 主机上的 Antigravity 服务器已停止。重新连接以再次启动。'"],
  ['remote/sshArgs.js', "'The SSH connection closed. Check your network connection, then reconnect.'",
    "'SSH 连接已关闭。请检查网络连接后重新连接。'"],
  ['remote/sshArgs.js', "'The connection was cancelled.'", "'连接已取消。'"],

  // ---- remote/sshErrorText.js ----
  ['remote/sshErrorText.js', "'The connection was closed before it finished.'", "'连接在完成前已关闭。'"],
  ['remote/sshErrorText.js', "return `Windows SSH hosts aren't supported yet. ${sshArgs_1.LINUX_HOST_NEEDED}`;",
    "return `暂不支持 Windows SSH 主机。${sshArgs_1.LINUX_HOST_NEEDED}`;"],
  ['remote/sshErrorText.js', 'return pointsToLog ? `${text}\\nLogs: ${logPath()}` : text;', 'return pointsToLog ? `${text}\\n日志：${logPath()}` : text;'],

  // ---- remote/sshPrompts.js（只译显示文本，不动用于匹配 ssh 输出的前缀）----
  ['remote/sshPrompts.js', "const TOUCH_TITLE = 'Touch your security key';", "const TOUCH_TITLE = '请触摸您的安全密钥';"],
  ['remote/sshPrompts.js', "(who) => (isAccount(who) ? ['Password', who] : undefined),", "(who) => (isAccount(who) ? ['密码', who] : undefined),"],
  ['remote/sshPrompts.js', "(who) => (isAccount(who) ? ['Current password', who] : undefined),", "(who) => (isAccount(who) ? ['当前密码', who] : undefined),"],
  ['remote/sshPrompts.js', "(who) => (isAccount(who) ? ['New password', who] : undefined),", "(who) => (isAccount(who) ? ['新密码', who] : undefined),"],
  ['remote/sshPrompts.js', "(who) => (isAccount(who) ? ['Confirm new password', who] : undefined),", "(who) => (isAccount(who) ? ['确认新密码', who] : undefined),"],
  ['remote/sshPrompts.js', "(key) => ['Passphrase', baseName(key)]", "(key) => ['密钥口令', baseName(key)]"],
  ['remote/sshPrompts.js', "return 'Accept updated host keys?';", "return '接受更新后的主机密钥？';"],
  ['remote/sshPrompts.js', '? `Trust ${hostName(host.split(\' (\')[0])}?`', '? `信任 ${hostName(host.split(\' (\')[0])}？`'],
  ['remote/sshPrompts.js', '? `Connect to ${hostName(host)} anyway?`', '? `仍要连接到 ${hostName(host)}？`'],
  ['remote/sshPrompts.js', 'return key ? `Add ${baseName(key.split(\' (\')[0])} to ssh-agent?` : undefined;',
    'return key ? `将 ${baseName(key.split(\' (\')[0])} 添加到 ssh-agent？` : undefined;'],
  ['remote/sshPrompts.js', '<p class="context">Connecting to <span id="label"></span></p>', '<p class="context">正在连接 <span id="label"></span></p>'],
  ['remote/sshPrompts.js', '<button id="cancel" class="secondary">Cancel</button><button id="continue" class="primary">Continue</button>',
    '<button id="cancel" class="secondary">取消</button><button id="continue" class="primary">继续</button>'],
  ['remote/sshPrompts.js', "buttons: confirm ? ['Yes', 'No'] : ['Cancel'],", "buttons: confirm ? ['是', '否'] : ['取消'],"],
  ['remote/sshPrompts.js', "\"The ssh prompt window didn't load.\"", "\"SSH 提示窗口未能加载。\""],
];

module.exports = R;

if (require.main === module) {
  let ok = 0, miss = 0;
  const misses = [];
  for (const [file, from, to, all] of R) {
    const p = path.join(ROOT, file);
    let src = fs.readFileSync(p, 'utf8');
    if (!src.includes(from)) { miss++; misses.push(`${file}: ${from.slice(0, 70)}`); continue; }
    src = all ? src.split(from).join(to) : src.replace(from, to);
    fs.writeFileSync(p, src);
    ok++;
  }
  console.log(`applied: ${ok}, missed: ${miss}`);
  if (misses.length) console.log('MISSED:\n' + misses.join('\n'));
}