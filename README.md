# Antigravity 中文汉化补丁

让 [Antigravity](https://antigravity.google/) 桌面版（Windows）显示中文界面的非官方补丁。

通过两条路线实现汉化：

1. **外壳汉化**：对 Electron 主进程代码做精确字符串替换，覆盖托盘菜单、应用菜单、系统对话框、更新提示、WSL/SSH 错误信息等原生 UI。
2. **界面汉化**：向 Hub 页面注入一个运行时 DOM 翻译引擎（约 6000 条词典 + 模板正则规则），用 `MutationObserver` 持续翻译动态渲染的界面文本，同时跳过代码编辑器、终端和可编辑区域，不影响编码功能。

> **免责声明**：本项目与 Google 无关，未获其认可。仓库**不包含**任何 Antigravity 原版文件（asar、解包代码、前端 bundle），只包含补丁脚本和翻译词典。你需要自行安装官方原版应用，补丁在本地修改你自己安装的文件。

## 环境要求

- Windows 10/11
- Antigravity 桌面版，默认安装路径：`%LOCALAPPDATA%\Programs\antigravity`
- [Node.js](https://nodejs.org/)（无需安装任何 npm 依赖，全部脚本只用内置模块）

## 快速开始

### 方式一：一键 exe（推荐，无需任何环境）

1. 到 [Releases](https://github.com/KeanuReeves007/antigravity-cn/releases) 下载 `AntigravityCN-Patch.exe`
2. 完全退出 Antigravity（托盘图标右键 → 退出，不能只关窗口）
3. 双击运行，按提示操作，完成后按回车直接启动 Antigravity

exe 内置全部词典和补丁逻辑，全自动完成解包 → 汉化 → 校验 → 安装，并自动备份原版。

- **恢复原版**：在 exe 所在目录打开终端运行 `AntigravityCN-Patch.exe --restore`
- **首次运行提示**：exe 未购买代码签名证书，Windows SmartScreen 可能提示"已保护你的电脑"，点 **更多信息 → 仍要运行** 即可；介意的用户可用方式二从源码运行
- 应用更新后汉化被覆盖时，重新双击 exe 即可

### 方式二：从源码运行（需要 Node.js）

```bat
git clone https://github.com/KeanuReeves007/antigravity-cn.git
cd antigravity-cn

:: 1. 完全退出 Antigravity（托盘图标右键 → 退出，不能只关窗口）
:: 2. 一键打补丁
node patch\reapply.js
:: 3. 启动 Antigravity 查看效果
```

`reapply.js` 会自动完成整条流水线：

| 步骤 | 脚本 | 作用 |
|---|---|---|
| 1 | `reapply.js` | 备份当前安装的 `app.asar` 到 `backup/`，解包 `dist/` 到 `antigravity_extracted/` |
| 2 | `apply_shell.js` | 主进程原生 UI 字符串替换 |
| 3 | `apply_inject.js` | 向 `dist/main.js` 注入汉化钩子（强制 zh-CN locale + 页面注入） |
| 4 | `build_translator.js` | 合并词典分片，生成 `dist/zh_translator.js` 翻译引擎 |
| 5 | `pack_asar.js` | 重新打包为 `patch/app.asar.new`，重算 SHA256 integrity 并逐文件校验 |
| 6 | `install_asar.js` | 带时间戳备份原文件后，安装到 Antigravity 安装目录 |

首次使用和更新后重打都是同一条命令：**`node patch\reapply.js`**。

## 回滚

- **exe 用户**：运行 `AntigravityCN-Patch.exe --restore`，自动还原最近一次备份
- **源码用户**：安装脚本每次都会在被覆盖的文件旁留下备份：

```
%LOCALAPPDATA%\Programs\antigravity\resources\app.asar.bak-<时间戳>
```

完全退出 Antigravity 后，把最新的 `.bak-*` 文件复制回 `app.asar` 即可恢复原版。也可以直接重装官方安装包。

## Antigravity 更新后怎么办

官方更新会覆盖汉化，重新运行 `node patch\reapply.js` 即可。

注意：外壳汉化是对特定版本代码的精确字符串替换。新版本若改动了相关代码，部分替换会失效（脚本会打印 `MISSED:` 列表但不中断）；界面词典翻译不受版本影响。若 `apply_inject.js` 报"找不到注入锚点"，说明新版本 `main.js` 结构变化，需要提 Issue 等待适配。

## 已知限制

- 词典未覆盖的文本仍显示英文；带变量的复杂句式可能只翻译部分片段
- 代码编辑器、终端、代码块内的内容刻意不翻译
- 仅适配 Windows 默认安装路径；macOS / Linux 未适配
- 修改 asar 会绕过应用完整性校验，理论上可能被官方更新机制检测或阻止（目前未遇到）

## 仓库结构

```
patch/
  reapply.js             一键流水线入口（日常只用这个）
  apply_shell.js         外壳字符串替换规则表
  apply_inject.js        主进程注入钩子
  translator_runtime.js  运行时翻译引擎模板
  build_translator.js    词典合并 + 引擎生成
  pack_asar.js           asar 重打包（含 integrity 重算与校验）
  install_asar.js        安装到本机（自动备份）
  dict_0~5.json          中英词典分片（约 6000 条）
  dict_templates.json    带 ${...} 插值的模板翻译规则
  glossary.md            术语表（agent→智能体、token→词元 等）
  extract_strings.js     [维护用] 从前端 bundle 提取 UI 字符串
  extract_templates.js   [维护用] 提取模板字符串
  chunk_*.json           [维护用] 待翻译字符串分片
  ui_strings.json 等     [维护用] 提取产物
  test/index.html        翻译引擎测试页（浏览器直接打开）
tools/
  standalone_template.js 一键 exe 主程序模板
  make_exe.js            构建 exe（Node SEA 单文件打包，需 Node >= 20）
```

运行时会在本地生成 `backup/`、`antigravity_extracted/`、`patch/app.asar.new`，均已被 `.gitignore` 排除，请勿提交或分发这些原版专有文件。

## 参与改进翻译

- 补充词条：编辑 `patch/dict_*.json`（键为界面英文原文，值为译文），重新运行 `node patch\reapply.js`
- 带变量的句子：编辑 `patch/dict_templates.json`，用 `${...}` 标记变量位置
- 术语请先对照 [patch/glossary.md](patch/glossary.md) 保持一致
- 验证引擎行为：先在浏览器打开 `patch/test/index.html` 做快速回归，再实际打补丁观察
- 发布新版 exe：`node tools/make_exe.js`（产物在 `build/`，通过 Releases 分发）
- 欢迎提 Issue / PR，报告漏翻、误翻或新版本适配问题

## 开源协议

[MIT](LICENSE)