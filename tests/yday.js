// 昨日島郵差：首頁入口、名字帶過去、每個人的進度分開、過關和明信片換金幣而且只給一次、十二站都開得起來
const L = require('./lib'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const ok = (v, t) => { console.log(t, '一致', !!v); }, MIME = { js: 'text/javascript', css: 'text/css', png: 'image/png', html: 'text/html;charset=utf-8' };
(async () => {
  const s = http.createServer((q, w) => { let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!/^\/(index\.html|fog\/three\.min\.js|yesterday\/[\w.]+|icon-\d+\.png)$/.test(u) || !fs.existsSync(f)) { w.statusCode = 404; return w.end(); } w.setHeader('content-type', MIME[u.split('.').pop()]); w.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(8099, r));
  const b = await L.browser(['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']), p = await L.page(b), ev = (f, a) => p.evaluate(f, a);
  await p.goto('http://localhost:8099/'); await ev(() => { S.profs = [{ id: 'kida', name: '小寶', av: 0 }, { id: 'kidb', name: '大寶', av: 1 }]; saveProfs(); Shop.gift(S.profs[0]); vHome(); });
  ok(await p.locator('.advs .game').count() === 3, '三款冒險都在'); await p.locator('.g-yday').scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await p.screenshot({ path: 'yday-home.png' });
  const open = async id => { await p.click('.g-yday'); await p.click(`[data-a=ydas][data-v=${id}]`); await p.waitForURL(new RegExp('yesterday/\\?p=' + id)); await p.waitForSelector('#b1'); await ev(() => { G.paused = true; }); };
  // 快轉：自己推時鐘，不等真的時間
  const run = (c, n = 3000) => ev(async ([c, n]) => { const f = new Function('return ' + c); let i = 0; for (; i < n && !f(); i++) { tick(.05); await new Promise(r => setTimeout(r)); } return i < n; }, [c, n]);
  await open('kida'); await p.waitForTimeout(500); await p.screenshot({ path: 'yday-title.png' }); ok(await p.isVisible('#back'), '有回桌遊社的按鈕');
  await p.click('#b1'); await p.waitForSelector('#nm'); ok(await p.inputValue('#nm') === '小寶', '名字帶過來了'); await ev(() => { UI.auto = () => 0; $('okk').click(); }); ok(await run('SAVE.met && !G.busy && !G.cut'), '開場走完');
  for (const n of [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]) { await ev(n => { load(BOX[n].load()); }, n); ok(await run(`G.S && G.S.ch === ${n} && (!G.busy && !G.cut || ${n} === 11 && G.S.dbg.part >= 2)`), `第 ${n} 站開得起來`); }
  await ev(() => UI.postcard('a1')); await ev(() => { finish(1, { reply: { parts: ['信', { o: ['對', '錯'], h: '' }] }, thanks: '謝', truth: { h: '史', tl: [], fic: '' }, think: THINK[1] }); }); ok(await run('G.S && !G.S.ch && SAVE.done[1] && !G.busy && !G.cut'), '寄出回信，回到昨日島');
  ok(await ev(() => JSON.parse(localStorage.getItem('wkg.yday')).kida.c1) === 2, '一次寫對有記下來'); await ev(() => { UI.auto = null; book(3); }); await p.click('#s5'); await p.waitForSelector('.g-yday'); await p.waitForTimeout(700); await p.screenshot({ path: 'yday-back.png' });
  const coins = i => ev(i => Shop.coins(S.profs[i]), i); ok(await coins(0) === 210, '金幣入帳 100 + 100 + 10'); await p.reload(); await p.waitForSelector('.g-yday'); ok(await coins(0) === 210, '重開不會重複給'); ok(await coins(1) === 0, '別人沒拿到');
  await open('kidb'); ok(await ev(() => !SAVE.name && !SAVE.done[1]), '大寶從頭開始'); await p.click('#back'); await p.waitForSelector('.g-yday'); await open('kida'); ok(await ev(() => SAVE.name === '小寶' && SAVE.done[1]), '小寶的進度還在'); ok(!p.errs.length, '沒有程式錯誤');
  // 全破：十二站都完成，再送 300；二林的明信片和第 1～3 站同名的舊存檔會修好
  await ev(() => { BOX[2].load; UI.card(`<h2>一封遲到的信</h2><div class="letter">${LETTERS[4][1]}</div>${prize(4)}<button class="go" data-ok="1">去</button>`); }); await p.waitForTimeout(500); await p.screenshot({ path: 'yday-letter.png' });
  await p.goto('http://localhost:8099/'); await p.waitForSelector('.g-yday');
  await ev(() => { const o = JSON.parse(localStorage['wkg.yday']); o.kida.c2 = 3; localStorage['wkg.yday'] = JSON.stringify(o); const k = 'yesterday-isle-v1.kida', v = JSON.parse(localStorage[k]); v.done[2] = true; v.cards.c1 = v.cards.c2 = 1; localStorage[k] = JSON.stringify(v); }); await p.reload(); await p.waitForSelector('.g-yday');
  ok(await coins(0) === 210 + 80 + 20, '撞名少給的補回來'); await p.reload(); await p.waitForSelector('.g-yday'); ok(await coins(0) === 310, '只補一次');
  await ev(() => { const o = JSON.parse(localStorage['wkg.yday']); for (let i = 3; i < 13; i++) o.kida['c' + i] = 1; localStorage['wkg.yday'] = JSON.stringify(o); }); await p.reload(); await p.waitForSelector('.g-yday'); ok(await coins(0) === 310 + 800 + 300, '全破多 300');
  await p.waitForTimeout(500); await p.screenshot({ path: 'yday-all.png' }); await p.reload(); await p.waitForSelector('.g-yday'); ok(await coins(0) === 1410, '全破獎金只給一次');
  await ev(() => { S.profs = [S.profs[0]]; saveProfs(); vHome(); }); await p.locator('.advs').scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await p.screenshot({ path: 'yday-one.png' });
  await p.click('.g-yday'); await p.waitForSelector('#b1'); await p.waitForTimeout(900); await p.screenshot({ path: 'yday-prize.png' }); await ev(() => { G.S || 0; UI.postcard('c3'); }); ok(await ev(() => JSON.parse(localStorage['wkg.yday']).kida.pc3) === 3, '二林明信片記在自己的位置'); ok(!p.errs.length, '還是沒有程式錯誤');
  await b.close(); s.close();
})().catch(e => { console.log('PAGEERR', e); process.exit(1); });
