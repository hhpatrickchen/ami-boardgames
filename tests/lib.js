// 測試共用：本機網站、本機 MQTT 中繼站、模擬手機
const { chromium } = require('playwright'), fs = require('fs'), http = require('http'), crypto = require('crypto');
const FAM = exports.FAM = process.env.TESTFAM ||= 'test-' + crypto.randomBytes(6).toString('hex');   // 每次隨機的測試用家庭密碼
exports.serve = () => new Promise(r => { const s = http.createServer((q, w) => { if (q.url.split('?')[0] !== '/') { w.statusCode = 404; return w.end(); } w.setHeader('content-type', 'text/html;charset=utf-8'); w.end(fs.readFileSync(__dirname + '/../index.html')); }).listen(8099, () => r(s)); });
// 預設跟公開中繼站一樣不保存訊息；RETAIN=1 可以改成會保存
exports.broker = async () => {
  const { Aedes } = require('aedes'), ws = require('ws'), a = Aedes.createBroker ? await Aedes.createBroker() : new Aedes();
  if (!process.env.RETAIN) a.authorizePublish = (c, p, cb) => { p.retain = false; cb(null); };
  const srv = http.createServer(), wss = new ws.WebSocketServer({ server: srv, handleProtocols: p => p.has('mqtt') ? 'mqtt' : false });
  wss.on('connection', (c, rq) => { const st = ws.createWebSocketStream(c); st.on('error', () => { }); a.handle(st, rq); });
  await new Promise(r => srv.listen(8098, r)); return { a, srv, wss };
};
exports.browser = (args = []) => chromium.launch({ executablePath: process.env.CHROME || undefined, args: ['--autoplay-policy=no-user-gesture-required', ...args] });
exports.page = async (b, o = {}) => {
  const c = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 1.5, hasTouch: !!o.touch, ...o });
  await c.route(/jsdelivr/, r => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(__dirname + '/../node_modules/mqtt/dist/mqtt.min.js') }));
  await c.route(/googleapis|gstatic/, r => r.abort());
  await c.addInitScript(f => { window.TEST_BROKERS = ['ws://localhost:8098', 'ws://localhost:8098']; window.TESTFAM = f; }, FAM);
  const p = await c.newPage(); p.errs = [];
  p.on('pageerror', e => { p.errs.push(e.message); console.log('PAGEERR', e.stack.slice(0, 400)); }); return p;
};
