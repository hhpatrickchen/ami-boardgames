/* ===== 台灣 16 張麻將 =====
   牌 0~143：0~135 每四張一種（id>>2），136~143 是花牌
   種類 0~8 萬、9~17 筒、18~26 條、27~30 東南西北、31~33 中發白、34~37 春夏秋冬、38~41 梅蘭竹菊
   別人打牌後，有人可以吃碰槓胡時，一個一個輪流問（胡 > 碰槓 > 吃），所以同一時間只有一個人能動作 */
const MJ = (() => {
  const kd = id => id < 136 ? id >> 2 : id - 102, NUM = [...'一二三四五六七八九'], WIND = [...'東南西北'], KEEP = 16, BASE = 30, PER = 10;
  const name = k => k < 27 ? NUM[k % 9] + '萬筒條'[k / 9 | 0] : k < 31 ? WIND[k - 27] + '風' : k < 34 ? ['紅中', '發財', '白板'][k - 31] : '春夏秋冬梅蘭竹菊'[k - 34];
  const count = ids => { const c = Array(34).fill(0); for (const i of ids) if (i < 136) c[i >> 2]++; return c; };
  const windOf = (g, s) => (s - g.dealer + 4) % 4;

  /* ---- 牌理：還差幾張聽牌（-1 是胡了，0 是聽牌） ---- */
  const memo = new Map();   // 一種花色的張數 → t[有沒有眼][幾組] = 最多幾個搭子
  function suit(c, honor) {
    const key = (honor ? 'z' : '') + c.join(''), hit = memo.get(key); if (hit) return hit;
    const best = [Array(6).fill(-1), Array(6).fill(-1)], i = c.findIndex(x => x);
    if (i < 0) best[0][0] = 0;
    else {
      const go = (use, m, t, p) => { const d = [...c]; for (const k of use) d[k]--; const r = suit(d, honor); for (let q = 0; q + p < 2; q++) for (let n = 0; n + m < 6; n++) if (r[q][n] >= 0) best[q + p][n + m] = Math.max(best[q + p][n + m], r[q][n] + t); };
      if (c[i] > 2) go([i, i, i], 1, 0, 0);
      if (c[i] > 1) { go([i, i], 0, 0, 1); go([i, i], 0, 1, 0); }
      if (!honor) { if (i < 7 && c[i + 1] && c[i + 2]) go([i, i + 1, i + 2], 1, 0, 0); if (i < 8 && c[i + 1]) go([i, i + 1], 0, 1, 0); if (i < 7 && c[i + 2]) go([i, i + 2], 0, 1, 0); }
      go([i], 0, 0, 0);
    }
    if (memo.size > 6e4) memo.clear(); memo.set(key, best); return best;
  }
  function shan(c, N) {   // N：手上還要湊幾組
    let G = [Array(6).fill(-1), Array(6).fill(-1)]; G[0][0] = 0;
    for (let s = 0; s < 4; s++) {
      const r = suit(c.slice(s * 9, s === 3 ? 34 : s * 9 + 9), s === 3), H = [Array(6).fill(-1), Array(6).fill(-1)];
      for (let p = 0; p < 2; p++) for (let m = 0; m < 6; m++) if (G[p][m] >= 0) for (let q = 0; q + p < 2; q++) for (let n = 0; n + m < 6; n++) if (r[q][n] >= 0) H[p + q][m + n] = Math.max(H[p + q][m + n], G[p][m] + r[q][n]);
      G = H;
    }
    let v = 99; for (let p = 0; p < 2; p++) for (let m = 0; m <= N; m++) if (G[p][m] >= 0) v = Math.min(v, 2 * (N - m) - Math.min(G[p][m], N - m) - p); return v;
  }
  const need5 = g => s => 5 - g.mel[s].length;
  const own = (g, s) => { const c = count(g.hands[s]); g.mel[s].forEach(m => m.t.forEach(i => c[kd(i)]++)); return c; };
  // 聽哪些牌（手上是沒摸牌的張數）；自己已經用掉四張的不算
  function waits(hand, N, used) { const c = count(hand); if (shan(c, N) !== 0) return []; return range(34).filter(k => { if (c[k] > 3 || used?.[k] > 3) return false; c[k]++; const ok = shan(c, N) < 0; c[k]--; return ok; }); }
  const wins = (c, N) => shan(c, N) < 0;

  /* ---- 算台 ---- */
  function splits(c, N) {   // 所有拆法：[{ eye, set: [[是不是刻子, 種類], …] }]
    const out = [], set = [];
    const run = (i, eye) => {
      while (i < 34 && !c[i]) i++;
      if (i === 34) { if (eye >= 0 && set.length === N) out.push({ eye, set: [...set] }); return; }
      if (c[i] > 1 && eye < 0) { c[i] -= 2; run(i, i); c[i] += 2; }
      if (c[i] > 2) { c[i] -= 3; set.push([1, i]); run(i, eye); set.pop(); c[i] += 3; }
      if (i < 27 && i % 9 < 7 && c[i + 1] && c[i + 2]) { c[i]--; c[i + 1]--; c[i + 2]--; set.push([0, i]); run(i, eye); set.pop(); c[i]++; c[i + 1]++; c[i + 2]++; }
    };
    run(0, -1); return out;
  }
  // x：{ hand 手牌（含胡的那張）, mel, fl, w 胡的種類, self, rob, kong, last, first, wind, round }
  function tai(x) {
    const N = 5 - x.mel.length, open = x.mel.filter(m => m.k !== 'an'), clear = !open.length, c = count(x.hand); let best = null;
    const rest = [...x.hand]; rest.splice(rest.findIndex(i => kd(i) === x.w), 1); const wt = waits(rest, N, null).length, all = [...x.hand, ...x.mel.flatMap(m => m.t)].map(kd);
    const suits = new Set(all.filter(k => k < 27).map(k => k / 9 | 0)), honor = all.some(k => k > 26), mt = x.mel.filter(m => m.k !== 'chi').map(m => kd(m.t[0]));
    for (const d of splits(c, N)) {
      const spots = x.self ? [-1] : [...d.set.map((q, i) => (q[0] ? q[1] === x.w : x.w >= q[1] && x.w <= q[1] + 2) ? i : -2).filter(i => i > -2), ...(d.eye === x.w ? [-1] : [])];
      for (const at of spots.length ? spots : [-1]) {
        const L = [], add = (n, t) => L.push([n, t]), tri = [...mt, ...d.set.filter(q => q[0]).map(q => q[1])], dark = x.mel.filter(m => m.k === 'an').length + d.set.filter((q, i) => q[0] && i !== at).length;
        const winds = tri.filter(k => k > 26 && k < 31), drag = tri.filter(k => k > 30), four = winds.length === 4 ? 2 : winds.length === 3 && d.eye > 26 && d.eye < 31 ? 1 : 0, three = drag.length === 3 ? 2 : drag.length === 2 && d.eye > 30 ? 1 : 0;
        if (x.first) add(x.first === 1 ? '天胡' : '地胡', 16);
        else {
          if (x.self && clear) add('門清自摸', 3); else if (x.self) add('自摸', 1); else if (clear) add('門清', 1);
          if (x.rob) add('搶槓', 1); if (x.kong) add('槓上開花', 1); if (x.last) add(x.self ? '海底撈月' : '河底撈魚', 1);
          if (!x.self && open.length === 5) add('全求人', 2); else if (wt === 1) add('獨聽', 1);
        }
        if (four === 2) add('大四喜', 16); else if (four) add('小四喜', 8);
        else { if (tri.includes(27 + x.wind)) add('門風 ' + WIND[x.wind], 1); if (tri.includes(27 + x.round)) add('圈風 ' + WIND[x.round], 1); }
        if (three === 2) add('大三元', 8); else if (three) add('小三元', 4); else drag.forEach(k => add(name(k), 1));
        if (dark > 4) add('五暗刻', 8); else if (dark === 4) add('四暗刻', 5); else if (dark === 3) add('三暗刻', 2);
        if (!suits.size) add('字一色', 16); else { if (tri.length === 5) add('碰碰胡', 4); if (suits.size === 1) honor ? add('混一色', 4) : add('清一色', 8); }
        const q = d.set[at], side = q && !q[0] && ((x.w === q[1] && q[1] % 9 !== 6) || (x.w === q[1] + 2 && q[1] % 9 !== 0));
        if (!tri.length && !honor && !x.fl.length && !x.self && wt > 1 && side) add('平胡', 2);
        flower(x, add);
        const sumT = sum(L.map(l => l[1])); if (!best || sumT > best.tai) best = { tai: sumT, items: L };
      }
    }
    return best;
  }
  function flower(x, add) { [[0, '春夏秋冬'], [4, '梅蘭竹菊']].forEach(([b, n]) => { const f = x.fl.map(i => i - 136 - b).filter(i => i >= 0 && i < 4); if (f.length === 4) add('花槓 ' + n, 2); else if (f.includes(x.wind)) add('正花 ' + n[x.wind], 1); }); }

  /* ---- 流程 ---- */
  function init(n, opt) { const g = { t: 'mj', n: 0, len: opt.len === false ? 0 : 1, dealer: Math.random() * 4 | 0, lian: 0, past: 0, no: 0, pts: [0, 0, 0, 0], over: false, rank: null, last: null, fx: null }; deal(g); return g; }
  function deal(g, deck = shuffle(range(144))) {
    g.wall = deck; g.hands = range(4).map(() => g.wall.splice(-16)); g.mel = [[], [], [], []]; g.fl = [[], [], [], []]; g.riv = [[], [], [], []]; g.q = []; g.want = null; g.hus = []; g.dis = null; g.add = null; g.res = null; g.fs = null; g.kong = 0; g.calm = 1; g.no++;
    for (let i = 0; i < 4; i++) { const s = (g.dealer + i) % 4, h = g.hands[s]; for (let k = 0; k < h.length; k++) while (h[k] > 135) { g.fl[s].push(h[k]); h[k] = g.wall.shift(); } h.sort((a, b) => a - b); }
    draw(g, g.dealer); g.fs = null;
  }
  function draw(g, s, tail) {   // 摸牌；tail 從尾巴補牌
    g.fs = null; g.dis = null; g.q = []; g.want = null; g.hus = []; g.add = null; g.kong = tail ? 1 : 0;
    for (;;) {
      if (g.wall.length <= KEEP) return settle(g, []);
      const t = tail ? g.wall.shift() : g.wall.pop(); if (t < 136) { g.hands[s].push(t); g.drew = t; g.turn = s; g.ph = 'play'; return g; }
      g.fl[s].push(t); (g.fs ??= { s, t: [] }).t.push(t); tail = 1; if (g.fl[s].length === 8) { g.turn = s; return settle(g, [s], 1); }
    }
  }
  const canHu = (g, s, id) => wins(count(id == null ? g.hands[s] : [...g.hands[s], id]), need5(g)(s));
  function chis(g, s, id) {   // 可以怎麼吃：[[手上兩張], …]
    const k = kd(id), h = g.hands[s], at = x => h.find(i => kd(i) === x), out = []; if (k > 26) return out;
    for (const [a, b] of [[-2, -1], [-1, 1], [1, 2]]) { const x = k + a, y = k + b; if (Math.min(x, k) < 0 || (x / 9 | 0) !== (k / 9 | 0) || (y / 9 | 0) !== (k / 9 | 0)) continue; const p = at(x), q = at(y); if (p != null && q != null) out.push([p, q]); }
    return out;
  }
  function opts(g, s, id, from) {   // 別人打出 id 時，s 能做什麼
    const n = g.hands[s].filter(i => kd(i) === kd(id)).length, o = {}; if (canHu(g, s, id)) o.hu = 1; if (n > 1) o.pon = 1; if (n > 2 && g.wall.length > KEEP) o.kong = 1; if (s === (from + 1) % 4) { const c = chis(g, s, id); if (c.length) o.chi = c; }
    return Object.keys(o).length ? o : null;
  }
  const kongs = (g, s) => { const c = count(g.hands[s]), out = []; if (g.wall.length <= KEEP) return out; c.forEach((n, k) => { if (n > 3 || (n && g.mel[s].some(m => m.k === 'pon' && kd(m.t[0]) === k))) out.push(k); }); return out; };
  const rankOpt = o => o.hu ? 3 : o.pon || o.kong ? 2 : 1;
  function ask(g) {   // 問下一位，或是大家都表態了就處理
    const top = g.hus.length ? 3 : g.want ? (g.want.a.chi ? 1 : 2) : 0;
    while (g.q.length && (g.hus.length ? !g.q[0].o.hu : rankOpt(g.q[0].o) <= top)) g.q.shift();
    if (g.q.length) { g.ph = 'claim'; g.turn = g.q[0].s; return g; }
    if (g.hus.length) return settle(g, g.hus);
    const { s: from, id } = g.dis;
    if (g.add) { const { s, m } = g.add; g.mel[s][m].k = 'kong'; g.mel[s][m].t.push(id); return draw(g, s, 1); }
    if (!g.want) return draw(g, (from + 1) % 4);
    const { s, a } = g.want, k = kd(id), mine = a.chi || g.hands[s].filter(i => kd(i) === k).slice(0, a.kong ? 3 : 2); g.want = null; g.q = [];
    g.riv[from].pop(); g.hands[s] = g.hands[s].filter(i => !mine.includes(i)); g.calm = 0;
    g.mel[s].push({ k: a.chi ? 'chi' : a.kong ? 'kong' : 'pon', f: from, t: a.chi ? [mine[0], id, mine[1]] : [...mine, id] }); g.last = { s, k: a.chi ? 'chi' : a.kong ? 'kong' : 'pon', id }; if (a.kong) g.fx = { s, text: '槓！' };
    if (a.kong) return draw(g, s, 1); g.dis = null; g.drew = null; g.kong = 0; g.turn = s; g.ph = 'play'; return g;
  }
  function settle(g, hus, eight) {   // 胡牌或流局，算分
    const d = [0, 0, 0, 0], self = !g.dis, last = g.wall.length <= KEEP; g.q = []; g.ph = 'sum';
    const hu = hus.map(s => {
      const id = self ? g.drew : g.dis.id, x = { hand: self ? g.hands[s] : [...g.hands[s], id], mel: g.mel[s], fl: g.fl[s], w: kd(id ?? 0), self, rob: !!g.add, kong: self && g.kong, last, wind: windOf(g, s), round: 0, first: self && g.calm && !g.riv[s].length && !g.mel[s].length ? (s === g.dealer ? 1 : 2) : 0 };
      const r = eight ? { tai: 8, items: [['八仙過海', 8]] } : tai(x), zl = 1 + 2 * g.lian, side = s === g.dealer || (!self && g.dis.s === g.dealer), pay = p => BASE + PER * (r.tai + (s === g.dealer || p === g.dealer ? zl : 0));
      for (const p of self ? range(4).filter(p => p !== s) : [g.dis.s]) { d[p] -= pay(p); d[s] += pay(p); }
      const items = [...r.items]; if (side) items.push([g.lian ? `莊家 連${g.lian}拉${g.lian}` : '莊家', zl]);
      return { s, id: eight ? null : id, self, from: self ? -1 : g.dis.s, items, tai: r.tai + (side ? zl : 0), more: self && s !== g.dealer ? zl : 0 };
    });
    g.res = { hu, d }; g.pts = g.pts.map((p, i) => p + d[i]);
    if (hu.length) { const h = hu[0], big = [...h.items].sort((a, b) => b[1] - a[1])[0]; g.last = { s: h.s, k: self ? 'zimo' : 'hu', id: h.id, from: h.from }; g.fx = { s: h.s, text: big?.[1] > 3 && !/莊/.test(big[0]) ? big[0].split(' ')[0] + '！' : hu.length > 1 ? ['', '', '雙響！', '三響！'][hu.length] : self ? '自摸！' : '胡了！', big: 1 }; }
    else { g.last = { s: g.dealer, k: 'dead' }; g.fx = null; }
    const stay = !hu.length || hus.includes(g.dealer); g.next = stay ? { dealer: g.dealer, lian: g.lian + 1, past: g.past } : { dealer: (g.dealer + 1) % 4, lian: 0, past: g.past + 1 };
    if (!g.len || g.next.past > 3) { g.over = true; g.rank = range(4).sort((a, b) => g.pts[b] - g.pts[a]); }
    return g;
  }
  function act(g0, s, a) {
    const g = clone(g0); need(!g.over, '這局結束了'); g.n++;
    if (g.ph === 'sum') { need(a.next, '等下一局開始'); g.fx = null; Object.assign(g, g.next); deal(g); g.last = { s: g.dealer, k: 'next' }; return g; }
    need(g.turn === s && !a.next, '還沒輪到你'); g.fx = null; g.fs = null;
    if (g.ph === 'claim') {
      const { o } = g.q.shift(); g.last = { s, k: 'pass' };
      if (a.hu) { need(o.hu, '這張還不能胡'); g.hus.push(s); }
      else if (a.kong || a.pon) { need(a.kong ? o.kong : o.pon, '湊不成'); g.want = { s, a: a.kong ? { kong: 1 } : { pon: 1 } }; }
      else if (a.chi) { const c = o.chi?.find(c => c.every(i => a.chi.includes(i))); need(c, '這樣不能吃'); if (!g.want) g.want = { s, a: { chi: c } }; }
      else need(a.pass, '選一個動作');
      return ask(g);
    }
    if (a.hu) { need(canHu(g, s) && g.drew != null, '還沒胡牌'); return settle(g, [s]); }
    if (a.k != null) {
      need(kongs(g, s).includes(a.k), '這張不能槓'); const m = g.mel[s].findIndex(m => m.k === 'pon' && kd(m.t[0]) === a.k), four = g.hands[s].filter(i => kd(i) === a.k); g.calm = 0; g.fx = { s, text: '槓！' };
      g.hands[s] = g.hands[s].filter(i => kd(i) !== a.k); g.hands[s].sort((x, y) => x - y);
      if (four.length === 4) { g.mel[s].push({ k: 'an', f: s, t: four }); g.last = { s, k: 'an', id: four[0] }; return draw(g, s, 1); }
      g.last = { s, k: 'add', id: four[0] }; g.dis = { s, id: four[0] }; g.add = { s, m }; g.q = range(3).map(i => (s + 1 + i) % 4).filter(p => canHu(g, p, four[0])).map(p => ({ s: p, o: { hu: 1 } })); return ask(g);
    }
    const i = g.hands[s].indexOf(a.d); need(i >= 0, '先選一張要打的牌'); g.hands[s].splice(i, 1); g.hands[s].sort((x, y) => x - y); g.riv[s].push(a.d); g.dis = { s, id: a.d }; g.drew = null; g.last = { s, k: 'd', id: a.d }; g.add = null; g.hus = []; g.want = null; g.kong = 0;
    g.q = range(3).map(k => (s + 1 + k) % 4).map(p => ({ s: p, o: opts(g, p, a.d, s) })).filter(x => x.o).sort((x, y) => rankOpt(y.o) - rankOpt(x.o)); return ask(g);
  }

  /* ---- 電腦 ---- */
  function seen(g, s) { const c = count(g.hands[s]); g.riv.forEach(r => r.forEach(i => c[kd(i)]++)); g.mel.forEach((ms, p) => ms.forEach(m => m.k === 'an' && p !== s ? 0 : m.t.forEach(i => c[kd(i)]++))); return c; }
  function risk(g, s, k) {   // 打這張有多危險：對手吃碰越多、牌越少張越要小心
    let v = 0; const late = Math.max(0, 1 - (g.wall.length - KEEP) / 56), sn = seen(g, s)[k];
    for (let p = 0; p < 4; p++) if (p !== s) { const heat = late * 1.2 + g.mel[p].filter(m => m.k !== 'an').length * .28; if (heat < .7 || g.riv[p].some(i => kd(i) === k)) continue; v += heat * (k > 26 ? [3, 3, 2, 1, 0][sn] : 1.6 + (k % 9 > 1 && k % 9 < 7 ? 1 : 0)); }
    return v;
  }
  function choose(g, s, hand, N, lv) {   // 打哪張：先看離聽牌多近，再看進張多不多
    const c = count(hand), sn = seen(g, s), wd = 27 + windOf(g, s); let best = null; const list = [];
    for (let k = 0; k < 34; k++) if (c[k]) { c[k]--; list.push({ k, sh: shan(c, N) }); c[k]++; }
    const lo = Math.min(...list.map(x => x.sh));
    for (const x of list) {
      let v = -(x.sh - lo) * 60;
      if (x.sh === lo) { c[x.k]--; if (lo > 0 || 1) for (let k = 0; k < 34; k++) if (sn[k] < 4) { if (k < 27 ? !(c[k] || (k % 9 && c[k - 1]) || (k % 9 < 8 && c[k + 1]) || (k % 9 > 1 && c[k - 2]) || (k % 9 < 7 && c[k + 2])) : !c[k]) continue; c[k]++; if (shan(c, N) < lo) v += 4 - sn[k]; c[k]--; } c[x.k]++; }
      if (x.k > 26 && c[x.k] === 1) v += x.k > 30 || x.k === 27 || x.k === wd ? .3 : 1.2; else if (x.k < 27 && (x.k % 9 === 0 || x.k % 9 === 8)) v += .4;
      if (lv) v -= risk(g, s, x.k) * (lo > 1 ? 5 : lo === 1 ? 1.6 : .5); else v += Math.random() * 9;
      v += Math.random() * .2; if (!best || v > best.v) best = { ...x, v };
    }
    return best;
  }
  function ai(g, s, lv) {
    if (g.ph === 'sum') return { next: 1 };
    const h = g.hands[s], N = need5(g)(s);
    if (g.ph === 'claim') {
      const o = g.q[0].o, id = g.dis.id, k = kd(id); if (o.hu && (lv || Math.random() < .5)) return { hu: 1 }; if (!lv && Math.random() < .4) return { pass: 1 };
      const now = shan(count(h), N), after = use => { const r = h.filter(i => !use.includes(i)); return choose(g, s, r, N - 1, 1).sh; }, same = h.filter(i => kd(i) === k), val = k > 30 || k === 27 || k === 27 + windOf(g, s);
      if (o.kong && shan(count(h.filter(i => !same.includes(i))), N - 1) <= now) return { kong: 1 };
      if (o.pon) { const t = after(same.slice(0, 2)); if (t < now || (val && t === now && now > 0)) return { pon: 1 }; }
      if (o.chi) { const b = o.chi.map(c => ({ c, t: after(c) })).sort((x, y) => x.t - y.t)[0]; if (b.t < now) return { chi: b.c }; }
      return { pass: 1 };
    }
    if (g.drew != null && canHu(g, s)) return { hu: 1 };
    for (const k of kongs(g, s)) { const c = count(h), four = c[k] === 4, base = choose(g, s, h, N, 1).sh; c[k] = 0; if (shan(c, four ? N - 1 : N) <= base) return { k }; }
    const b = choose(g, s, h, N, lv), same = h.filter(i => kd(i) === b.k); return { d: same.includes(g.drew) ? g.drew : same[0] };
  }
  // 給畫面用：打哪張會聽牌 → 聽什麼
  function ting(g, s) {
    const h = g.hands[s], N = need5(g)(s), used = own(g, s), out = {}; if (h.length % 3 !== 2) return out;
    for (const k of new Set(h.map(kd))) { const r = [...h]; r.splice(r.findIndex(i => kd(i) === k), 1); const w = waits(r, N, used); if (w.length) out[k] = w; }
    return out;
  }
  return { name: '麻將', min: 4, max: 4, KEEP, WIND, kd, tname: name, count, windOf, shan, waits: (g, s) => waits(g.hands[s], need5(g)(s), own(g, s)), tai, splits, seen, ting, canHu, kongs, chis, deal, init, act, ai };
})();
GAMES.mj = MJ;
