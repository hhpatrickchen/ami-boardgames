/* ===== 遊戲規則引擎：純資料，不碰畫面 =====
   每款遊戲都有 init / act / ai，狀態是純 JSON，方便連線同步 */
const clone = o => JSON.parse(JSON.stringify(o));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const range = n => [...Array(n).keys()];
const sum = a => a.reduce((x, y) => x + y, 0);
class Oops extends Error {}
const need = (ok, msg) => { if (!ok) throw new Oops(msg); };

/* ---------- 跳棋 ---------- */
const CC = (() => {
  const cells = [], at = {}, id = p => at[p[0] + ',' + p[1]] ?? -1;
  for (let z = -8; z <= 8; z++) for (let x = -8; x <= 8; x++) {
    const y = -x - z, hi = Math.max(x, y, z), lo = Math.min(x, y, z);
    if (hi <= 4 || lo >= -4) { at[x + ',' + y] = cells.length; cells.push([x, y, z]); }
  }
  const rot = ([x, y, z]) => [-z, -x, -y];
  const turnBy = (p, k) => { for (; k > 0; k--) p = rot(p); return p; };
  const R = range(6).map(k => cells.map(p => id(turnBy(p, k))));          // R[k][i]：格子 i 轉 k 個 60 度
  const home0 = cells.map((p, i) => p[2] > 4 ? i : -1).filter(i => i >= 0);
  const homes = range(6).map(k => home0.map(i => R[k][i]));
  const corner = cells.map((_, i) => homes.findIndex(h => h.includes(i)));
  const tips = range(6).map(k => R[k][id([-4, -4, 8])]);
  const dirs = [[1, -1, 0], [1, 0, -1], [0, 1, -1], [-1, 1, 0], [-1, 0, 1], [0, -1, 1]];
  const nb = cells.map(p => dirs.map(d => id([p[0] + d[0], p[1] + d[1]])));
  const dist = (a, b) => Math.max(...range(3).map(i => Math.abs(cells[a][i] - cells[b][i])));
  const SEATS = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 3, 4, 5] };
  const occOf = g => { const o = Array(cells.length).fill(-1); g.p.forEach((a, s) => a.forEach(c => o[c] = s)); return o; };

  // 回傳 Map(目的地 -> 前一格)，from 自己當作空格
  function reach(occ, from, far) {
    const seen = new Map([[from, -1]]), q = [from], free = c => c >= 0 && (occ[c] < 0 || c === from);
    while (q.length) {
      const i = q.shift();
      for (let d = 0; d < 6; d++) {
        let j = nb[i][d], k = 1;
        while (far && free(j)) { j = nb[j][d]; k++; }
        if (j < 0 || free(j)) continue;
        let ok = true;
        for (let m = 0; m < k && ok; m++) { j = nb[j][d]; ok = free(j); }
        if (ok && !seen.has(j)) { seen.set(j, i); q.push(j); }
      }
    }
    for (const j of nb[from]) if (j >= 0 && occ[j] < 0 && !seen.has(j)) seen.set(j, from);
    seen.delete(from);
    return seen;
  }
  const canStop = (g, s, c) => corner[c] < 0 || corner[c] === g.home[s] || corner[c] === (g.home[s] + 3) % 6;
  function moves(g, s, from) {
    const m = reach(occOf(g), from, g.far), out = new Map();
    for (const to of m.keys()) if (canStop(g, s, to)) {
      const path = [to]; let c = to;
      while (m.has(c)) { c = m.get(c); path.unshift(c); }
      out.set(to, path);
    }
    return out;
  }
  const inGoal = (g, s) => g.p[s].filter(c => corner[c] === (g.home[s] + 3) % 6).length;
  function finished(g, s) {
    const n = inGoal(g, s); if (n === 10) return true;
    const o = occOf(g);
    return n >= 7 && homes[(g.home[s] + 3) % 6].every(c => o[c] >= 0);   // 對手賴著不走也算贏
  }
  // 完賽的人不再移動，還留在他終點裡的對手棋子會被永遠關住，所以跟他還在外面的棋子換位
  function swapOut(g, s) {
    const goal = homes[(g.home[s] + 3) % 6], out = range(10).filter(i => !goal.includes(g.p[s][i])), sw = [];
    g.p.forEach((ps, o) => { if (o !== s) ps.forEach((c, i) => { if (!goal.includes(c) || !out.length) return; const k = out.pop(); ps[i] = g.p[s][k]; g.p[s][k] = c; sw.push(o); }); });
    return sw;
  }
  function init(n, opt) {
    const home = SEATS[n];
    return { t: 'cc', n: 0, home, far: !!opt.far, p: home.map(h => [...homes[h]]), prev: home.map(() => null), turn: Math.random() * n | 0, rank: [], out: [], over: false, last: null, fx: null };
  }
  // 只剩一個人還在走就結束。認輸的排最後，越早認輸越後面；all 是不等了，照目前進度排
  function settle(g, all) {
    const n = g.p.length, far = s => sum(g.p[s].map(c => dist(c, tips[(g.home[s] + 3) % 6]))), on = range(n).filter(s => !g.rank.includes(s) && !g.out.includes(s)); if (on.length > 1 && !all) return false;
    g.rank.push(...on.sort((a, b) => far(a) - far(b)), ...[...g.out].reverse()); g.over = true; g.pts = range(n).map(s => n - 1 - g.rank.indexOf(s)); return true;
  }
  // 認輸：隨時都可以。棋子全部收走，免得擋到別人的路
  function quit(g, s, all) {
    need(!g.over, '這一盤已經結束了'); need(!g.rank.includes(s) && !g.out.includes(s), '你已經下完了'); g.n++; g.out.push(s); g.p[s] = []; g.last = { k: 'res', s }; g.fx = null;
    if (settle(g, all)) { g.why = g.p.length === 2 ? '認輸' : all ? '真人都認輸了，剩下的照進度排名' : '有人認輸，提早結束'; return g; } return g.turn === s ? next(g) : g;
  }
  function next(g) {
    const n = g.p.length; if (settle(g)) return g;
    for (let k = 1; k <= n; k++) {
      const s = (g.turn + k) % n;
      if (g.rank.includes(s) || g.out.includes(s)) continue;
      if (g.p[s].some(c => moves(g, s, c).size)) { g.turn = s; break; }
    }
    return g;
  }
  function act(g0, s, a) {
    const g = clone(g0); g.out ||= []; if (a.res) return quit(g, a.s ?? s, a.end); need(!g.over && g.turn === s, '還沒輪到你');
    const i = g.p[s].indexOf(a.from); need(i >= 0, '這不是你的棋子');
    const path = moves(g, s, a.from).get(a.to); need(path, '跳不到那裡');
    g.p[s][i] = a.to; g.prev[s] = [a.from, a.to]; g.n++; g.last = { s, i, path }; g.fx = null;
    const hops = path.length - 1;
    if (hops >= 4) g.fx = { s, text: hops + ' 連跳！' };
    if (!g.rank.includes(s) && finished(g, s)) { g.rank.push(s); g.fx = { s, text: g.rank.length === 1 ? '全員抵達！' : '第 ' + g.rank.length + ' 名！', big: 1 }; }
    for (const r of [...g.rank]) if (g.rank.length + g.out.length < g.p.length - 1) for (const o of new Set(swapOut(g, r))) {
      (g.last.sw ||= []).push([r, o]); if (!g.rank.includes(o) && finished(g, o)) g.rank.push(o);
    }
    return next(g);
  }
  function ai(g, s, lv) {
    const goal = (g.home[s] + 3) % 6, tip = tips[goal], occ = occOf(g);
    const val = (ps, o) => {
      const holes = homes[goal].filter(c => o[c] < 0 || ps.includes(c)).filter(c => !ps.includes(c));
      let v = 0;
      for (const c of ps) {
        const d = dist(c, tip); v += d + d * d * .035;
        if (corner[c] !== goal && holes.length) v += .45 * Math.min(...holes.map(h => dist(c, h)));
      }
      return v;
    };
    const list = (ps, o) => {
      const out = [];
      ps.forEach((from, i) => { for (const to of reach(o, from, g.far).keys()) if (canStop(g, s, to)) out.push([i, from, to]); });
      return out;
    };
    const base = val(g.p[s], occ);
    let all = list(g.p[s], occ).map(([i, from, to]) => {
      const ps = [...g.p[s]]; ps[i] = to; const o = [...occ]; o[from] = -1; o[to] = s;
      let v = base - val(ps, o); const pv = g.prev[s];
      if (pv && pv[1] === from && pv[0] === to) v -= 6;
      return { from, to, ps, o, v: v + Math.random() * (lv ? .1 : 2.2) };
    }).sort((a, b) => b.v - a.v);
    if (lv) {
      all = all.slice(0, 14);
      for (const m of all) {
        const b = val(m.ps, m.o); let best = 0;
        for (const [i, , to] of list(m.ps, m.o)) { const ps = [...m.ps]; ps[i] = to; best = Math.max(best, b - val(ps, m.o)); }
        m.v += best * .55;
      }
      all.sort((a, b) => b.v - a.v);
    }
    return { from: all[0].from, to: all[0].to };
  }
  return { name: '跳棋', min: 2, max: 6, cells, homes, corner, R, moves, inGoal, init, act, ai };
})();

