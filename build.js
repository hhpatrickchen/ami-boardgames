// 把 src/ 合成單一網頁。index.html 是 GitHub Pages 用的；dist/claude.html 是 Claude artifact 用的（沒有加到主畫面的標籤）
const fs = require('fs'), path = require('path'), at = (...p) => path.join(__dirname, ...p);
const FILES = ['engine', 'mahjong', 'drama', 'aidrama', 'ladder', 'art', 'scenes', 'voice', 'net', 'dramaui', 'arcade', 'minis2', 'aiui', 'mjui', 'app'];   // 順序有關係，app 最後
const read = f => fs.readFileSync(at('src', f), 'utf8');
const html = read('head.html') + FILES.map(f => `<script>\n${read(f + '.js')}</script>\n`).join('') + '</body>\n</html>\n';
const PWA = `<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="阿米桌遊社">
<meta name="theme-color" content="#2f93e6">`;
if (!html.includes('<!--PWA-->')) throw new Error('head.html 少了 <!--PWA-->');
for (const f of FILES) new Function(read(f + '.js'));   // 語法檢查
new Function(FILES.map(f => read(f + '.js')).join('\n;\n'));   // 合起來再查一次，抓不同檔案取到一樣的名字
fs.mkdirSync(at('dist'), { recursive: true });
fs.writeFileSync(at('index.html'), html.replace('<!--PWA-->', () => PWA));
fs.writeFileSync(at('dist', 'claude.html'), html.replace('<!--PWA-->\n', ''));
console.log('index.html', (html.length / 1024 | 0) + ' KB');
