// 跳棋完賽換位：有人先完成時，被他關在家裡的棋子要換出來，牌局一定走得完（以前六人超級跳約一成會卡死）
const fs = require('fs'), assert = require('assert');
eval(fs.readFileSync(__dirname + '/../src/engine.js', 'utf8').replace(/^const (\w+)/gm, 'var $1').replace('class Oops', 'var Oops=class'));
const goal = CC.homes[3], open = range(CC.cells.length).filter(c => CC.corner[c] < 0), park = open.slice(-9), E = [[], [], [], [], [], []];
const tip = goal.find(c => Math.max(...CC.cells[c].map(Math.abs)) === 8), rest = goal.filter(c => c !== tip);
const setup = () => {   // 0 號只差一步，3 號有一顆卡在自己家的尖端
  const g = CC.init(6, { far: false }), step = c => [...CC.moves({ ...g, p: E }, 0, c).keys()].find(x => open.includes(x) && !park.includes(x));
  const last = rest.find(step), from = step(last), out = open.find(c => c !== from && !park.includes(c));
  g.p[3] = [tip, ...park]; g.p[0] = [from, out, ...rest.filter(c => c !== last)]; g.turn = 0; return { g, from, last, out };
};
{ // 正常完賽：馬上換位
  const { g, from, last, out } = setup(), r = CC.act(g, 0, { from, to: last });
  assert.deepEqual(r.rank, [0]); assert.equal(CC.inGoal(r, 0), 10); assert.equal(r.p[3][0], out); assert.deepEqual(r.last.sw, [[0, 3]]);
}
{ // 舊版留下來的卡死牌局：下一手就解開
  const { g, from, last, out } = setup(); g.p[0][0] = last; g.rank = [0]; g.turn = 1; const c = g.p[1].find(c => CC.moves(g, 1, c).size), to = [...CC.moves(g, 1, c).keys()][0], r = CC.act(g, 1, { from: c, to });
  assert(!r.p[3].includes(tip)); assert.equal(CC.inGoal(r, 0), 10); assert.equal(new Set(r.p.flat()).size, 60);
}
for (const [n, far, k] of [[6, true, 60], [6, false, 15], [5, true, 20], [4, true, 20], [2, false, 10]]) {
  let sw = 0, long = 0;
  for (let i = 0; i < k; i++) { let g = CC.init(n, { far }), t = 0, w = 0; while (!g.over) { assert(++t < 1500, '卡住了'); g = CC.act(g, g.turn, CC.ai(g, g.turn, 0)); w ||= g.last.sw ? 1 : 0; assert.equal(new Set(g.p.flat()).size, n * 10); } assert.equal(new Set(g.rank).size, n); sw += w; long = Math.max(long, t); }
  console.log(`${n} 人${far ? '超級跳' : ''} ${k} 盤都走完，${sw} 盤有換位，最長 ${long} 步`);
}
{ // 認輸：棋子收走、不擋路、排最後；不用等輪到自己；輪到的人不變；越早認輸越後面
  let g = CC.init(4, {}); g.turn = 1; g = CC.act(g, 1, { res: 1, s: 3 }); assert(!g.over && g.turn === 1 && !g.p[3].length && g.out.join() === '3' && g.last.k === 'res'); assert.throws(() => CC.act(g, 1, { res: 1, s: 3 }), /已經下完/);
  g = CC.act(g, 1, { res: 1, s: 1 }); assert(!g.over && g.turn === 2, '認輸的人正好輪到，要換下一位'); for (let i = 0; i < 40; i++) { assert([0, 2].includes(g.turn)); g = CC.act(g, g.turn, CC.ai(g, g.turn, 1)); } g = CC.act(g, g.turn, { res: 1, s: 0 }); assert(g.over); assert.deepEqual(g.rank, [2, 0, 1, 3]); assert.deepEqual(g.pts, [2, 1, 3, 0]);
  g = CC.act(CC.init(2, {}), 0, { res: 1, s: 1 }); assert(g.over && g.why === '認輸' && g.pts.join() === '1,0'); g = CC.act(CC.init(3, {}), 0, { res: 1, s: 0, end: 1 }); assert(g.over && g.rank.at(-1) === 0 && g.rank.length === 3, '只剩電腦就直接結束');
  const old = CC.init(3, {}); delete old.out; assert(CC.act(old, old.turn, CC.ai(old, old.turn, 1)).out, '更新前的牌局還能繼續');
  for (let i = 0; i < 20; i++) { let g = CC.init(6, { far: i % 2 }), t = 0; while (!g.over) { assert(++t < 1500, '有人認輸後卡住'); g = t % 40 === 20 && g.out.length < 4 ? CC.act(g, g.turn, { res: 1, s: g.turn }) : CC.act(g, g.turn, CC.ai(g, g.turn, 0)); } assert.equal(new Set(g.rank).size, 6); } console.log('認輸都正常');
}