/* ---------- 拉密 ---------- 牌 0~103：四色兩套 1~13；104、105 是鬼牌 */
const RK = (() => {
  const J = id => id >= 104, col = id => id / 26 | 0, num = id => id % 13 + 1;
  // 判斷一組牌是否合法，並排好順序（鬼牌放到它代表的位置）
  function arrange(ids) {
    const js = ids.filter(J), rs = ids.filter(i => !J(i)); let best = null;
    if (ids.length < 3 || !rs.length) return null;
    const cs = new Set(rs.map(col)), ns = new Set(rs.map(num));
    if (ns.size === 1 && cs.size === rs.length && ids.length <= 4)
      best = { kind: 'group', ids: [...rs.sort((a, b) => col(a) - col(b)), ...js], val: num(rs[0]) * ids.length };
    if (cs.size === 1 && ns.size === rs.length && ids.length <= 13) {
      const lo = Math.min(...ns), hi = Math.max(...ns), spare = js.length - (hi - lo + 1 - rs.length);
      if (spare >= 0) {
        const end = Math.min(13, hi + spare), start = lo - (spare - (end - hi)), pool = [...js];
        const out = range(end - start + 1).map(k => rs.find(r => num(r) === start + k) ?? pool.pop());
        const val = sum(range(end - start + 1).map(k => start + k));
        if (!best || val > best.val) best = { kind: 'run', ids: out, val };
      }
    }
    return best;
  }
  const tidy = ids => arrange(ids)?.ids ?? [...ids].sort((a, b) => J(a) - J(b) || num(a) - num(b) || col(a) - col(b));
  const pips = ids => sum(ids.map(i => J(i) ? 30 : num(i)));

  /* 最佳解：把桌上全部牌＋手牌重新組合，盡量多打出手牌。
     以數字 1~13 逐步推進，記住每個顏色最多兩條進行中的順子長度(0~3)。 */
  function solve(table, hand, opening) {
    const T = Array(52).fill(0), H = Array(52).fill(0), ix = i => col(i) * 13 + num(i) - 1;
    let tj = 0, hj = 0;
    table.forEach(i => J(i) ? tj++ : T[ix(i)]++); hand.forEach(i => J(i) ? hj++ : H[ix(i)]++);
    const maxJ = tj + hj; let cur = new Map([[0, { v: 0, k: 0 }]]);
    const put = (m, k, v, p, c) => { const o = m.get(k); if (!o || v > o.v) m.set(k, { v, k, p, c }); };
    for (let n = 1; n <= 13; n++) {
      // 鍵：每色 4 bit 的順子長度 | 用掉的鬼牌 <<16 | 群組張數 <<18 | 同色最多張 <<22
      for (let c = 0; c < 4; c++) {
        const nx = new Map(), t = T[c * 13 + n - 1], h = H[c * 13 + n - 1], sh = c * 4;
        for (const [k, nd] of cur) {
          const a = k >> sh & 3, b = k >> sh + 2 & 3, js = k >> 16 & 3, G = k >> 18 & 15, mg = k >> 22 & 3;
          for (let e = 0; e < 4; e++) {
            const ea = e & 1, eb = e >> 1;
            if (a === b && eb && !ea) continue;
            if (!ea && a && a < 3 || !eb && b && b < 3) continue;
            let na = ea ? Math.min(a + 1, 3) : 0, nb2 = eb ? Math.min(b + 1, 3) : 0; const sw = nb2 > na;
            if (sw) [na, nb2] = [nb2, na];
            const m = ea + eb;
            for (let jr = 0; jr <= m && js + jr <= maxJ; jr++) for (let g = 0; g <= 2; g++) {
              const real = m - jr + g; if (real < t) continue; if (real > t + h) break;
              const v = nd.v + (opening ? n * (m + g) : (real - t) * (100 + n * .1));
              const nk = k & ~(15 << sh) & 0xffff | na << sh | nb2 << sh + 2 | js + jr << 16 | G + g << 18 | Math.max(mg, g) << 22;
              put(nx, nk, v, nd, { n, c, ea, eb, sw, jr, g });
            }
          }
        }
        cur = nx;
      }
      const nx = new Map();
      for (const [k, nd] of cur) {
        const js = k >> 16 & 3, G = k >> 18 & 15, mg = k >> 22 & 3, base = k & 0xffff;
        if (!G) { put(nx, base | js << 16, nd.v, nd, null); continue; }
        for (let q = Math.max(1, mg); q <= 2; q++) for (let jg = 0; js + jg <= maxJ; jg++) if (G + jg >= 3 * q && G + jg <= 4 * q)
          put(nx, base | js + jg << 16, nd.v + (opening ? n * jg : 0), nd, { n, q, jg });
      }
      cur = nx;
    }
    let best = null; const total = hand.length;
    for (const [k, nd] of cur) {
      if (range(8).some(i => { const l = k >> i * 2 & 3; return l === 1 || l === 2; })) continue;
      const js = k >> 16 & 3; if (js < tj) continue;
      let v = nd.v;
      if (!opening) { const used = Math.floor(nd.v / 100 + 1e-6); v += used + js - tj >= total ? 1e5 : -(js - tj) * 150; }
      if (!best || v > best.v) best = { v, nd, raw: nd.v };
    }
    if (!best) return null;
    const steps = []; for (let nd = best.nd; nd; nd = nd.p) if (nd.c) steps.unshift(nd.c);
    const bag = Array.from({ length: 52 }, () => []), jbag = [];
    [...table, ...hand].forEach(i => J(i) ? jbag.push(i) : bag[ix(i)].push(i));
    const runs = range(4).map(() => [[], []]), sets = []; let grp = [];
    for (const s of steps) {
      if (s.c != null) {
        let jr = s.jr; const src = bag[s.c * 13 + s.n - 1], r = runs[s.c];
        [s.ea, s.eb].forEach((e, i) => {
          if (e) r[i].push(jr > 0 ? (jr--, jbag.shift()) : src.shift());
          else if (r[i].length) { sets.push(r[i]); r[i] = []; }
        });
        if (s.sw) r.reverse();
        for (let g = 0; g < s.g; g++) grp.push([src.shift(), s.g]);
      } else {
        const gs = range(s.q).map(() => []);
        grp.sort((a, b) => b[1] - a[1]).forEach(([id, m], i) => {
          const ok = gs.filter(x => !x.some(y => col(y) === col(id)));
          ok.sort((a, b) => a.length - b.length)[0].push(id);
        });
        for (let j = 0; j < s.jg; j++) gs.sort((a, b) => a.length - b.length)[0].push(jbag.shift());
        sets.push(...gs); grp = [];
      }
    }
    runs.flat().forEach(r => r.length && sets.push(r));
    return { sets: sets.map(tidy), val: best.raw };
  }
  // 只加不拆：手牌自成一組＋接到桌上
  function simple(table, hand) {
    const own = solve([], hand, false), sets = table.map(x => [...x]);
    const used = new Set((own?.sets ?? []).flat()); sets.push(...(own?.sets ?? []));
    let again = true;
    while (again) {
      again = false;
      for (const id of hand) if (!used.has(id) && !J(id)) {
        const i = sets.findIndex(x => arrange([...x, id]));
        if (i >= 0) { sets[i] = tidy([...sets[i], id]); used.add(id); again = true; }
      }
    }
    return { sets, used: used.size };
  }
  const tidyTable = (old, sets) => {   // 沒變動的組合留在原位，讓大家看得懂
    const k = s => [...s].sort((a, b) => a - b).join(), rest = new Map(sets.map(s => [k(s), s])), out = [];
    old.forEach(o => { const x = [...rest].find(([, s]) => s.filter(i => o.includes(i)).length * 2 > o.length); if (x) { out.push(x[1]); rest.delete(x[0]); } });
    return [...out, ...rest.values()];
  };
  function ai(g, s, lv) {
    const hand = g.hands[s];
    if (!g.open[s]) {
      const r = solve([], hand, true);
      return r && r.val >= 30 ? { sets: [...g.table, ...r.sets] } : { draw: 1 };
    }
    const a = simple(g.table, hand); let sets = a.sets, used = a.used;
    if (lv && used < hand.length) {
      const flat = g.table.flat(), b = solve(flat, hand, false);
      if (b) { const n = b.sets.flat().length - flat.length; if (n > used) { sets = tidyTable(g.table, b.sets); used = n; } }
    }
    return used ? { sets } : { draw: 1 };
  }
  function init(n) {
    const pool = shuffle(range(106));
    return { t: 'rk', n: 0, table: [], hands: range(n).map(() => pool.splice(0, 14)), pool, open: Array(n).fill(false), pass: 0, turn: Math.random() * n | 0, over: false, last: null, fx: null };
  }
  function check(g, s, sets) {
    const old = g.table.flat(), now = sets.flat(), hand = g.hands[s], fresh = now.filter(i => !old.includes(i));
    need(new Set(now).size === now.length && fresh.every(i => hand.includes(i)), '牌的來源不對');
    need(old.every(i => now.includes(i)), '桌上的牌不能收回手裡');
    need(fresh.length, '至少要出一張手牌');
    const bad = sets.find(x => !arrange(x)); need(!bad, '還有組合不成立（紅框的那組）');
    if (!g.open[s]) {
      const key = x => [...x].sort((a, b) => a - b).join(), olds = new Set(g.table.map(key));
      const mine = sets.filter(x => !olds.has(key(x)));
      need(mine.every(x => x.every(i => fresh.includes(i))), '第一次出牌只能用自己的手牌');
      const v = sum(mine.map(x => arrange(x).val)); need(v >= 30, '第一次出牌要滿 30 分，現在是 ' + v + ' 分');
    }
    return fresh;
  }
  function end(g, w) {
    const p = g.hands.map(pips); if (w == null) w = p.indexOf(Math.min(...p));
    const base = p[w]; g.pts = p.map(x => -(x - base)); g.pts[w] = sum(p) - base * p.length;
    g.rank = range(p.length).sort((a, b) => g.pts[b] - g.pts[a]); g.over = true;
  }
  function act(g0, s, a) {
    const g = clone(g0); need(!g.over && g.turn === s, '還沒輪到你'); g.n++; g.fx = null;
    if (a.draw) {
      const got = g.pool.length ? g.pool.pop() : null;
      if (got != null) { g.hands[s].push(got); g.pass = 0; } else g.pass++;
      g.last = { s, k: got != null ? 'draw' : 'pass', got };
      if (g.pass >= g.hands.length) end(g);
    } else {
      const fresh = check(g, s, a.sets), first = !g.open[s];
      g.table = a.sets.map(tidy); g.hands[s] = g.hands[s].filter(i => !fresh.includes(i)); g.open[s] = true; g.pass = 0;
      g.last = { s, k: 'play', fresh };
      if (first) g.fx = { s, text: '破冰！' }; else if (fresh.length >= 5) g.fx = { s, text: '一口氣 ' + fresh.length + ' 張！' };
      if (!g.hands[s].length) { end(g, s); g.fx = { s, text: '拉密！', big: 1 }; }
    }
    if (!g.over) g.turn = (s + 1) % g.hands.length;
    return g;
  }
  return { name: '拉密', min: 2, max: 4, J, col, num, arrange, tidy, pips, solve, check, init, act, ai };
})();

