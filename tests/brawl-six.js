// 客廳大亂鬥 6 人連線：七個人進同一間，六個上場一個觀戰；有人離開、補位、換房主。只測連線，不畫 3D（測試機畫不動六份）
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { broker } = require('./lib');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp' };
(async () => {
  const root = path.join(__dirname, '..'), srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(root + p, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(p)] || 'text/plain' }); r.end(d || ''); }); }).listen(0);
  const url = 'http://localhost:' + srv.address().port + '/brawl/', b = await broker(), out = path.join(__dirname, 'out'); fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), errs = [];
  const ok = (c, m) => { console.log(c ? '✓' : '✗', m); if (!c) errs.push(m); }, wait = (p, f, ms = 40000) => p.waitForFunction(f, null, { timeout: ms }).then(() => true, () => false);
  const S = p => p.evaluate(() => ({ ph: GAME.G.phase, host: GAME.G.host, n: GAME.G.fs.map(f => f.name + ':' + f.ctrl), links: Brawl.room?.links() }));
  let code = '';
  const phone = async (name, c, size = [390, 844], noRtc) => {
    const x = await br.newContext({ viewport: { width: size[0], height: size[1] }, hasTouch: true }); await x.route(/googleapis|gstatic/, r => r.abort());
    await x.addInitScript(n => { window.TEST_BROKERS = ['ws://localhost:8098', 'ws://localhost:8098']; if (n) delete window.RTCPeerConnection; }, !!noRtc);
    const p = await x.newPage(); p.nm = name; p.on('pageerror', e => { errs.push(name + ' ' + e.message); console.log('程式錯誤', name, e.stack.split('\n').slice(0, 4).map(x => x.trim().slice(0, 100)).join(' | ')); });
    await p.goto(url + (code ? '?r=' + code : '')); await p.waitForFunction('window.GAME', null, { timeout: 90000 });
    await p.evaluate(() => { const R = GAME.R; R._r = R.render; R.render = () => { }; const d = new Set(); GAME.Cine.prep = async c => { d.add(c); }; GAME.Cine.done = c => d.has(c); GAME.Cine.warmFoes = () => { }; });
    if (!code) { await p.click('#bNet'); code = await p.inputValue('#room'); } await p.evaluate(c => document.querySelectorAll('#chars button')[c].onclick(), c); await p.fill('#nick', name); await p.click('#bNgo'); return p;
  };
  const N = ['甲', '乙', '丙', '丁', '戊', '己', '庚'], C = [5, 1, 2, 3, 4, 6, 7], P = [];
  P.push(await phone('甲', 5)); ok(await wait(P[0], "GAME.G.phase==='lobby'&&GAME.G.host"), '甲開房'); ok(await P[0].evaluate(() => GAME.G.fs.length) === 4, '一個人的時候是 4 個位子，三個電腦');
  for (let i = 1; i < 7; i++) P.push(await phone(N[i], C[i], i === 1 ? [844, 390] : [390, 844], i === 5));
  const six = P.slice(0, 6), names = n => `GAME.G.fs.length===${n}&&GAME.G.fs.every(f=>f.ctrl!=='bot')`;
  ok((await Promise.all(P.map(p => wait(p, names(6))))).every(Boolean), '六個真人都坐好，沒有電腦'); console.log(JSON.stringify(await S(P[0])));
  ok(await P[6].evaluate(() => GAME.G.fs.every(f => f.ctrl === 'net')), '第七個人先觀戰');
  const same = await Promise.all(P.map(p => p.evaluate(() => GAME.G.fs.map(f => f.name + f.c).join()))); ok(new Set(same).size === 1, '七支手機看到的座位一樣');
  await P[4].click('#bStart'); ok((await Promise.all(P.map(p => wait(p, "GAME.G.phase==='play'", 60000)))).every(Boolean), '第五個人按開打，大家一起開始'); const T0 = Date.now();
  await P[5].evaluate(() => { GAME.inp.x = 1; }); await P[5].waitForTimeout(1500); await P[5].evaluate(() => { GAME.inp.x = 0; }); await P[5].waitForTimeout(1500);
  // 第六個人打第一個人：分數和血量大家都要看到
  await P[0].evaluate(() => { const f = GAME.G.fs.find(f => f.name === '甲'); window.KP = setInterval(() => { f.inv = 0; if (f.act !== 'ko') f.hp = 5; }, 50); });
  await P[5].evaluate(() => { window.KQ = setInterval(() => { const me = GAME.G.fs.find(f => f.name === '己'), t = GAME.G.fs.find(f => f.name === '甲'); if (me.act === 'idle' && t.act !== 'ko') { me.x = t.x - .8; me.z = t.z; me.y = t.y; me.face = Math.PI / 2; me.inp.atk = true; } }, 90); });
  const seat = await P[0].evaluate(() => GAME.G.fs.findIndex(f => f.name === '己')); ok(seat >= 4, '有人坐在新加的位子（第 ' + (seat + 1) + ' 位）');
  ok((await Promise.all(P.map(p => wait(p, `GAME.G.score[${seat}]>0`, 30000)))).every(Boolean), '第 ' + (seat + 1) + ' 位得分，七支手機都看得到'); await P[0].evaluate(() => clearInterval(KP)); await P[5].evaluate(() => clearInterval(KQ));
  for (const [i, n] of [[0, 'p'], [1, 'l']]) { await P[i].evaluate(() => { GAME.R.render = GAME.R._r; }); await P[i].waitForTimeout(2500); await P[i].screenshot({ path: out + '/brawl-six-' + n + '.png' }); await P[i].evaluate(() => { GAME.R.render = () => { }; }); }
  const sz = await P[0].evaluate(() => JSON.stringify(Brawl.room.peers()[0].presence).length); ok(sz < 5000, '房主一次送出 ' + sz + ' 字');
  await P[5].close(); ok(await wait(P[0], "GAME.G.fs.some(f=>f.name==='庚'&&f.ctrl==='net')||GAME.G.fs.some(f=>f.ctrl==='bot')", 30000), '己離開，有人接手'); ok((await Promise.all([0, 1, 2, 3, 4, 6].map(i => wait(P[i], "GAME.G.fs.some(f=>f.name==='庚')", 30000)))).every(Boolean), '觀戰的庚補上位子');
  await P[0].close(); const L = [1, 2, 3, 4, 6].map(i => P[i]); await wait(L[0], "!GAME.G.fs.some(f=>f.name==='甲'&&f.ctrl==='net')", 30000); await L[0].waitForTimeout(2500); let st = await Promise.all(L.map(S)); ok(st.filter(s => s.host).length === 1 && st.every(s => s.ph === 'play' && s.n.length === 6), '房主離開，剛好一位接手，比賽繼續');
  await L[0].waitForTimeout(Math.max(0, 64000 - (Date.now() - T0)));   // 打滿一分鐘才有金幣
  const h = L[st.findIndex(s => s.host)]; await h.evaluate(() => { GAME.G.t = .5; }); ok((await Promise.all(L.map(p => wait(p, "GAME.G.phase==='end'", 20000)))).every(Boolean), '比賽結束'); await L[0].waitForTimeout(2600); ok((await L[1].locator('#erows .row').count()) === 6, '結算有六個人'); const pay = await Promise.all(L.map(p => p.evaluate(() => { const me = GAME.G.fs.find(f => f.ctrl === 'me'), S = GAME.G.fs.map(f => GAME.G.score[f.i]), hi = Math.max(...S); return [GAME.G.score[me.i] === hi && !S.every(x => x === hi), document.querySelector('#pay').innerText]; }))); console.log(JSON.stringify(pay));
  ok(pay.filter(x => !/一分鐘/.test(x[1])).length >= 4 && pay.every(([w, t]) => /一分鐘/.test(t) || t.includes(w ? '+80 ' : '+15 ')), '線上：贏的 30 加第一勝 50，沒贏的 15'); await L[1].screenshot({ path: out + '/brawl-six-end.png' }); await L[0].screenshot({ path: out + '/brawl-six-end-l.png' });
  await L[3].close(); await L[4].close(); const M = L.slice(0, 3); ok((await Promise.all(M.map(p => wait(p, "GAME.G.fs.length===4&&GAME.G.fs.filter(f=>f.ctrl==='bot').length===1", 30000)))).every(Boolean), '剩三個人：收回 4 個位子，補一個電腦'); console.log(JSON.stringify(await S(M[0])));
  await M[2].click('#bAgain'); ok((await Promise.all(M.map(p => wait(p, "GAME.G.phase==='play'", 60000)))).every(Boolean), '再來一場也能開始');
  console.log(errs.length ? '失敗 ' + JSON.stringify(errs) : '全部通過'); await br.close(); b.srv.closeAllConnections?.(); process.exit(errs.length ? 1 : 0);
})().catch(e => { console.log('FAIL', e.stack); process.exit(1); });
