/* ===== 昨日島郵差：六年級社會，走進歷史的角色扮演 =====
   遊戲本體是獨立的網頁 yesterday/，跟桌遊社放在同一個網站，所以共用這支手機的存檔。
   每位玩家的進度分開存；完成的事記在 wkg.yday：{ 玩家id: { c1～c12: 1 過關、2 回信一次寫對；a1～l3: 3 明信片，但二林那三張叫 pc1～pc3，才不會和第 1～3 站撞名；f: 4 寫給未來的信 } }，回到首頁時換成金幣，同一件事只給一次 */
const YDPAY = { 1: 80, 2: 100, 3: 10, 4: 50 }, YDALL = 300, YDOK = (k, v) => /^c([1-9]|1[0-2])$/.test(k) ? v === 1 || v === 2 : /^([abd-l]|pc)[1-3]$/.test(k) ? v === 3 : k === 'f' && v === 4;
/* 舊存檔：二林明信片（c1～c3）佔掉了第 1～3 站的位置，搬走，並把那時候少給的補回來 */
function ydHeal() {
  const log = disk.get('yday', {}); let ch = 0;
  for (const id in log) { const m = log[id]; let sv = {}; try { sv = JSON.parse(localStorage.getItem('yesterday-isle-v1.' + id)) || {}; } catch (e) { }
    for (const i of [1, 2, 3]) { const c = 'c' + i; if (m[c] === 3) { delete m[c]; m['p' + c] = 3; ch = 1; if (sv.done?.[i]) m[c] = 1; } if (sv.cards?.[c] && !m['p' + c]) { m['p' + c] = 3; ch = 1; } } }
  if (ch) disk.set('yday', log);
}
function ydPay() {
  ydHeal();
  const log = disk.get('yday', {}), ok = disk.get('ydayok', []), out = [];
  for (const p of S.profs) {
    const k = Object.entries(log?.[p.id] || {}).filter(([k, v]) => YDOK(k, v) && !ok.includes(p.id + '/' + k)), all = advAll('yday', p) && !ok.includes(p.id + '/all'), n = k.reduce((a, [, v]) => a + YDPAY[v], 0) + (all ? YDALL : 0); if (!n || !p.name) continue;
    if (all) k.push(['all']);
    ok.push(...k.map(([k]) => p.id + '/' + k)); disk.set('ydayok', ok.slice(-600)); Shop.gift(p); Shop.earn(p, n); out.push(`${p.name} ＋${n} 金幣${all ? `（全破獎金 ${YDALL}）` : ''}`);
  }
  if (out.length) setTimeout(() => toast('從昨日島帶回來：' + out.join('、'), 4500), 300);
}
const ydGo = p => { location.href = 'yesterday/?p=' + encodeURIComponent(p.id); };
/* 首頁：兩款一個人玩的冒險並排，國語的橙魚島戲院在下面橫著放。燈塔的圖是橫的，只取有燈塔的那一段 */
const advCard = (a, c, pic, n, sub, rw, all, L = S.profs.filter(p => p.name)) => `<button class="game g-${a}" style="--c:${c}" data-a="${a}">${pic}<span class="br">${n}<small>${sub}</small></span><span class="rw">${coin}<span>${rw}<br>全破再送 ${all}</span></span>${L.length === 1 && advGot(a, L[0]) ? `<span class="rp">${advProg(a, L[0])}</span>` : ''}</button>`;
const advHTML = () => inClaude ? '' : `<h2 class="shh">一個人的冒險<small>過關賺金幣</small></h2><div class="advs">${advCard('fog', '#1f5078', isFog().replace(/viewBox="[^"]+"/, 'viewBox="206 0 190 132"'), '霧島守燈人', '六年級數學', '一關最多 30', FOGALL)}${advCard('yday', '#159a8c', isYday(), '昨日島郵差', '六年級社會', '一站最多 100', YDALL)}${idCard()}</div>`;
const YDA = {
  yday: () => named(() => { const L = S.profs.filter(p => p.name); if (L.length < 2) return ydGo(me()); dlg(`${head('誰要去昨日島？')}<div class="seats">${L.map(p => `<button class="st" data-a="ydas" data-v="${p.id}">${pav(p)}<b>${esc(p.name)}</b><small class="rp">${advProg('yday', p)}</small></button>`).join('')}</div><p class="mut">完成一站 80 金幣，回信一次就寫對 100。明信片一張 10。十二站都完成，再送 300。每個人的進度分開存，金幣也算在自己身上。</p>`); }),
  ydas(v) { const p = S.profs.find(x => x.id === v); if (p) ydGo(p); },
};
