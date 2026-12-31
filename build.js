// 把 src/ 合成單一網頁。index.html 是 GitHub Pages 用的；dist/claude.html 是 Claude artifact 用的（沒有加到主畫面的標籤）
const fs = require('fs'), path = require('path'), at = (...p) => path.join(__dirname, ...p);
const FILES = ['engine', 'mahjong', 'xiangqi', 'banqi', 'gomoku', 'duel', 'drama', 'aidrama', 'ladder', 'ink', 'island', 'art', 'foes', 'xqart', 'scenes', 'voice', 'net', 'dramaui', 'arcade', 'minis2', 'aiui', 'mjui', 'xqui', 'gmui', 'rkui', 'duelui', 'wearpics', 'shop', 'fog', 'yday', 'idiom', 'brawl', 'shelf', 'app'];   // 順序有關係，app 最後
const read = f => fs.readFileSync(at('src', f), 'utf8');
const brush = fs.readFileSync(at('src', 'brush.woff2')).toString('base64');
const html = read('head.html').replace('/*BRUSH*/', 'data:font/woff2;base64,' + brush) + FILES.map(f => `<script>\n${read(f + '.js')}</script>\n`).join('').replace("/*BRUSHTXT*/''", () => JSON.stringify(read('brush.txt'))) + '</body>\n</html>\n';
const PWA = `<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-180.png">
<meta name="apple-mobile-web-app-title" content="阿米桌遊社">
<meta name="theme-color" content="#8fd9ee">`;
if (!html.includes('<!--PWA-->')) throw new Error('head.html 少了 <!--PWA-->');
for (const f of FILES) new Function(read(f + '.js'));   // 語法檢查
new Function(FILES.map(f => read(f + '.js')).join('\n;\n'));   // 合起來再查一次，抓不同檔案取到一樣的名字
// 同一個樣式名稱不能在兩個地方各自定義版面（以前撞名，害拉密的橘色牌全部跑到角落）
const css = read('head.html').replace(/\/\*[^]*?\*\//g, '').replace(/@media[^{]*\{((?:[^{}]*\{[^}]*\})*)\s*\}/g, '').replace(/@keyframes[^{]*\{(?:[^{}]*\{[^}]*\})*\s*\}/g, ''), own = {};
for (const [, sel, body] of css.slice(css.indexOf('<style>') + 7).matchAll(/([^{}]+)\{([^{}]*)\}/g)) for (const one of sel.split(',')) { const m = /^\s*\.([\w-]+)\s*$/.exec(one); if (m) (own[m[1]] ||= []).push(body); }
const dup = Object.keys(own).filter(k => own[k].length > 1 && !['zt', 'zb'].includes(k)); if (dup.length) throw new Error('head.html 有樣式撞名：' + dup.join('、'));
// 程式要找的 id 一定要真的存在（以前換顏色時把 '#ccd' 當成色碼改掉，跳棋的落點就不見了）
const all = read('head.html') + FILES.map(f => read(f + '.js')).join('\n'), ids = new Set([...all.matchAll(/id="([\w-]+)/g)].map(m => m[1])), lost = [...new Set([...all.matchAll(/(?:\$|closest|querySelector)\('#([\w-]+)/g)].map(m => m[1]))].filter(x => !ids.has(x)); if (lost.length) throw new Error('找不到這些 id：' + lost.join('、'));
fs.mkdirSync(at('dist'), { recursive: true });
fs.writeFileSync(at('index.html'), html.replace('<!--PWA-->', () => PWA));
fs.writeFileSync(at('dist', 'claude.html'), html.replace('<!--PWA-->\n', ''));
fs.writeFileSync(at('dist', 'try.html'), html.replace('<!--PWA-->\n', '<script>window.TRY = 1</script>\n').replace('<title>阿米桌遊社</title>', '<title>阿米桌遊社 商店試玩版</title>'));   // 試玩版：商店裡多一顆領金幣的按鈕
console.log('index.html', (html.length / 1024 | 0) + ' KB');
