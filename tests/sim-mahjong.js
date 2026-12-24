// 麻將：牌理、算台、流程規則，加上電腦大量對打
const fs = require('fs'), assert = require('assert');
for (const f of ['engine', 'mahjong']) (0, eval)(fs.readFileSync(__dirname + `/../src/${f}.js`, 'utf8').replace(/^const (\w+)/gm, 'var $1').replace('class Oops', 'var Oops=class'));
// 「123m 東東東」這種寫法 → 牌的編號；m 萬 p 筒 s 條
const Z = '東南西北中發白', F = '春夏秋冬梅蘭竹菊';
const T = (str, used = {}) => { const out = [], put = k => { const n = used[k] = (used[k] || 0) + 1; assert(n < 5, '同一種超過四張 ' + k); out.push(k * 4 + n - 1); }; for (const w of str.split(' ').filter(Boolean)) { const s = 'mps'.indexOf(w.at(-1)); if (s >= 0) for (const c of w.slice(0, -1)) put(s * 9 + +c - 1); else for (const c of w) put(27 + Z.indexOf(c)); } return out; };
const calc = (hand, win, o = {}) => {
  const u = {}, h = T(hand + ' ' + win, u), mel = (o.mel || []).map(([k, t]) => ({ k, f: 0, t: T(t, u) }));
  assert.equal(h.length + mel.length * 3, 17, '張數不對'); assert(MJ.shan(MJ.count(h), 5 - mel.length) < 0, '沒胡：' + hand);
  return MJ.tai({ hand: h, mel, fl: [...(o.fl || '')].map(c => 136 + F.indexOf(c)), w: MJ.kd(h.at(-1)), self: !!o.self, rob: !!o.rob, kong: !!o.kong, last: !!o.last, first: o.first || 0, wind: o.wind ?? 1, round: 0 });
};
const is = (label, r, want) => { const got = r.items.map(i => i[0] + i[1]).sort(); assert.deepEqual(got, [...want].sort(), label + '：' + got.join(' ')); };
is('門清平胡', calc('123m 456m 234p 678p 45s 99s', '6s'), ['門清1', '平胡2']);
is('有花就不是平胡', calc('123m 456m 234p 678p 45s 99s', '6s', { fl: '春' }), ['門清1']);
is('自摸不算平胡', calc('123m 456m 234p 678p 45s 99s', '6s', { self: 1 }), ['門清自摸3']);
is('邊張獨聽', calc('123m 456m 234p 678p 12s 99s', '3s'), ['門清1', '獨聽1']);
is('中洞獨聽', calc('123m 456m 234p 678p 46s 99s', '5s'), ['門清1', '獨聽1']);
is('有字的眼不是平胡', calc('123m 456m 234p 678p 45s 東東', '6s'), ['門清1']);
is('吃過也能平胡', calc('456m 234p 678p 45s 99s', '6s', { mel: [['chi', '123m']] }), ['平胡2']);
is('正花和三元牌', calc('123m 456m 234p 中中 99s', '中', { mel: [['pon', '555s']], fl: '夏蘭春' }), ['紅中1', '正花 夏1', '正花 蘭1']);
is('門風圈風', calc('123m 456m 99s 23p', '4p', { mel: [['pon', '東東東'], ['pon', '南南南']] }), ['門風 南1', '圈風 東1']);
is('東家的東風算兩台', calc('123m 456m 789m 99s 23p', '4p', { mel: [['pon', '東東東']], wind: 0 }), ['門風 東1', '圈風 東1']);
is('全求人不另計獨聽', calc('9s', '9s', { mel: [['chi', '123m'], ['chi', '456m'], ['chi', '234p'], ['pon', '555s'], ['pon', '888s']] }), ['全求人2']);
is('放槍來的刻子不算暗刻', calc('111m 333p 55s 99s 456m 789p', '5s'), ['門清1']);
is('自摸的刻子算暗刻', calc('111m 333p 55s 99s 456m 789p', '5s', { self: 1 }), ['門清自摸3', '三暗刻2']);
is('四暗刻碰碰胡', calc('111m 333p 555s 777s 99m 22p', '9m'), ['門清1', '四暗刻5', '碰碰胡4']);
is('五暗刻', calc('111m 333p 555s 777s 999m 8p', '8p'), ['門清1', '獨聽1', '五暗刻8', '碰碰胡4']);
is('暗槓算暗刻也還是門清', calc('111m 333p 456s 789s 9p', '9p', { mel: [['an', '777m']] }), ['門清1', '獨聽1', '三暗刻2']);
is('混一色', calc('123m 456m 789m 東東東 5m', '5m', { mel: [['pon', '中中中']] }), ['圈風 東1', '紅中1', '混一色4', '獨聽1']);
is('清一色', calc('123m 456m 789m 234m 9m', '9m', { mel: [['chi', '678m']] }), ['清一色8', '平胡2']);
is('小三元', calc('123m 456p 789s 中中 發發', '中', { mel: [['pon', '白白白']] }), ['小三元4']);
is('大三元', calc('123m 中中中 發發 99p', '發', { mel: [['pon', '白白白'], ['chi', '789s']] }), ['大三元8']);
is('小四喜', calc('123m 東東東 南南 北北', '北', { mel: [['pon', '西西西'], ['pon', '555p']] }), ['小四喜8']);
is('大四喜', calc('東東東 南南南 55p 北北', '北', { mel: [['pon', '西西西'], ['pon', '888p']] }), ['大四喜16', '混一色4', '碰碰胡4']);
is('字一色', calc('東東東 南南南 中中 發發', '發', { mel: [['pon', '西西西'], ['pon', '白白白']] }), ['字一色16', '小三元4', '門風 南1', '圈風 東1']);
is('天胡', calc('123m 456m 234p 678p 45s 99s', '6s', { self: 1, first: 1, wind: 0 }), ['天胡16']);
is('地胡加花槓', calc('123m 456m 234p 678p 45s 99s', '6s', { self: 1, first: 2, fl: '春夏秋冬' }), ['地胡16', '花槓 春夏秋冬2']);
is('槓上開花海底', calc('123m 456m 234p 678p 45s 99s', '6s', { self: 1, kong: 1, last: 1 }), ['門清自摸3', '槓上開花1', '海底撈月1']);
is('搶槓', calc('123m 456m 234p 678p 45s 99s', '6s', { rob: 1 }), ['門清1', '搶槓1', '平胡2']);
is('自動挑台數最多的拆法', calc('111222333m 678p 55s 99s', '9s', { self: 1 }), ['門清自摸3', '四暗刻5']);
assert(MJ.shan(MJ.count(T('123m 456m 234p 678p 45s 99s')), 5) === 0); assert(MJ.shan(MJ.count(T('147m 258p 369s 東南西北中發白')), 5) >= 8);
console.log('算台 ok');

