// 客廳大亂鬥公開版：三支手機連線（兩支直連、一支不能直連走中繼），開打、放招、房主離開換人接手
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { broker } = require('./lib');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.webmanifest': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg' };
(async () => {
  const root = path.join(__dirname, '..'), bad = [], srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(root + p, (e, d) => { if (e) { bad.push(p); r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'text/plain' }); r.end(d); }); }).listen(0);
  const url = 'http://localhost:' + srv.address().port + '/brawl/', b = await broker(), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const phone = async (name, c, q, noRtc) => {
    const x = await br.newContext({ viewport: { width: 300, height: 540 }, hasTouch: true }); await x.route(/googleapis|gstatic/, r => r.abort());
    await x.addInitScript(n => { window.TEST_BROKERS = ['ws://localhost:8098', 'ws://localhost:8098']; if (n) delete window.RTCPeerConnection; }, !!noRtc);
    const p = await x.newPage(); const said = new Set(); p.on('pageerror', e => { if (said.has(e.message)) return; said.add(e.message); errs.push(name + ' ' + e.message); console.log('程式錯誤', name, e.stack.split('\n').slice(0, 4).map(x => x.trim().slice(0, 90)).join(' | ')); }); await p.goto(url + q); await p.waitForFunction('window.GAME', null, { timeout: 90000 });
    if (q) { if (await p.isHidden('#pNet')) throw Error('邀請連結沒有打開連線畫面'); } else await p.click('#bNet');
    await p.evaluate(c => document.querySelectorAll('#chars button')[c].onclick(), c); await p.fill('#nick', name); return p;
  };
  const ok = (c, m) => { console.log(c ? '✓' : '✗', m); if (!c) errs.push(m); }, S = p => p.evaluate(() => ({ ph: GAME.G.phase, host: GAME.G.host, n: GAME.G.fs.map(f => f.name + ':' + f.ctrl), links: Brawl.room?.links(), x: GAME.G.fs.map(f => +f.x.toFixed(1)), t: +GAME.G.t.toFixed(0) }));
  const wait = (p, f, ms = 40000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  {   // 桌遊社首頁的入口：點進去是大亂鬥，設定裡可以回來
    const p = await br.newPage({ viewport: { width: 390, height: 844 } }); await p.route(/googleapis|gstatic/, r => r.abort()); await p.goto(url.replace('brawl/', '')); await p.waitForSelector('.g-brawl'); await p.locator('.g-brawl').scrollIntoViewIfNeeded(); await p.waitForTimeout(800); await p.screenshot({ path: out + '/brawl-home.png' });
    ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '首頁沒有超出畫面'); await p.click('.g-brawl'); await p.waitForURL(/brawl\/$/); await p.waitForFunction('window.GAME', null, { timeout: 90000 }); await p.click('#bSet'); await p.click('text=回阿米桌遊社'); await p.waitForSelector('.g-brawl'); ok(true, '首頁進得去，也回得來');
    await p.setViewportSize({ width: 1100, height: 760 }); await p.locator('.g-brawl').scrollIntoViewIfNeeded(); await p.waitForTimeout(500); await p.screenshot({ path: out + '/brawl-home-w.png' }); await p.close();
  }
  const A = await phone('甲', 5, ''), code = await A.inputValue('#room'); await A.click('#bNgo'); ok(await wait(A, "GAME.G.phase==='lobby'&&GAME.G.host"), '甲開房，房號 ' + code);
  const B = await phone('乙', 10, '?r=' + code), C = await phone('丙', 11, '?r=' + code, true); ok(await B.inputValue('#room') === code, '邀請連結帶入房號'); await B.click('#bNgo'); await C.click('#bNgo');
  const D = await phone('丁', 1, '?r=' + (code === '12345' ? '54321' : '12345')); await D.click('#bNgo');
  const three = "GAME.G.fs.filter(f=>f.ctrl!=='bot').length===3";
  ok((await Promise.all([A, B, C].map(p => wait(p, three)))).every(Boolean), '三人都看到彼此'); await A.waitForTimeout(4000);
  for (const [n, p] of [['甲', A], ['乙', B], ['丙', C]]) console.log(n, JSON.stringify(await S(p)));
  ok((await S(A)).links.includes('直連') && (await S(A)).links.includes('中繼'), '甲：一條直連、一條中繼'); ok((await S(D)).n.filter(x => !/bot/.test(x)).length === 1, '別的房號不會混在一起');
  await A.screenshot({ path: out + '/brawl-lobby.png' });
  await C.click('#bLvN'); await C.click('#lvs button:nth-child(5)'); ok((await Promise.all([A, B, C].map(p => wait(p, 'GAME.G.diff===4')))).every(Boolean), '不是房主也能改電腦難度，三支手機一起變');
  await A.click('#bLvN'); await A.click('#lvs button:nth-child(3)'); await A.click('#bLvX'); await C.click('#bLvX'); ok((await Promise.all([A, B, C].map(p => wait(p, 'GAME.G.diff===2')))).every(Boolean), '房主改回普通，大家也跟著變');
  await B.click('#bStart'); ok((await Promise.all([A, B, C].map(p => wait(p, "GAME.G.phase==='play'", 60000)))).every(Boolean), '不是房主也能按開打，大家一起開始');
  await B.evaluate(() => { const f = GAME.G.fs.find(f => f.ctrl === 'me'), i = setInterval(() => { if (f.act === 'ult') return clearInterval(i); f.hp = 90; f.ult = 100; f.inp.ult = true; }, 60); });   // 被電腦打到時放不出來，所以一直按到放出來 ok(await wait(A, "GAME.G.fs.some(f=>f.name==='乙'&&f.act==='ult')", 15000), '乙放絕招，甲看得到');
  // 金鈴鐺大放送：房主開始，三支手機都要下鈴鐺、都無敵；藥水別人看得到補血
  // 藥水：血少、鈴鐺夠就能買，別人的畫面也看得到血補回來
  await A.evaluate(() => { let lo = 999; window.HEAL = 0; setInterval(() => { const f = GAME.G.fs.find(f => f.name === '丙'); if (!f) return; lo = Math.min(lo, f.hp); if (lo < 40 && f.hp - lo > 25) HEAL = 1; }, 50); });
  await C.evaluate(() => { let n = 0; const i = setInterval(() => { const f = GAME.G.fs.find(f => f.ctrl === 'me'); if (!f || f.act !== 'idle' || GAME.G.sup) return; if (!n) { f.hp = 30; f.co = 20; f.pcd = 0; } if (++n > 12) { f.inp.pot = true; clearInterval(i); } }, 100); });
  ok(await wait(A, 'HEAL', 30000), '丙買藥水，甲看得到補血');
  await D.close();   // 少跑一頁，測試機才不會太慢
  for (const p of [A, B, C]) await p.evaluate(() => {   // 當下誰是房主就由誰開始；每支手機自己記錄看到什麼
    const r = window.REC = { bells: 0, hurt: 0, size: 0 }; let ph = null;
    setInterval(() => { const G = GAME.G, on = G.ev?.k === 'bel'; if (!G.rain && !on && !r.bells && G.host && G.phase === 'play' && !G.sup) { G.t = 78; G.bellN = 1; G.bell = null; G.spO = -1; G.ev = null; G.areas = []; }
      if (on) { r.bells = Math.max(r.bells, G.items.filter(i => i.k === 'bel').length); const m = G.fs.find(f => f.ctrl === 'me'); if (m) { if (ph !== null && m.hp < ph - 1) r.hurt++; ph = m.hp; } r.size = Math.max(r.size, JSON.stringify(Brawl.room.peers()[0].presence).length); } else ph = null; }, 100);
  });
  ok((await Promise.all([A, B, C].map(p => wait(p, 'REC.bells>9', 40000)))).every(Boolean), '三支手機都下起金鈴鐺'); await A.screenshot({ path: out + '/brawl-rain.png' });
  await Promise.all([A, B, C].map(p => wait(p, "GAME.G.ev?.k!=='bel'", 40000))); const rec = await Promise.all([A, B, C].map(p => p.evaluate(() => REC))); console.log(JSON.stringify(rec));
  ok(rec.every(r => !r.hurt), '下鈴鐺時沒有人掉血'); ok(Math.max(...rec.map(r => r.size)) < 5000, '一次送出的量不會太大');
  const pos = async (p, n) => p.evaluate(n => { const f = GAME.G.fs.find(f => f.name === n); return f ? [f.x, f.z] : []; }, n); await C.evaluate(() => GAME.inp.x = 1); await C.waitForTimeout(2500); await C.evaluate(() => GAME.inp.x = 0); await C.waitForTimeout(2500);
  for (const [n, p] of [['甲', A], ['丙', C]]) { ok(await wait(p, "GAME.G.fs.some(f=>f.name==='丙')", 15000), n + '看得到丙'); } console.log(JSON.stringify([await S(A), await S(B), await S(C)])); const a = await pos(A, '丙'), c = await pos(C, '丙'); console.log('丙的位置', a, c);
  await A.screenshot({ path: out + '/brawl-play.png' }); await A.close();
  ok(await wait(B, "GAME.G.fs.length&&!GAME.G.fs.some(f=>f.name==='甲'&&f.ctrl==='net')", 30000), '甲離開，座位讓給電腦'); ok((await Promise.all([B, C].map(S))).filter(s => s.host).length === 1, '剛好一位接手當房主'); console.log(JSON.stringify([await S(B), await S(C)]));
  ok(!bad.length, '沒有缺檔 ' + bad.slice(0, 5)); console.log(errs.length ? '失敗 ' + JSON.stringify(errs) : '全部通過'); await br.close(); b.srv.closeAllConnections?.(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
