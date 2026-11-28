const fs = require('fs');
const list = require('./ui_strings.json').map(x => x.s);

// Brand / tech / keyboard-key terms that must stay English in the UI.
const noTranslate = new Set([
  'Chrome','Safari','Firefox','Edge','GitHub','GitLab','Gerrit','Bitbucket','Google','Gemini',
  'Claude','Anthropic','OpenAI','macOS','Windows','Linux','WSL','SSH','URI','URL','API','JSON',
  'HTML','CSS','Python','JavaScript','TypeScript','React','Node','npm','Git','Docker','Kubernetes',
  'Slack','Discord','Figma','Notion','Linear','Jira','Colab','YouTube','Gmail','Android','iOS',
  'iPhone','iPad','Apple','Microsoft','Amazon','AWS','Azure','GCP','CPU','GPU','RAM','SSD','USB',
  'HDMI','WiFi','Bluetooth','PDF','CSV','XLSX','DOCX','PPTX','ZIP','TAR','GZ','MP3','MP4','PNG',
  'JPG','JPEG','GIF','SVG','WebP','ICO','TTF','WOFF','Markdown','Mermaid','LaTeX','Vim','Emacs',
  'Cursor','Windsurf','Copilot','ChatGPT','GPT','LLM','MCP','LSP','IDE','CLI','GUI','SDK','HTTP',
  'HTTPS','TCP','UDP','DNS','SSL','TLS','OAuth','JWT','SSO','2FA','MFA','OTP','PIN','Enter',
  'Escape','Tab','Shift','Meta','Alt','Control','Space','Backspace','Map','Set','Infinity','NaN',
  'Mobi','Trident','Gecko','WebKit','Blink','Chromium','Electron','Deno','Bun','pnpm','Yarn',
  'Webpack','Vite','Rollup','esbuild','Babel','ESLint','Prettier','Jest','Vitest','Mocha','Chai',
  'Cypress','Playwright','Selenium','Puppeteer','Storybook','TensorFlow','PyTorch','Keras',
  'Pandas','NumPy','SciPy','Matplotlib','Seaborn','Plotly','Tableau','Excel','Word','PowerPoint',
  'Outlook','Teams','Zoom','Meet','Webex','Skype','WhatsApp','Telegram','Signal','WeChat',
  'Instagram','Facebook','Twitter','LinkedIn','Reddit','TikTok','Snapchat','Pinterest','Tumblr',
  'Medium','Substack','WordPress','Wix','Squarespace','Shopify','Stripe','PayPal','Bitcoin',
  'Ethereum','Solana','Netflix','Hulu','Disney','HBO','Spotify','SoundCloud','Bandcamp','Tidal',
  'Deezer','Pandora','Shazam','Genius','Discogs','Pitchfork','Billboard','IMDb','Metacritic',
  'Letterboxd','Goodreads','Audible','Kindle','Kobo','Pocket','Instapaper','Flipboard','Feedly',
  'Inoreader','RSS','Atom','XML','YAML','TOML','INI','TSV','SQL','NoSQL','MongoDB','PostgreSQL',
  'MySQL','SQLite','Redis','Memcached','Cassandra','DynamoDB','Firestore','Supabase','Firebase',
  'Heroku','Vercel','Netlify','Cloudflare','Fastly','Akamai','DigitalOcean','Linode','Vultr',
  'Hetzner','OVH','Scaleway','Rackspace','IBM','Oracle','SAP','Salesforce','HubSpot','Marketo',
  'Mailchimp','SendGrid','Mailgun','Postmark','ConvertKit','ActiveCampaign','Klaviyo','Omnisend',
  'GPL','MIT','Apache','BSD','MPL','LGPL','AGPL','Antigravity','Codeium','Windsurf','Vertex',
  'BigQuery','Colab','Drive','Docs','Sheets','Slides','Forms','Keep','Calendar','Photos','Maps',
  'Earth','Translate','Lens','Assistant','Bard','Duet','Grok','Llama','Mistral','Mixtral','Qwen',
  'DeepSeek','Kimi','Doubao','Ernie','Hunyuan','Spark','GLM','Yi','Baichuan','MiniMax','Moonshot',
  'Zhipu','SenseTime','Megvii','CloudWalk','Yitu','iFlytek','Baidu','Alibaba','Tencent','ByteDance',
  'Huawei','Xiaomi','OPPO','Vivo','Samsung','Sony','LG','Panasonic','Philips','Siemens','Bosch',
  'Intel','AMD','NVIDIA','ARM','Qualcomm','MediaTek','Broadcom','TSMC','ASML','Micron','SK','Hynix',
]);

const final = list.filter(s => !noTranslate.has(s));
fs.writeFileSync('patch/ui_final.json', JSON.stringify(final, null, 0));
console.log('final count:', final.length);
const N = 6, per = Math.ceil(final.length / N);
for (let i = 0; i < N; i++) {
  fs.writeFileSync(`patch/chunk_${i}.json`, JSON.stringify(final.slice(i * per, (i + 1) * per), null, 1));
}
console.log('chunks:', N, 'per chunk:', per);