// 手把測試頁：用假的藍芽手把跑完整流程（連線、方向、第六支連不上、斷線重連、30 秒測試）
const { browser } = require('./lib'), fs = require('fs'), http = require('http'), as = require('assert');
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html;charset=utf-8'); r.end(fs.readFileSync(__dirname + '/../pad.html')); }).listen(8097);
  const b = await browser(), open = async (init, vp = { width: 1366, height: 768 }) => { const p = await b.newPage({ viewport: vp }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); await p.addInitScript(init); await p.goto('http://localhost:8097/pad.html'); await p.waitForTimeout(300); return p; };
  const mock = () => {
    const D = window.D = [], K = ['cc1bbbb5-7354-4d32-a716-a81cb241a32a', 'd5a9e01e-2ffc-4cca-b20c-8b67142bf442', '7492866c-ec3e-4619-8258-32755ffcc0f8']; window.LIMIT = 6;
    const mk = i => {
      const d = new EventTarget(), type = i < 2 ? i : i === 5 ? 2 : i % 2, log = d.log = []; d.id = 'd' + i; d.name = 'DeviceName'; d.type = type; d.by = new Uint8Array(63); d.sx = d.sy = 2100; d.tries = 0;
      const inp = { uuid: 'in', oncharacteristicvaluechanged: null, async startNotifications() { d.tm = setInterval(() => { if (d.freeze) return; const v = d.by, o = type === 1 ? 13 : 10; v[o] = d.sx & 255; v[o + 1] = d.sx >> 8 | (d.sy & 15) << 4; v[o + 2] = d.sy >> 4; inp.value = new DataView(v.slice().buffer); inp.oncharacteristicvaluechanged?.({ target: inp }); }, 15); } }, w = { async writeValueWithoutResponse(x) { log.push([...x]); } };
      const svc = { async getCharacteristic(u) { return u.startsWith('649d') ? w : inp; }, async getCharacteristics() { return [{ uuid: 'x' }, { uuid: K[type] }]; } };
      d.gatt = { connected: false, async connect() { d.tries++; if (D.filter(q => q !== d && q.gatt.connected).length >= window.LIMIT) throw new DOMException('Connection failed', 'NetworkError'); this.connected = true; return { getPrimaryService: async () => svc }; }, disconnect() { if (!this.connected) return; this.connected = false; clearInterval(d.tm); d.dispatchEvent(new Event('gattserverdisconnected')); } }; D.push(d); return d;
    };
    Object.defineProperty(navigator, 'bluetooth', { value: { getAvailability: async () => true, async requestDevice(o) { window.REQ = o; if (window.CANCEL) throw new DOMException('x', 'NotFoundError'); return mk(D.length); } } });
  };
  const say = p => p.locator('#say').innerText(), add = async p => { await p.click('#add'); await p.waitForFunction(() => !busy, null, { timeout: 9000 }); };
  let p = await open(mock);
  await p.evaluate(() => { window.CANCEL = 1; }); await add(p); as.match(await say(p), /沒有選到/); await p.click('#all'); await p.waitForFunction(() => !busy); as.ok(await p.evaluate(() => REQ.acceptAllDevices && !REQ.filters && REQ.optionalServices.length === 1)); as.match(await say(p), /第一代/); await p.screenshot({ path: '/tmp/pad-all.png' }); await p.evaluate(() => { window.CANCEL = 0; });
  for (let i = 0; i < 6; i++) await add(p); as.match(await say(p), /六支全部連上/);
  as.deepStrictEqual(await p.evaluate(() => pads.map(q => q.kind).join('')), 'LRLRLP'); as.deepStrictEqual(await p.evaluate(() => D.map(d => d.log[0][8])), [1, 3, 7, 15, 9, 5]); as.ok(!(await p.evaluate(() => D.flatMap(d => d.log).some(x => x[0] === 0x15))));
  // 橫拿方向：左手把往右推＝螢幕往上、右手把往左推＝螢幕往上；Pro 不轉
  const st = async (i, f) => { await p.evaluate(([i, f]) => { Object.assign(D[i], { sx: 2100, sy: 2100 }); D[i].by.fill(0); new Function('d', f)(D[i]); }, [i, f]); await p.waitForTimeout(60); return p.evaluate(i => pads[i].st, i); };
  as.ok((await st(0, 'd.sx=3500')).y > .9); as.ok((await st(0, 'd.sy=700')).x > .9); as.ok((await st(1, 'd.sx=700')).y > .9); as.ok((await st(1, 'd.sy=3500')).x > .9); as.ok((await st(5, 'd.sx=3500')).x > .9);
  as.deepStrictEqual((await st(1, 'd.by[4]=8')).b, [true, false, false, false]); as.deepStrictEqual((await st(0, 'd.by[6]=8')).b, [true, false, false, false]); as.deepStrictEqual((await st(5, 'd.by[4]=4')).b, [true, false, false, false]); as.ok((await st(0, 'd.by[6]=32')).sl); as.ok(Math.abs((await st(0, '')).x) < .01);
  // 斷線、重連
  await p.evaluate(() => D[2].gatt.disconnect()); as.match(await say(p), /3 號手把斷線/); await p.click('#pads button:has-text("重新連線")'); await p.waitForFunction(() => !busy); as.match(await say(p), /3 號接回來/);
  // 30 秒測試；中間讓 2 號卡住半秒
  await p.click('#run'); await p.waitForFunction(() => test && test.on, null, { timeout: 9000 }); await p.waitForTimeout(3000); await p.evaluate(() => { D[1].freeze = 1; setTimeout(() => D[1].freeze = 0, 500); }); await p.screenshot({ path: '/tmp/pad-run.png' });
  await p.waitForSelector('#res:not([hidden])', { timeout: 60000 }); const r = await p.locator('#res').innerText(); console.log(r); as.match(r, /6 支裡有 \d 支會卡/); as.match(r.split('\n').find(l => /^2 號/.test(l)) || r, /會卡/); await p.waitForTimeout(500); await p.screenshot({ path: '/tmp/pad-res.png', fullPage: true }); as.deepStrictEqual(p.errs, []);
  // 只能連 5 支的電腦
  p = await open(mock); await p.evaluate(() => { window.LIMIT = 5; }); for (let i = 0; i < 6; i++) await add(p); as.match(await say(p), /第 6 支連不上.*最多只能連 5 支/s); as.strictEqual(await p.evaluate(() => live().length), 5); as.strictEqual(await p.evaluate(() => D[5].tries), 2); as.deepStrictEqual(p.errs, []);
  // 不支援的瀏覽器＋示範
  p = await open(() => { Object.defineProperty(Navigator.prototype, 'bluetooth', { get: () => undefined }); }, { width: 390, height: 760 }); as.match(await say(p), /不能連/); as.ok(await p.isDisabled('#add')); await p.click('#demo'); await p.waitForTimeout(2500); as.match(await say(p), /示範中/); await p.screenshot({ path: '/tmp/pad-m.png', fullPage: true }); as.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.click('#demo'); as.strictEqual(await p.evaluate(() => live().length), 0); as.deepStrictEqual(p.errs, []);
  await b.close(); srv.close(); console.log('手把測試頁 OK');
})().catch(e => { console.error('失敗', e.message); process.exit(1); });
