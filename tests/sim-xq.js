// 象棋規則與電腦對手：走法總數要跟公認的數字一樣，再讓電腦自己對下
const fs = require('fs'), path = require('path'), rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f + '.js'), 'utf8');
const { XQ, clone, range } = new Function(rd('engine') + rd('mahjong') + rd('xiangqi') + ';return {XQ,clone,range}')();
let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('✗ ' + t); } };
const sq = (r, c) => r * 9 + c, put = o => { const b = Array(90).fill(0); for (const [p, r, c] of o) b[sq(r, c)] = p; return b; };
const G = (b, c = 0, more = {}) => ({ ...XQ.init(2), b, c, team: [[0], [1]], turn: c, ix: [0, 0], h: [], ...more });
const oops = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };

// 1. 從開局往下數，每一層的合法走法總數（公認值）
const perft = (b, s, d) => { const L = XQ.legal(b, s); if (d === 1) return L.length; let n = 0; for (const m of L) { const x = [...b]; x[m % 90] = x[m / 90 | 0]; x[m / 90 | 0] = 0; n += perft(x, 1 - s, d - 1); } return n; };
const want = [44, 1920, 79666], got = [1, 2, 3].map(d => perft(XQ.START, 0, d)); console.log('走法總數', got.join(' ')); ok(got.join() === want.join(), '走法總數不對，應為 ' + want);

// 2. 個別規則
const dest = (o, r, c, s = 0) => XQ.legal(put(o), s).filter(m => (m / 90 | 0) === sq(r, c)).map(m => m % 90);
const K = [[1, 9, 4], [9, 0, 3]];
ok(!dest([...K, [5, 7, 1], [7, 6, 1]], 7, 1).some(t => t === sq(5, 0) || t === sq(5, 2)), '拐馬腳'); ok(dest([...K, [5, 7, 1]], 7, 1).includes(sq(5, 2)), '馬走日');
ok(!dest([...K, [3, 9, 2], [15, 8, 3]], 9, 2).includes(sq(7, 4)), '塞象眼'); ok(!dest([...K, [3, 5, 2]], 5, 2).some(t => t < 45), '相不過河');
ok(dest([...K, [6, 7, 1], [7, 5, 1], [15, 2, 1]], 7, 1).includes(sq(2, 1)) && !dest([...K, [6, 7, 1], [15, 2, 1]], 7, 1).includes(sq(2, 1)), '炮要隔一個子才能吃');
ok(dest([...K, [7, 5, 0]], 5, 0).length === 1 && dest([...K, [7, 4, 1]], 4, 1).length === 3, '兵過河才能橫走');
ok(!dest([[1, 9, 4], [9, 0, 4], [4, 5, 4]], 5, 4).some(t => t % 9 !== 4), '王不見王，中間的子不能走開');
let g = XQ.act(G(put([[1, 9, 3], [9, 0, 4], [4, 1, 0], [4, 5, 8]])), 0, { f: sq(5, 8), t: sq(0, 8) }); ok(g.over && g.win === 0 && g.why === '將死', '雙車將死 ' + g.why);
g = XQ.act(G(put([[1, 9, 5], [9, 0, 3], [7, 2, 4]])), 0, { f: sq(2, 4), t: sq(1, 4) }); ok(g.over && g.win === 0 && /困斃/.test(g.why), '困斃 ' + g.why);
ok(oops(() => XQ.act(G(put([...K, [4, 9, 3], [12, 5, 4]])), 0, { f: sq(9, 3), t: sq(8, 3) }), /將軍/), '被將軍時要應將');
// 炮將軍的隔子炮座
ok(XQ.act(G(put([[1, 9, 3], [9, 0, 4], [6, 7, 1], [7, 3, 4], [12, 5, 0]])), 0, { f: sq(7, 1), t: sq(7, 4) }).ch, '炮架將軍');
// 長將：紅方一直將軍，第三次同局面要被擋
g = G(put([[1, 9, 3], [9, 0, 4], [4, 5, 8], [12, 3, 0], [12, 4, 0], [15, 3, 2]])); const seq = [[sq(5, 8), sq(0, 8)], [sq(0, 4), sq(1, 4)], [sq(0, 8), sq(1, 8)], [sq(1, 4), sq(0, 4)], [sq(1, 8), sq(0, 8)], [sq(0, 4), sq(1, 4)], [sq(0, 8), sq(1, 8)], [sq(1, 4), sq(0, 4)]]; for (const [f, t] of seq) g = XQ.act(g, g.turn, { f, t }); ok(oops(() => XQ.act(g, 0, { f: sq(1, 8), t: sq(0, 8) }), /長將/), '長將要換一手'); ok(!XQ.moves(g, sq(1, 8)).includes(sq(0, 8)), '長將的點不顯示');
// 重複三次（沒有將軍）算和
g = G(put([[1, 9, 3], [9, 0, 4], [4, 5, 8], [12, 3, 0]])); for (let i = 0; !g.over && i < 20; i++) { const [f, t] = [[sq(5, 8), sq(6, 8)], [sq(3, 0), sq(2, 0)], [sq(6, 8), sq(5, 8)], [sq(2, 0), sq(3, 0)]][i % 4]; g = XQ.act(g, g.turn, { f, t }); } ok(g.over && g.win === -1 && /三次/.test(g.why), '同局面三次算和 ' + g.why);
// 悔棋、提和、認輸
g = XQ.init(2); const b0 = g.b.join(), t0 = g.turn; for (let i = 0; i < 2; i++) g = XQ.act(g, g.turn, XQ.ai(g, g.turn, 1, 20)); g = XQ.act(g, g.turn, { ask: 'u' }); ok(g.ph === 'ask' && g.turn !== t0, '悔棋要問對方'); g = XQ.act(g, g.turn, { yes: 1 }); ok(g.b.join() === b0 && g.turn === t0 && !g.h.length, '悔棋回到原樣');
ok(oops(() => XQ.act(g, g.turn, { ask: 'u' }), /還沒有棋/), '沒棋可悔'); g = XQ.act(g, g.turn, { res: 1 }); ok(g.over && g.pts[t0] === -1, '認輸');
// 棋譜
ok(XQ.note(XQ.START, sq(7, 7), sq(7, 4)) === '炮二平五', XQ.note(XQ.START, sq(7, 7), sq(7, 4))); ok(XQ.note(XQ.START, sq(0, 7), sq(2, 6)) === '馬8進7', XQ.note(XQ.START, sq(0, 7), sq(2, 6))); ok(XQ.note(put([...K, [4, 5, 0], [4, 8, 0]]), sq(8, 0), sq(8, 2)) === '後俥平七', '前後俥');
// 分隊：三、四人輪流
for (const n of [3, 4]) { g = XQ.init(n); const o = []; for (let i = 0; i < 8; i++) { o.push(g.turn); g = XQ.act(g, g.turn, XQ.ai(g, g.turn, 1, 15)); } ok(new Set(o).size === n, n + ' 人都有輪到 ' + o); ok(o.every((s, i) => XQ.seatSide(g, s) === i % 2), '兩隊交替 ' + o); }