/* 牌理：跟「一張一張換」的暴力搜尋比對 */
const brute = (c, N) => { if (MJ.splits([...c], N).length) return true; return false; };
for (let i = 0; i < 4000; i++) { // 由五組加一對隨機湊出來的一定要判胡，換掉一張後要跟拆牌法一致
  const c = Array(34).fill(0); let n = 0; while (n < 5) { const k = Math.random() * 34 | 0; if (Math.random() < .35) { if (c[k] > 1) continue; c[k] += 3; } else { if (k > 26 || k % 9 > 6 || c[k] > 3 || c[k + 1] > 3 || c[k + 2] > 3) continue; c[k]++; c[k + 1]++; c[k + 2]++; } n++; }
  let e; do e = Math.random() * 34 | 0; while (c[e] > 2); c[e] += 2; assert(MJ.shan(c, 5) < 0); const on = range(34).filter(k => c[k]), a = on[Math.random() * on.length | 0]; c[a]--; assert.equal(MJ.shan(c, 5), 0, '少一張應該是聽牌');
  const w = MJ.waits({ hands: [c.flatMap((x, k) => range(x).map(j => k * 4 + j))], mel: [[]] }, 0); assert(w.includes(a) || c[a] > 3); for (let k = 0; k < 34; k++) if (c[k] < 4) { c[k]++; assert.equal(MJ.shan(c, 5) < 0, brute(c, 5)); c[k]--; }
}
console.log('牌理 ok');

