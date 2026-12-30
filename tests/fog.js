// 霧島守燈人：首頁入口、每個人的進度分開、過關換金幣而且只給一次
const L = require('./lib'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const ok = (v, t) => { console.log(t, '一致', !!v); };
(async () => {
  const s = http.createServer((q, w) => { let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!/^\/(index\.html|fog\/[\w.]+|icon-\d+\.png)$/.test(u) || !fs.existsSync(f)) { w.statusCode = 404; return w.end(); } w.setHeader('content-type', u.endsWith('.js') ? 'text/javascript' : u.endsWith('.png') ? 'image/png' : 'text/html;charset=utf-8'); w.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(8099, r));
  const b = await L.browser(['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader']), p = await L.page(b);
  await p.goto('http://localhost:8099/'); await p.evaluate(() => { S.profs = [{ id: 'kida', name: '小寶', av: 0 }, { id: 'kidb', name: '大寶', av: 1 }]; saveProfs(); Shop.gift(S.profs[0]); vHome(); });
  await p.locator('.g-fog').scrollIntoViewIfNeeded(); await p.waitForTimeout(700); await p.screenshot({ path: 'fog-home.png' });
  await p.click('.g-fog'); await p.screenshot({ path: 'fog-who.png' }); await p.click('[data-a=fogas][data-v=kida]'); await p.waitForURL(/fog\/\?p=kida/); await p.waitForFunction('window.fog'); await p.evaluate(() => fog.stop());
  await p.waitForTimeout(400); await p.screenshot({ path: 'fog-title.png' });
  const run = t => p.evaluate(async n => { for (let i = 0; i < n; i++) { fog.step(.05); await 0; await 0; await 0; await 0; } }, t * 20), tap = i => p.evaluate(i => document.getElementById(i).click(), i);
  await tap('go'); for (let i = 0; i < 4; i++) { await run(.2); await tap('dlg'); }
  await p.evaluate(() => { fog.me.x = 0; fog.me.z = 12; }); await run(.5); await tap('act'); await run(4); await tap('act'); await run(1);
  while (+await p.textContent('#cv') < 2.5) await tap('cp'); await tap('cok'); await run(8); await p.evaluate(() => fog.render()); await p.screenshot({ path: 'fog-pay.png' });
  ok(/30 金幣/.test(await p.textContent('#ov')), '一次過關 30 金幣'); await tap('oc'); await run(.3); for (let i = 0; i < 3; i++) { await tap('dlg'); await run(.2); }
  ok(await p.evaluate(() => fog.S.ch) === 1, '進到第二關'); await tap('hm'); await p.waitForSelector('.g-fog'); await p.waitForTimeout(700); await p.screenshot({ path: 'fog-back.png' });
  ok(await p.evaluate(() => Shop.coins(S.profs[0])) === 130, '金幣入帳 130'); await p.reload(); await p.waitForSelector('.g-fog'); ok(await p.evaluate(() => Shop.coins(S.profs[0])) === 130, '重開不會重複給');
  ok(await p.evaluate(() => Shop.coins(S.profs[1])) === 0, '別人沒拿到'); await p.click('.g-fog'); await p.click('[data-v=kidb]'); await p.waitForFunction('window.fog'); ok(await p.evaluate(() => fog.S.ch) === 0, '大寶從頭開始');
  await p.goto('http://localhost:8099/fog/?p=kida'); await p.waitForFunction('window.fog'); ok(await p.evaluate(() => fog.S.ch) === 1, '小寶的進度還在'); ok(!p.errs.length, '沒有程式錯誤');
  // 全破：四夜二十關，再送 200，也只給一次
  ok(/守完 0／4 夜/.test(await p.textContent('#prz')), '遊戲開頭寫著獎賞'); await p.screenshot({ path: 'fog-prize.png' });
  await p.evaluate(() => { const o = JSON.parse(localStorage['wkg.fog']); for (let n = 0; n < 4; n++) for (let i = 0; i < 5; i++) if (n + i < 7) o.kida[n + '.' + i] = o.kida[n + '.' + i] || 1; localStorage['wkg.fog'] = JSON.stringify(o); });
  await p.goto('http://localhost:8099/'); await p.waitForSelector('.g-fog'); ok(await p.evaluate(() => Shop.coins(S.profs[0])) === 100 + 30 + 18 * 20, '差一關還沒有全破獎金');
  await p.evaluate(() => { const o = JSON.parse(localStorage['wkg.fog']); o.kida['3.4'] = 2; localStorage['wkg.fog'] = JSON.stringify(o); }); await p.reload(); await p.waitForSelector('.g-fog'); const full = 100 + 30 + 18 * 20 + 30 + 200;
  ok(await p.evaluate(() => Shop.coins(S.profs[0])) === full, '全破多 200'); await p.reload(); await p.waitForSelector('.g-fog'); ok(await p.evaluate(() => Shop.coins(S.profs[0])) === full, '全破獎金只給一次');
  await p.click('.g-fog'); await p.waitForTimeout(400); await p.screenshot({ path: 'fog-who2.png' }); ok(!p.errs.length, '還是沒有程式錯誤');
  await b.close(); s.close();
})().catch(e => { console.log('PAGEERR', e); process.exit(1); });