/* ---------- 大老二 ---------- 牌 0~51：點數 id>>2（0=3 … 11=A、12=2），花色 id&3（梅方紅黑） */
const B2 = (() => {
  const rk = c => c >> 2, su = c => c & 3;
  const FACE = ['3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K', 'A', '2'];
  // 順子由小到大：A2345、34567 … 10JQKA、23456；每列最後一個是比大小用的牌
  const RUNS = [[11, 12, 0, 1, 2], ...range(8).map(i => range(5).map(k => i + k)), [0, 1, 2, 3, 12]];
  const NAME = { 1: '單張', 2: '對子', s: '順子', f: '葫蘆', q: '鐵支', x: '同花順' };
  function kind(cs) {
    const c = [...cs].sort((a, b) => a - b), n = c.length, r = c.map(rk);
    if (n === 1) return { k: 1, v: c[0] };
    if (n === 2) return r[0] === r[1] ? { k: 2, v: c[1] } : null;
    if (n !== 5) return null;
    const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1); const m = Object.entries(cnt).sort((a, b) => b[1] - a[1]);
    if (m[0][1] === 4) return { k: 'q', v: +m[0][0] };
    if (m[0][1] === 3 && m.length === 2) return { k: 'f', v: +m[0][0] };
    const i = RUNS.findIndex(x => x.every(y => r.includes(y))); if (m.length < 5 || i < 0) return null;
    const v = i * 4 + su(c.find(x => rk(x) === RUNS[i][4]));
    return { k: c.every(x => su(x) === su(c[0])) ? 'x' : 's', v };
  }
  const POW = { q: 1, x: 2 };
  const beats = (a, b) => { if (!b) return true; const p = POW[a.k] || 0, q = POW[b.k] || 0; return p !== q ? p > q : a.k === b.k && a.v > b.v; };
  const groups = h => { const g = Array.from({ length: 13 }, () => []); [...h].sort((a, b) => a - b).forEach(c => g[rk(c)].push(c)); return g; };
  function fives(h) {
    const g = groups(h), out = [];
    RUNS.forEach(r => {
      if (r.every(x => g[x].length)) g[r[4]].forEach(top => out.push([...r.slice(0, 4).map(x => g[x][0]), top]));
      for (let s = 0; s < 4; s++) { const f = r.map(x => g[x].find(c => su(c) === s)); if (f.every(c => c != null)) out.push(f); }
    });
    g.forEach((t, i) => {
      if (t.length >= 3) g.forEach((p, j) => { if (j !== i && p.length >= 2) out.push([...t.slice(0, 3), ...p.slice(0, 2)]); });
      if (t.length === 4) g.forEach((p, j) => { if (j !== i && p.length) out.push([...t, p[0]]); });
    });
    return out;
  }
  function plays(h) {
    const out = h.map(c => [c]);
    groups(h).forEach(x => { for (let i = 0; i < x.length; i++) for (let j = i + 1; j < x.length; j++) out.push([x[i], x[j]]); });
    return [...out, ...fives(h)];
  }
  // 估計還要幾手才能出完
  function hands(h, memo) {
    const key = h.join(); if (memo[key] != null) return memo[key];
    let best = 0;
    groups(h).forEach((x, i) => { const w = i === 12 ? .45 : i === 11 ? .7 : 1; best += x.length === 3 ? 2 * w : x.length === 4 ? 2 * w : x.length ? w : 0; });
    if (h.length >= 5) { const seen = new Set(); for (const f of fives(h)) { const k = f.map(rk).sort().join(); if (seen.has(k)) continue; seen.add(k); best = Math.min(best, .8 + hands(h.filter(c => !f.includes(c)), memo)); } }
    return memo[key] = best;
  }
  const legal = (g, s, cs) => { const k = kind(cs); return k && beats(k, g.top) && (!g.first || cs.includes(0)) ? k : null; };
  function ai(g, s, lv) {
    const h = [...g.hands[s]].sort((a, b) => a - b), memo = {}, opp = Math.min(...g.hands.filter((_, i) => i !== s).map(x => x.length));
    const nxt = g.hands[(s + 1) % 4].length, now = hands(h, memo);
    const all = plays(h).map(cs => ({ cs, k: legal(g, s, cs) })).filter(x => x.k).map(x => {
      const rest = h.filter(c => !x.cs.includes(c)); let v = hands(rest, memo) * 10;
      const top = Math.max(...x.cs.map(rk));
      if (!rest.length) v = -999;
      if (g.top) { v += (x.k.v - (g.top.k === x.k.k ? g.top.v : 0)) * (x.cs.length === 1 ? .06 : .03); if (top >= 11 && opp > 5 && rest.length > 4) v += 4; }
      else { v += sum(x.cs.map(rk)) / x.cs.length * .8 - x.cs.length * .8; if (nxt === 1 && x.cs.length === 1) v += 25 - rk(x.cs[0]) * 1.6; }
      if (POW[x.k.k] && opp > 6 && rest.length) v += 14;
      if (g.top && nxt === 1 && x.cs.length === 1) v -= x.cs[0] * .8;
      if (!lv) v += Math.random() * 7;
      return { cs: x.cs, v };
    }).sort((a, b) => a.v - b.v);
    if (!all.length) return { pass: 1 };
    if (g.top && all[0].v > now * 10 + (opp <= 3 ? 12 : opp <= 6 ? 4 : -1.5)) return { pass: 1 };
    return { cards: all[0].cs };
  }
  function init() {
    const d = shuffle(range(52)), hs = range(4).map(i => d.slice(i * 13, i * 13 + 13).sort((a, b) => a - b));
    return { t: 'b2', n: 0, hands: hs, turn: hs.findIndex(h => h.includes(0)), first: true, top: null, pass: 0, shown: [null, null, null, null], over: false, last: null, fx: null };
  }
  // 這一輪 PASS 過就出局，等這一輪結束才能再出
  const isOut = (g, i) => !!g.top && g.shown[i] === 'pass';
  function act(g0, s, a) {
    const g = clone(g0); need(!g.over && g.turn === s, '還沒輪到你'); g.fx = null; let lead = null;
    if (a.pass) {
      need(g.top, '你先出，不能 PASS'); g.shown[s] = 'pass'; g.last = { s, k: 'pass' };
      if (range(4).every(i => i === g.top.s || isOut(g, i))) { lead = g.top.s; g.top = null; }   // 只剩最後出牌的人：由他重新出
    } else {
      need(!isOut(g, s), '這一輪你已經 PASS，等下一輪再出'); const cs = a.cards; need(cs.length && cs.every(c => g.hands[s].includes(c)), '先選要出的牌');
      const k = kind(cs); need(k, '這幾張組不成牌型');
      need(!g.first || cs.includes(0), '第一手要包含梅花 3');
      need(beats(k, g.top), g.top && g.top.cards.length !== cs.length ? '要出跟桌上一樣的牌型' : '沒有比桌上的大');
      if (!g.top) g.shown = [null, null, null, null];
      g.hands[s] = g.hands[s].filter(c => !cs.includes(c)); g.first = false;
      g.top = { ...k, s, cards: order(cs, k) }; g.shown[s] = g.top.cards; g.last = { s, k: 'play', cards: g.top.cards };
      if (k.k === 'x' || k.k === 'q') g.fx = { s, text: NAME[k.k] + '！' };
      else if (k.k === 1 && rk(cs[0]) === 12 && su(cs[0]) === 3) g.fx = { s, text: '黑桃老二！' };
      else if (g.hands[s].length === 1) g.fx = { s, text: '剩一張！' };
      if (!g.hands[s].length) {
        const lose = g.hands.map(h => h.length * (h.length === 13 ? 3 : h.length >= 10 ? 2 : 1));
        g.pts = lose.map(x => -x); g.pts[s] = sum(lose); g.rank = range(4).sort((x, y) => g.pts[y] - g.pts[x]); g.over = true; g.fx = { s, text: '出完了！', big: 1 };
      }
    }
    g.pass = range(4).filter(i => isOut(g, i)).length; g.n++; if (!g.over) g.turn = lead ?? [1, 2, 3, 0].map(k => (s + k) % 4).find(i => !isOut(g, i)); return g;
  }
  const order = (cs, k) => {
    const c = [...cs].sort((a, b) => a - b);
    if (k.k === 's' || k.k === 'x') { const r = RUNS[k.v / 4 | 0], o = r[4] === 12 ? [12, 0, 1, 2, 3] : r; return o.map(x => c.find(y => rk(y) === x)); }
    if (k.k === 'f' || k.k === 'q') return [...c.filter(x => rk(x) === k.v), ...c.filter(x => rk(x) !== k.v)];
    return c;
  };
  return { name: '大老二', min: 4, max: 4, rk, su, FACE, NAME, kind, beats, legal, plays, isOut, init, act, ai };
})();
const GAMES = { cc: CC, rk: RK, b2: B2 };