/* 流程：排好牌山，檢查吃碰槓胡的先後 */
const setup = (hands, turn = 0, extra = {}) => { const u = {}, g = MJ.init(4, {}); g.dealer = 0; g.hands = hands.map(h => T(h, u)); const all = new Set(g.hands.flat()); g.wall = range(136).filter(i => !all.has(i)); g.mel = [[], [], [], []]; g.fl = [[], [], [], []]; g.riv = [[], [], [], []]; g.turn = turn; g.ph = 'play'; g.drew = g.hands[turn].at(-1); g.calm = 0; g.dis = null; g.q = []; return Object.assign(g, extra); };
const find = (g, s, k) => g.hands[s].find(i => MJ.kd(i) === k), k5p = 9 + 4;
{ // 0 打 5 筒：1 能吃、2 能碰、3 能胡 → 先問 3，再問 2，最後問 1
  const g = setup(['19m 19p 5p 19s 東東東南南南西西北北', '46p 4455m 3344s 東中中發發白', '55p 22m 778899s 北白白白西中', '123m 456m 789m 11s 345s 67p']);
  const id = find(g, 0, k5p); let r = MJ.act(g, 0, { d: id }); assert.equal(r.turn, 3); assert(r.q[0].o.hu);
  const hu = MJ.act(r, 3, { hu: 1 }); assert.equal(hu.ph, 'sum'); assert.equal(hu.pts[0], -hu.pts[3]); assert.equal(hu.pts[1], 0); assert(hu.res.hu[0].items.some(i => i[0] === '莊家'));
  r = MJ.act(r, 3, { pass: 1 }); assert.equal(r.turn, 2); assert(r.q[0].o.pon); const p = MJ.act(r, 2, { pon: 1 }); assert.equal(p.turn, 2); assert.equal(p.ph, 'play'); assert.equal(p.mel[2][0].k, 'pon'); assert.equal(p.riv[0].length, 0); assert.throws(() => MJ.act(p, 2, { hu: 1 }));
  r = MJ.act(r, 2, { pass: 1 }); assert.equal(r.turn, 1); const c = MJ.act(r, 1, { chi: r.q[0].o.chi[0] }); assert.deepEqual(c.mel[1][0].t.map(MJ.kd), [k5p - 1, k5p, k5p + 1]);
  r = MJ.act(r, 1, { pass: 1 }); assert.equal(r.turn, 1); assert.equal(r.ph, 'play'); assert.equal(r.hands[1].length, g.hands[1].length + 1);
}
{ // 一炮雙響：兩家都胡，放槍的付兩份
  const g = setup(['19m 19p 5p 19s 東東東南南南西西北北', '123m 11p 345s 678s 789p 67p', '3399m 6677s 北白白白西中發發', '456m 789m 22m 234s 46p 888m']);
  let r = MJ.act(g, 0, { d: find(g, 0, k5p) }); assert.equal(r.turn, 1); r = MJ.act(r, 1, { hu: 1 }); assert.equal(r.turn, 3); r = MJ.act(r, 3, { hu: 1 }); assert.equal(r.res.hu.length, 2); assert.equal(r.pts[0], -r.pts[1] - r.pts[3]); assert.equal(r.fx.text, '雙響！');
}
{ // 加槓被搶
  const g = setup(['19m 19s 東東東南南南西西北 5p', '123m 11p 345s 678s 789p 67p', '3399m 6677s 北白白白西中發發', '456m 789m 22m 234s 46p 888m']);
  g.mel[0] = [{ k: 'pon', f: 2, t: [1, 2, 3].map(i => k5p * 4 + i) }];
  assert(MJ.kongs(g, 0).includes(k5p)); let r = MJ.act(g, 0, { k: k5p }); assert.equal(r.turn, 1); assert.deepEqual(r.q[0].o, { hu: 1 }); const h = MJ.act(MJ.act(r, 1, { hu: 1 }), 3, { pass: 1 }); assert.equal(h.res.hu.length, 1); assert(h.res.hu[0].items.some(i => i[0] === '搶槓'));
  r = MJ.act(r, 1, { pass: 1 }); r = MJ.act(r, 3, { pass: 1 }); assert.equal(r.turn, 0); assert.equal(r.mel[0][0].k, 'kong'); assert.equal(r.mel[0][0].t.length, 4); assert.equal(r.kong, 1);
}
{ // 花牌從尾巴補；湊滿八張直接胡
  const g = MJ.init(4, {}); g.dealer = 2; g.calm = 0; g.fl = [[136, 137, 138, 139, 140, 141, 142], [], [], []]; const out = new Set([...g.hands.flat(), ...g.fl.flat(), 143]); g.wall = [...range(136).filter(i => !out.has(i)), 143]; g.turn = 3; g.ph = 'play'; g.dis = null; g.hands[3] = T('147m 258p 369s 東南西北 東南西北'); g.hands[0] = T('147m 258p 369s 中發白 1p 4p 7p 1s', { 0: 1, 3: 1, 6: 1 }).slice(0, 16); g.hands[1] = T('9m 9m 9p 9p', {}); g.hands[2] = [];
  const r = MJ.act(g, 3, { d: g.hands[3].at(-1) }); let x = r; while (x.ph === 'claim') x = MJ.act(x, x.turn, { pass: 1 }); assert.equal(x.ph, 'sum'); assert.equal(x.res.hu[0].items[0][0], '八仙過海'); assert.equal(x.pts[0], -(x.pts[1] + x.pts[2] + x.pts[3])); assert.equal(x.pts[0], 3 * (30 + 80) + 10);
}
console.log('流程 ok');