// 3. 電腦：會一步殺、不會送車、自己對下能下完
g = G(put([[1, 9, 3], [9, 0, 4], [4, 1, 0], [4, 5, 8], [12, 6, 1]])); let a = XQ.ai(g, 0, 1, 200); ok(XQ.act(g, 0, a).over, '一步殺要看到 ' + JSON.stringify(a));
const N = +process.env.N || 12, MS = +process.env.MS || 60, res = [0, 0, 0], len = [], why = {}; let deep = [], lv1 = 0, slow = 0;
for (let k = 0; k < N; k++) {
  g = XQ.init(2); const strong = k % 2; let ply = 0;
  while (!g.over && ply < 600) { const lv = XQ.seatSide(g, g.turn) === strong ? 1 : 0, t = Date.now(); a = XQ.ai(g, g.turn, lv, MS); slow = Math.max(slow, Date.now() - t); g = XQ.act(g, g.turn, a); ply++; ok(JSON.stringify(g).length < 6000, '資料太大'); ok(g.h.length <= 130 && g.b.filter(x => x === 1).length === 1 && g.b.filter(x => x === 9).length === 1, '帥不見了'); if (bad > 5) break; }
  len.push(ply); why[g.why] = (why[g.why] || 0) + 1; if (g.win === strong) lv1++; ok(g.over, '下不完');
}
console.log(`認真對放水 ${N} 盤，認真贏 ${lv1}；平均 ${len.reduce((x, y) => x + y, 0) / N | 0} 步，最久一手 ${slow} 毫秒`, why); ok(lv1 >= N * .8, '認真的電腦應該贏多數');
let W = {}, L2 = []; for (let k = 0; k < Math.ceil(N / 2); k++) { g = XQ.init(2); let ply = 0; while (!g.over && ply < 600) { g = XQ.act(g, g.turn, XQ.ai(g, g.turn, 1, MS)); ply++; } W[g.why] = (W[g.why] || 0) + 1; L2.push(ply); ok(g.over, '認真對認真下不完'); }
console.log('認真對認真', W, L2.join(' ')); const t = XQ.think({ ...XQ.init(2), b: [...XQ.START], c: 0, h: [] }, 420, 12, XQ.legal(XQ.START, 0)); console.log('開局 420 毫秒想到', t.d, '層，', t.nodes, '個局面');
console.log(bad ? `有 ${bad} 個問題` : '象棋規則都對'); process.exit(bad ? 1 : 0);
