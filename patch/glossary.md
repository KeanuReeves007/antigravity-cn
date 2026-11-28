# Antigravity 汉化术语表（所有批次必须严格遵守）

## 核心术语
- Agent → 智能体（复数 Agents → 智能体）
- Conversation → 对话；Chat → 聊天；Message → 消息
- Workspace → 工作区；Project → 项目；Repository/Repo → 仓库
- Tab → 标签页；New Tab → 新建标签页；Browser → 浏览器
- Terminal → 终端；Preview → 预览；Artifact → 产物
- Task → 任务；Run → 运行；Workflow → 工作流；Plan → 计划
- Plugin → 插件；Skill → 技能；Extension → 扩展；MCP 保留英文
- Model → 模型；Quota → 配额；Credits → 积分；Subscription → 订阅
- Settings → 设置；Preferences → 偏好设置；General → 通用；Appearance → 外观
- Account → 账户；Sign in → 登录；Sign out → 退出登录；Sign up → 注册
- Customizations → 自定义；Knowledge → 知识；Memory → 记忆；Rules → 规则
- Commit → 提交；Branch → 分支；Push → 推送；Pull → 拉取；Merge → 合并
- Rebase → 变基；Checkout → 检出；Clone → 克隆；Fetch → 获取；Stash → 贮藏
- Stage → 暂存；Unstage → 取消暂存；Staged → 已暂存；Unstaged → 未暂存
- Changes → 更改；Diff → 差异；Discard → 丢弃；Amend → 修补；Uncommitted → 未提交
- Remote → 远程；Origin → 原始远程（git origin 语境可保留 Origin）
- Review → 审查；Approve → 批准；Reject → 拒绝；Allow → 允许；Deny → 拒绝
- Permission → 权限；Feedback → 反馈；Provide Feedback → 提供反馈
- Notification → 通知；Mark All as Read → 全部标为已读；Unread → 未读
- Snapshot → 快照；Recording → 录制；Screenshot → 截图
- Draft → 草稿；Archive → 归档；Restore → 恢复；Trash → 回收站
- Attachments → 附件；Upload → 上传；Download → 下载
- Enabled → 已启用；Disabled → 已禁用；Enable → 启用；Disable → 禁用
- Loading → 加载中；Pending → 等待中；Running → 运行中；Working → 工作中
- Completed → 已完成；Aborted → 已中止；Canceled → 已取消；Failed → 失败
- Unknown → 未知；None → 无；Default → 默认；Custom → 自定义；Advanced → 高级
- Dark → 深色；Light → 浅色；Theme → 主题；System → 系统
- Zoom In → 放大；Zoom Out → 缩小；Reset Zoom → 重置缩放；Actual Size → 实际大小
- Fullscreen → 全屏；New Window → 新建窗口；Quit → 退出
- Retry → 重试；Skip → 跳过；Continue → 继续；Cancel → 取消；Confirm → 确认
- Save → 保存；Delete → 删除；Remove → 移除；Rename → 重命名；Edit → 编辑
- Copy → 复制；Copied → 已复制；Paste → 粘贴；Cut → 剪切；Undo → 撤销；Redo → 重做
- Open → 打开；Close → 关闭；Back → 返回；Next → 下一步；Done → 完成
- Search → 搜索；Filter → 筛选；Sort → 排序；Refresh → 刷新；Reload → 重新加载
- Home → 首页；Files → 文件；Folder → 文件夹；Directory → 目录
- Software → 软件；Hardware → 硬件；Device → 设备；Connection → 连接
- Docs → 文档；Help → 帮助；About → 关于；Version → 版本；Update → 更新
- Check for Updates → 检查更新；Install → 安装；Uninstall → 卸载
- Connect to WSL → 连接到 WSL；Reopen Locally → 在本地重新打开
- Prompt → 提示词；Response → 响应；Request → 请求；Session → 会话
- Issue → 议题；Discussion → 讨论；Comment → 评论
- Share → 分享；Export → 导出；Import → 导入；Publish → 发布；Deploy → 部署
- Build → 构建；Test → 测试；Debug → 调试；Log → 日志；Logs → 日志
- Error → 错误；Warning → 警告；Success → 成功；Info → 信息
- OK → 确定；Yes → 是；No → 否
- ago → 前（如 "5 minutes ago" → "5 分钟前"）；minutes → 分钟；hours → 小时；days → 天
- just now → 刚刚；today → 今天；yesterday → 昨天
- remaining → 剩余；used → 已用；total → 总计
- Free → 免费；Pro → 专业版；Upgrade → 升级
- Onboarding → 入门引导；Welcome → 欢迎；Get Started → 开始使用
- Learn more → 了解更多；See all → 查看全部；Show more → 显示更多；Show less → 收起
- View all → 查看全部；Load more → 加载更多；Try again → 重试
- Something went wrong → 出了点问题；No results → 无结果；No data → 暂无数据
- Are you sure → 确定要；This action cannot be undone → 此操作无法撤销

## 规则
1. 品牌/产品/技术名词保留英文：Antigravity, Gemini, Claude, Google, GitHub, GitLab, VS Code, WSL, SSH, MCP, API, JSON, URL, URI, HTTP, CSS, HTML, Python, JavaScript, TypeScript, React, Node, npm, Git, Docker, Chrome, Safari, Firefox, Windows, macOS, Linux, PDF, CSV, Markdown, Token（令牌语境译"令牌"）, Cookie, OAuth, Ctrl, Cmd, Alt, Shift, Enter, Esc, Tab（键盘语境保留）, Space（键盘语境保留）, Home/End/Delete（键盘语境保留，按钮语境译 首页/结束/删除）
2. 快捷键组合保留原样，如 "Ctrl+Shift+P"、"CmdOrCtrl+N"。
3. 字符串首尾的标点、空格、省略号（...、…）、冒号必须原样保留。例如 "Failed to save " → "保存失败 "（保留尾部空格）；"Loading..." → "加载中..."。
4. 占位符（%s、%d、{name}、${x}、<x> 等）原样保留，位置可按中文语序调整。
5. 译文用简洁的界面用语，不要翻译腔。祈使句用动词开头（"Save changes" → "保存更改"）。
6. 状态/完成时态用"已…"（"Copied" → "已复制"）。
7. 内部日志/错误消息也翻译，但其中的代码标识符（文件名、函数名、字段名）保留英文。
8. 月份缩写 Jan/Feb/Mar... → 1月/2月/3月...；星期 Mon/Tue... → 周一/周二...
9. 单个大写单词若是键盘键名（Enter, Escape, Shift, Meta, Alt, Control, Backspace, CapsLock, NumLock, PageUp, PageDown, Insert, F1-F12）保留英文。
10. 每个输入字符串都必须有对应输出，不得遗漏、不得合并。键必须与原文完全一致（含大小写、标点、空格）。