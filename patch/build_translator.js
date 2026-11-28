// 合并词典分片 + 模板词典，生成 dist/zh_translator.js
const fs = require('fs');
const path = require('path');
const P = __dirname;

function buildCode() {
  const dict = {};
  for (let i = 0; i < 6; i++) {
    const f = path.join(P, `dict_${i}.json`);
    if (!fs.existsSync(f)) throw new Error('缺少分片: ' + f);
    Object.assign(dict, JSON.parse(fs.readFileSync(f, 'utf8')));
  }

  // React 插值会把模板拆成多个文本节点，补充常见片段（按 trim 后匹配）
  const fragments = {
    'minutes ago': '分钟前', 'minute ago': '分钟前', 'hours ago': '小时前', 'hour ago': '小时前',
    'days ago': '天前', 'day ago': '天前', 'seconds ago': '秒前', 'second ago': '秒前',
    'months ago': '个月前', 'month ago': '个月前', 'years ago': '年前', 'year ago': '年前',
    'just now': '刚刚', 'ago': '前', 'remaining': '剩余', 'left': '剩余',
    'unread)': '条未读）', 'unread': '未读', 'Scroll to Bottom (': '滚动到底部（',
    'of': '/', 'and': '和', 'or': '或',
    'items': '项', 'item': '项', 'files': '个文件', 'file': '个文件',
    'selected': '已选择', 'changes': '处更改', 'change': '处更改',
    'comments': '条评论', 'comment': '条评论', 'replies': '条回复', 'reply': '条回复',
    'members': '位成员', 'member': '位成员', 'agents': '个智能体', 'agent': '个智能体',
    'tasks': '个任务', 'task': '个任务', 'running': '运行中', 'queued': '排队中',
    'completed': '已完成', 'failed': '失败', 'pending': '等待中', 'tokens': '词元',
    'characters': '字符', 'words': '词', 'lines': '行', 'line': '行',
  };
  for (const [k, v] of Object.entries(fragments)) if (!(k in dict)) dict[k] = v;

  // 品牌/键名保护：确保不会被误译
  for (const k of ['Enter', 'Escape', 'Tab', 'Shift', 'Meta', 'Alt', 'Control', 'Space', 'Backspace',
    'Chrome', 'Safari', 'Firefox', 'GitHub', 'GitLab', 'Google', 'Gemini', 'Claude', 'Antigravity',
    'Windows', 'macOS', 'Linux', 'WSL', 'MCP', 'API', 'JSON', 'URL', 'URI']) delete dict[k];

  let patterns = {};
  const tf = path.join(P, 'dict_templates.json');
  if (fs.existsSync(tf)) patterns = JSON.parse(fs.readFileSync(tf, 'utf8'));
  else console.warn('警告: dict_templates.json 尚未生成，模板规则为空');

  const runtime = fs.readFileSync(path.join(P, 'translator_runtime.js'), 'utf8');
  const code = runtime
    .split('__DICT__').join(JSON.stringify(dict))
    .split('__PATTERNS__').join(JSON.stringify(patterns));
  return { code, dictCount: Object.keys(dict).length, patternCount: Object.keys(patterns).length };
}

module.exports = { buildCode };

if (require.main === module) {
  const { code, dictCount, patternCount } = buildCode();
  const OUT = path.join(P, '..', 'antigravity_extracted', 'dist', 'zh_translator.js');
  fs.writeFileSync(OUT, code);
  console.log('词典条目:', dictCount, '模板规则:', patternCount, '输出:', OUT, (code.length / 1024).toFixed(0) + 'KB');
}