// 大老二：這一輪 PASS 過就不能再出，輪到時直接跳過；其他三家都 PASS 後由最後出牌的人重新出
const fs = require('fs'), assert = require('assert');
eval(fs.readFileSync(__dirname + '/../src/engine.js', 'utf8').replace(/^const (\w+)/gm, 'var $1').replace('class Oops', 'var Oops=class'));
const C = s => s.split(' ').map(x => B2.FACE.indexOf(x.slice(0, -1)) * 4 + 'CDHS'.indexOf(x.slice(-1))), one = s => ({ cards: C(s) });
{
  let g = B2.init(); g.hands = ['3C 7C JC 2C 5C', '4D 8D QD 5D 6D', '9H KH 6H 7H 8H', '5S 10S AS 9S 6S'].map(C); g.turn = 0; g.first = true;
  g = B2.act(g, 0, one('3C')); g = B2.act(g, 1, { pass: 1 }); assert.equal(g.turn, 2); g = B2.act(g, 2, one('9H')); g = B2.act(g, 3, one('10S')); g = B2.act(g, 0, one('JC'));
  assert.equal(g.turn, 2, '1 號 PASS 過，要跳過他'); assert(B2.isOut(g, 1)); assert.throws(() => B2.act({ ...g, turn: 1 }, 1, one('QD')), /已經 PASS/);
  g = B2.act(g, 2, { pass: 1 }); assert.equal(g.turn, 3); g = B2.act(g, 3, one('AS')); assert.equal(g.turn, 0, '只剩 0 和 3 在搶'); g = B2.act(g, 0, { pass: 1 });
  assert.equal(g.turn, 3, '大家都 PASS，3 號重新出'); assert.equal(g.top, null); assert(![0, 1, 2, 3].some(i => B2.isOut(g, i)), '新的一輪大家都回來'); assert.throws(() => B2.act(g, 3, { pass: 1 }));
  g = B2.act(g, 3, one('5S')); assert.equal(g.turn, 0); g = B2.act(g, 0, one('7C')); g = B2.act(g, 1, one('8D')); assert.equal(g.turn, 2);
}
const w = [0, 0], N = 600; let T = 0, rounds = 0;
for (let k = 0; k < N; k++) {
  let g = B2.init(), t = 0, out = new Set();
  while (!g.over) {
    assert(++t < 400, '走不完'); const s = g.turn, a = B2.ai(g, s, s % 2); if (!g.top) { out = new Set(); rounds++; }
    assert(!out.has(s), 'PASS 過又輪到'); if (a.pass) out.add(s); g = B2.act(g, s, a);
  }
  T += t; w[g.rank[0] % 2]++; assert.equal(sum(g.pts), 0);
}
console.log(`${N} 盤都走得完，平均 ${(T / N).toFixed(0)} 手、${(rounds / N).toFixed(1)} 輪；贏的次數 認真 ${w[1]}、放水 ${w[0]}`);
