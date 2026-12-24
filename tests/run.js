// node tests/run.js            跑全部
// node tests/run.js drama      只跑檔名有 drama 的
// 截圖和暫存檔放在 tests/out/。每支測試會印出結果；程式錯誤、不同步或沒跑完就算失敗
const { spawnSync } = require('child_process'), fs = require('fs'), path = require('path'), out = path.join(__dirname, 'out');
fs.mkdirSync(out, { recursive: true });
const run = f => { const t = Date.now(), r = spawnSync(process.execPath, [path.join(__dirname, f + '.js')], { cwd: out, encoding: 'utf8', timeout: 600e3 }), s = (r.stdout + r.stderr).trim(); return { bad: r.status !== 0 || /PAGEERR|(同步|一致)[^\n]{0,4} false/.test(s), s, t: ((Date.now() - t) / 1e3).toFixed(0) }; };
const has = c => !spawnSync(c, ['-h']).error, want = process.argv[2] || '';
if (!fs.existsSync(path.join(out, 'v.wav')) || !fs.existsSync(path.join(out, 'pc.jpg'))) { const r = run('fixtures'); if (r.bad) { console.log(r.s); process.exit(1); } }
let fail = 0;
for (const f of fs.readdirSync(__dirname).filter(f => f.endsWith('.js') && !['lib.js', 'run.js', 'fixtures.js'].includes(f)).map(f => f.slice(0, -3)).filter(f => f.includes(want))) {
  if (f === 'six-phones' && !has(process.env.MOSQUITTO || 'mosquitto')) { console.log('－ 略過 ' + f + '（要先安裝 mosquitto）'); continue; }
  const r = run(f); fail += r.bad; console.log(`${r.bad ? '✗' : '✓'} ${f}（${r.t} 秒）\n${r.s.replace(/^/gm, '    ')}`);
}
process.exit(fail ? 1 : 0);