/* 電腦對打：每一步檢查張數、分數 */
const st = { n: 0, dead: 0, self: 0, ron: 0, multi: 0, tai: 0, turns: 0, ms: 0, acts: 0 }, items = {}, lvWin = [0, 0];
const check = g => { const all = [...g.hands.flat(), ...g.mel.flat().flatMap(m => m.t), ...g.fl.flat(), ...g.riv.flat(), ...g.wall]; if (g.add && g.ph !== 'play') all.push(g.dis.id); assert.equal(new Set(all).size, all.length, '牌重複'); assert.equal(all.length, 144, '牌不見了 ' + all.length); assert.equal(sum(g.pts), 0); g.hands.forEach((h, s) => { const n = h.length + g.mel[s].length * 3, more = g.ph === 'play' ? g.turn === s : g.ph === 'sum' && g.res.hu[0]?.self && g.res.hu[0].s === s && g.res.hu[0].id != null; if (g.ph !== 'sum' && !(g.add && g.add.s === s)) assert.equal(n, more ? 17 : 16, `張數 ${n} ${g.ph}`); }); };
const end = Date.now() + (+process.env.SEC || 60) * 1000; let matches = 0;
while (Date.now() < end) {
  const lv = [1, 0, 1, 0], one = matches % 3 === 0; let g = MJ.init(4, { len: !one }), hands = 0;
  for (let t = 0; !g.over; t++) { assert(t < 20000, '走不完'); check(g); if (g.ph === 'sum') hands++; const t0 = process.hrtime.bigint(), a = MJ.ai(g, g.turn, lv[g.turn]), ms = Number(process.hrtime.bigint() - t0) / 1e6; st.ms = Math.max(st.ms, ms); st.acts++; const p = g; g = MJ.act(g, g.turn, a);
    if (g.ph === 'sum' && p.ph !== 'sum') { st.n++; st.turns += sum(g.riv.map(r => r.length)); if (!g.res.hu.length) st.dead++; else { g.res.hu[0].self ? st.self++ : st.ron++; if (g.res.hu.length > 1) st.multi++; for (const h of g.res.hu) { st.tai += h.tai; lvWin[lv[h.s]]++; h.items.forEach(i => { const k = i[0].split(' ')[0]; items[k] = (items[k] || 0) + 1; }); } } } }
  assert.equal(JSON.stringify([...g.rank].sort()), '[0,1,2,3]'); if (one) assert.equal(g.no, 1); else assert(g.no >= 4); matches++;
}
console.log(`${matches} 場 ${st.n} 局都打得完：自摸 ${st.self}、放槍 ${st.ron}（多響 ${st.multi}）、流局 ${st.dead}，平均每局打出 ${(st.turns / st.n).toFixed(0)} 張、${(st.tai / (st.self + st.ron)).toFixed(1)} 台；電腦想最久 ${st.ms.toFixed(0)} ms`);
console.log('胡牌次數 認真', lvWin[1], ' 放水', lvWin[0]); console.log(Object.entries(items).sort((a, b) => b[1] - a[1]).map(x => x.join(' ')).join('、'));
