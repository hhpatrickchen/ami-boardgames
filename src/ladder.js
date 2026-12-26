/* ===== 天梯：每支手機各存一份戰績，連線時互相補齊，排名由戰績現算 =====
   一筆戰績：{ i: 牌局編號, t: 結束時間, g: 遊戲, p: [[玩家id, 名字, 角色, 得分], …] }，只記真人，至少兩位才算 */
const Lad = (() => {
  const TIER = [['見習生', -1e9], ['挑戰者', 1015], ['高手', 1050], ['達人', 1100], ['大師', 1160], ['傳說', 1240]], KING = { all: '總冠軍', cc: '跳棋王', rk: '拉密王', b2: '大老二王', mj: '麻將王', xq: '棋王', gm: '五子棋王', du: '單挑王', dr: '戲精王', ai: '金牌編劇' };
  const season = t => { const d = new Date(t); return d.getFullYear() * 12 + d.getMonth(); }, sName = s => `${Math.floor(s / 12)} 年 ${s % 12 + 1} 月`;
  const tier = pt => { let i = 0; TIER.forEach((x, k) => { if (pt >= x[1]) i = k; }); return i; };
  // 外來戰績先檢查格式
  function okRec(r) {
    if (!r || !/^[\w.-]{4,40}$/.test(r.i) || !(r.t > 17e11 && r.t < Date.now() + 864e5) || !GAMES[r.g] || !Array.isArray(r.p) || r.p.length < 2 || r.p.length > 6) return null;
    const p = r.p.map(x => [String(x?.[0]).replace(/[^\w]/g, '').slice(0, 20), String(x?.[1] ?? '').replace(/[<>&"'`]/g, '').slice(0, 10), Math.abs(x?.[2] | 0) % 8, Math.max(-9999, Math.min(9999, x?.[3] | 0))]);
    return p.every(x => x[0] && x[1]) ? { i: r.i, t: Math.floor(r.t), g: r.g, p } : null;
  }
  function merge(list, add) {
    const m = new Map(list.map(r => [r.i, r])); let n = 0; for (const x of add) { const r = okRec(x); if (r && !m.has(r.i)) { m.set(r.i, r); n++; } }
    return n ? [...m.values()].sort((a, b) => a.t - b.t || (a.i < b.i ? -1 : 1)).slice(-500) : list;
  }
  // 改名、換手機都算同一個人：同 id 用最新的名字，同名字視為同一人
  const keyer = list => { const last = {}; list.forEach(r => r.p.forEach(x => last[x[0]] = x[1])); return x => last[x[0]] || x[1]; };
  function board(list, g, s) {
    const key = keyer(list), P = new Map();
    for (const r of list) {
      if (season(r.t) !== s || (g !== 'all' && r.g !== g)) continue;
      const ps = r.p.map(x => { const k = key(x); let e = P.get(k); if (!e) P.set(k, e = { key: k, name: k, pt: 1000, n: 0, w: 0, st: 0 }); e.id = x[0]; e.av = x[2]; return { e, v: x[3], d: 0 }; });
      if (new Set(ps.map(x => x.e)).size < 2) continue;
      const K = 40 / (ps.length - 1), best = Math.max(...ps.map(x => x.v));
      ps.forEach(a => ps.forEach(b => { if (a !== b) a.d += K * ((a.v > b.v ? 1 : a.v < b.v ? 0 : .5) - 1 / (1 + 10 ** ((b.e.pt - a.e.pt) / 400))); }));
      ps.forEach(x => { x.e.pt = Math.max(800, x.e.pt + x.d); x.e.n++; if (x.v === best) { x.e.w++; x.e.st++; } else x.e.st = 0; });
    }
    return [...P.values()].map(e => ({ ...e, pt: Math.round(e.pt) })).sort((a, b) => b.pt - a.pt || b.w - a.w || a.n - b.n);
  }
  return { TIER, KING, season, sName, tier, merge, board, keyer };
})();
