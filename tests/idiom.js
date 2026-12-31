// 橙魚島戲院：首頁入口、進度分開、看完一部和測驗換金幣而且只給一次、題庫沒有重複選項、十八部每個鏡頭都畫得出來
const L = require('./lib'), http = require('http'), fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..');
const ok = (v, t) => { console.log(t, '一致', !!v); }, MIME = { js: 'text/javascript', css: 'text/css', png: 'image/png', html: 'text/html;charset=utf-8' };
(async () => {
  const s = http.createServer((q, w) => { let u = q.url.split('?')[0]; if (u.endsWith('/')) u += 'index.html'; const f = path.join(ROOT, u); if (!/^\/(index\.html|idiom\/[\w.]+|icon-\d+\.png)$/.test(u) || !fs.existsSync(f)) { w.statusCode = 404; return w.end(); } w.setHeader('content-type', MIME[u.split('.').pop()]); w.end(fs.readFileSync(f)); });
  await new Promise(r => s.listen(8098, r)); const b = await L.browser(), p = await L.page(b), ev = (f, a) => p.evaluate(f, a), coins = i => ev(i => Shop.coins(S.profs[i]), i);
  const home = async () => { await p.goto('http://localhost:8098/'); await p.waitForSelector('.g-idiom'); };
  await home(); await ev(() => { S.profs = [{ id: 'kida', name: '小寶', av: 0 }, { id: 'kidb', name: '大寶', av: 1 }]; saveProfs(); Shop.gift(S.profs[0]); Shop.gift(S.profs[1]); vHome(); }); const c0 = await coins(0), c1 = await coins(1);
  await p.locator('.advs').scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.screenshot({ path: 'idiom-home.png' });
  await p.click('.g-idiom'); await p.click('[data-a=idiomas][data-v=kida]'); await p.waitForURL(/idiom\/\?p=kida/); await p.waitForSelector('.ps'); ok(await p.locator('.ps').count() === 18, '十八張海報');
  ok(await ev(() => { let n = 0; for (const f of FILMS) for (const s of f.shots) if (s.v) s.s.forEach((_, i) => { if (/undefined|NaN/.test(s.v(i))) n++; }); else if (!MINI[s.mini]) n++; return n; }) === 0, '每個鏡頭都畫得出來');
  ok(await ev(() => { let n = 0; for (const f of FILMS) for (const t of ['sc', 'me', 'use', 'ty']) for (let i = 0; i < 20; i++) { const o = mkQ(f, t); if (new Set(o.op).size !== 4 || o.op.filter(x => x === o.a).length !== 1) n++; } return n; }) === 0, '每題四個選項、一個答案');
  await ev(() => { mark('ziya'); mark('q0', 1); }); await p.click('#back'); await p.waitForSelector('.g-idiom'); ok(await coins(0) === c0 + 80, '看完一部＋小測驗通過'); await p.reload(); await p.waitForSelector('.g-idiom'); ok(await coins(0) === c0 + 80, '重開不會重複給'); ok(await coins(1) === c1, '別人沒拿到');
  await p.goto('http://localhost:8098/idiom/?p=kida'); await ev(() => { mark('q0', 2); for (const f of FILMS) mark(f.id); mark('q1', 2); mark('q2', 2); mark('fin', 2); }); await home(); ok(await coins(0) === c0 + 1010, '全部拿滿 1010'); ok(await ev(() => IDFILM.length === 18 && IDMAX === 1010), '上限一樣');
  await p.goto('http://localhost:8098/idiom/?p=kidb'); ok(await ev(() => seen() === 0), '大寶從頭開始'); ok(!p.errs.length, '沒有程式錯誤'); await b.close(); s.close();
})().catch(e => { console.log('PAGEERR', e); process.exit(1); });
