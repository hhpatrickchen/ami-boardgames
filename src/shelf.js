/* ===== 首頁的收納：常玩的四個放外面，其他收進三個盒子 =====
   常玩是這支手機自己算的：最近 60 天玩過幾局，越近的越重。還沒玩過就用預設的四個 */
const SHELF = [['棋盒', ['cc', 'xq', 'gm'], 'var(--yel)', 'var(--ink)'], ['牌盒', ['rk', 'b2', 'mj'], '#386751', '#fffaf0'], ['全家鬧', ['du', 'dr', 'ai'], 'var(--red)', '#fffaf0']], SHELF0 = ['rk', 'b2', 'mj', 'cc'];
function shelfLog(R) {
  if (R.status !== 'play' || !R.t0 || !GAMES[R.game]) return; const l = shelfList(), id = R.t0.toString(36); if (l.some(x => x[2] === id)) return;
  disk.set('plays', [...l, [R.game, R.t0, id]].slice(-120));
}
// 第一次用的時候，拿天梯的戰績當底，不用從零開始算
function shelfList() { let l = disk.get('plays'); if (!Array.isArray(l)) disk.set('plays', l = S.rec.slice(-120).map(r => [r.g, r.t, r.i.split('.').pop()])); return l.filter(x => GAMES[x?.[0]]); }
function shelfTop() {
  const now = Date.now(), sc = {}; for (const [g, t] of shelfList()) { const d = (now - t) / 864e5; if (d < 60) sc[g] = (sc[g] || 0) + (d < 14 ? 2 : 1); }
  const on = Object.keys(sc).sort((a, b) => sc[b] - sc[a]).slice(0, 4), all = [...on, ...SHELF0.filter(g => !on.includes(g))].slice(0, 4); return Object.keys(GAMES).filter(g => all.includes(g));   // 位置照固定順序排，不會每次跳來跳去
}
// 橫幅海報放進方格時，只取有主角的那一段
const CROP = { xq: '188 0 124 110', gm: '236 0 124 110', du: '238 0 124 110', dr: '208 0 150 132', ai: '232 0 150 132' }, sqPoster = g => POSTER[g]().replace(/viewBox="[^"]+"/, m => CROP[g] ? `viewBox="${CROP[g]}"` : m);
const SUBS = { xq: '2～4 人', gm: '2～4 人', du: '2～6 人', dr: '3～6 人', ai: '3～6 人' };   // 方格比較窄，只寫人數
const shelfCard = (g, a, wide) => `<button class="game g-${g}" style="--c:${GINFO[g].c};color:${GINFO[g].t}" data-a="${a}" data-v="${g}" aria-pressed="${S.game === g}">${inkify(wide ? POSTER[g]() : sqPoster(g), 5, 5)}<span class="br">${GAMES[g].name}<small>${wide ? GINFO[g].sub : SUBS[g] || GINFO[g].sub}</small></span></button>`;
function shelfHTML() {
  const top = shelfTop();
  return `<h2 class="shh">常玩的</h2><div class="favs">${top.map(g => shelfCard(g, 'pick')).join('')}</div>
  <div class="boxes">${SHELF.map(([n, l, c, t], i) => { const on = l.includes(S.game) && !top.includes(S.game); return `<button class="shb ${on ? 'on' : ''}" style="--c:${c};color:${t}" data-a="box" data-v="${i}"><span class="shp">${l.map(g => `<i>${inkify(sqPoster(g), 5, 5)}</i>`).join('')}</span><b class="${brush(n)}">${n}</b><small>${on ? '選了' + GAMES[S.game].name : l.length + ' 種'}</small></button>`; }).join('')}</div>${fogCard()}`;
}
const SHA = {
  box(v) { const [n, l] = SHELF[v]; dlg(`${head(n)}<div class="favs">${l.map((g, i) => shelfCard(g, 'boxpick', l.length % 2 && i === l.length - 1)).join('')}</div>`); },
  boxpick(v) { closeDlg(); A.pick(v); $('.modes').scrollIntoView({ block: 'center' }); },
};
