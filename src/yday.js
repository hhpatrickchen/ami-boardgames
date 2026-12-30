/* ===== 昨日島郵差：六年級社會，走進歷史的角色扮演 =====
   遊戲本體是獨立的網頁 yesterday/，跟桌遊社放在同一個網站，所以共用這支手機的存檔。
   每位玩家的進度分開存；完成的事記在 wkg.yday：{ 玩家id: { c1～c12: 1 過關、2 回信一次寫對；a1～l3: 3 明信片；f: 4 寫給未來的信 } }，回到首頁時換成金幣，同一件事只給一次 */
const YDPAY = { 1: 80, 2: 100, 3: 10, 4: 50 }, YDOK = (k, v) => /^c([1-9]|1[0-2])$/.test(k) ? v === 1 || v === 2 : /^[a-l][1-3]$/.test(k) ? v === 3 : k === 'f' && v === 4;
function ydPay() {
  const log = disk.get('yday', {}), ok = disk.get('ydayok', []), out = [];
  for (const p of S.profs) {
    const k = Object.entries(log?.[p.id] || {}).filter(([k, v]) => YDOK(k, v) && !ok.includes(p.id + '/' + k)), n = k.reduce((a, [, v]) => a + YDPAY[v], 0); if (!n || !p.name) continue;
    ok.push(...k.map(([k]) => p.id + '/' + k)); disk.set('ydayok', ok.slice(-600)); Shop.gift(p); Shop.earn(p, n); out.push(`${p.name} ＋${n} 金幣`);
  }
  if (out.length) setTimeout(() => toast('從昨日島帶回來：' + out.join('、'), 4500), 300);
}
const ydGo = p => { location.href = 'yesterday/?p=' + encodeURIComponent(p.id); };
/* 首頁：兩款一個人玩的冒險並排。燈塔的圖是橫的，只取有燈塔的那一段 */
const advCard = (a, c, pic, n, sub) => `<button class="game g-${a}" style="--c:${c}" data-a="${a}">${pic}<span class="br">${n}<small>${sub}</small></span></button>`;
const advHTML = () => inClaude ? '' : `<h2 class="shh">一個人的冒險<small>過關賺金幣</small></h2><div class="advs">${advCard('fog', '#1f5078', isFog().replace(/viewBox="[^"]+"/, 'viewBox="206 0 190 132"'), '霧島守燈人', '六年級數學')}${advCard('yday', '#159a8c', isYday(), '昨日島郵差', '六年級社會')}</div>`;
const YDA = {
  yday: () => named(() => { const L = S.profs.filter(p => p.name); if (L.length < 2) return ydGo(me()); dlg(`${head('誰要去昨日島？')}<div class="seats">${L.map(p => `<button class="st" data-a="ydas" data-v="${p.id}">${pav(p)}<b>${esc(p.name)}</b></button>`).join('')}</div><p class="mut">每個人的進度分開存，金幣也算在自己身上。</p>`); }),
  ydas(v) { const p = S.profs.find(x => x.id === v); if (p) ydGo(p); },
};
