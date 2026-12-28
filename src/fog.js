/* ===== 霧島守燈人：六年級數學冒險 =====
   遊戲本體是獨立的網頁 fog/index.html，跟桌遊社放在同一個網站，所以共用這支手機的存檔。
   每位玩家的進度分開存；過一關在 wkg.fog 記一筆 { 玩家id: { '第幾夜.第幾關': 1 過關、2 一次到位 } }，回到首頁時換成金幣，同一關只給一次 */
const FOGPAY = { 1: 20, 2: 30 };
function fogPay() {
  const log = disk.get('fog', {}), ok = disk.get('fogok', []), out = [];
  for (const p of S.profs) {
    const k = Object.entries(log?.[p.id] || {}).filter(([k, v]) => /^[0-3]\.[0-4]$/.test(k) && FOGPAY[v] && !ok.includes(p.id + '/' + k)), n = k.reduce((a, [, v]) => a + FOGPAY[v], 0); if (!n || !p.name) continue;
    ok.push(...k.map(([k]) => p.id + '/' + k)); disk.set('fogok', ok.slice(-400)); Shop.gift(p); Shop.earn(p, n); out.push(`${p.name} ＋${n} 金幣`);
  }
  if (out.length) setTimeout(() => toast('從霧島帶回來：' + out.join('、'), 4500), 300);
}
const fogPoster = () => `<svg viewBox="0 0 400 132" preserveAspectRatio="xMidYMid slice"><rect y="-40" width="400" height="220" fill="#1f3f63"/>${[[30, 14], [96, 30], [150, 10], [206, 24], [236, 58], [352, 16], [384, 44], [180, 62]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.200" fill="#fffaf0"/>`).join('')}<path d="M300 33L-20 -4V70Z" fill="#f4cb63" opacity=".8"/><path d="M300 33L420 12V54Z" fill="#f4cb63" opacity=".8"/><circle cx="300" cy="33" r="21" fill="#f7e3b7"/>
<path d="M0 104Q60 92 120 104T240 104T400 100V180H0Z" fill="#2c6a78"/><path d="M14 116h34M92 122h40M196 114h26M376 116h30" stroke="#9cc9d2" stroke-width="3" stroke-linecap="round"/><path d="M244 124Q256 98 300 98T360 124Q300 140 244 124Z" fill="#8a6a4c" stroke="${LINE}" stroke-width="2.600"/>
<path d="M289 44H311L317 102H283Z" fill="#fffaf0" stroke="${LINE}" stroke-width="3"/><path d="M287.600 58H312.400L314 73H286ZM284.500 87H315.500L317 102H283Z" fill="#d6402b" stroke="${LINE}" stroke-width="2"/><rect x="291" y="24" width="18" height="18" fill="#f0b32e" stroke="${LINE}" stroke-width="2.600"/><path d="M283 43H317" stroke="${LINE}" stroke-width="5"/><path d="M286 24L300 9L314 24Z" fill="#d6402b" stroke="${LINE}" stroke-width="2.600"/>
<path d="M338 104h34l-6 13h-22Z" fill="#d6402b" stroke="${LINE}" stroke-width="2.600"/><path d="M346 94h16v10h-16Z" fill="#fffaf0" stroke="${LINE}" stroke-width="2.400"/></svg>`;
const fogCard = () => inClaude ? '' : `<button class="game g-fog banner" style="--c:#1f5078" data-a="fog">${inkify(fogPoster(), 5, 5)}<span class="${brush('霧島守燈人')}">霧島守燈人<small>1 人，數學冒險</small></span></button>`;
const fogGo = p => { location.href = 'fog/?p=' + encodeURIComponent(p.id); };
// 一支手機有好幾個人玩的時候，先問是誰，進度和金幣才不會混在一起
const FOGA = {
  fog: () => named(() => { const L = S.profs.filter(p => p.name); if (L.length < 2) return fogGo(me()); dlg(`${head('誰要去霧島？')}<div class="seats">${L.map(p => `<button class="st" data-a="fogas" data-v="${p.id}">${pav(p)}<b>${esc(p.name)}</b></button>`).join('')}</div><p class="mut">每個人的進度分開存，金幣也算在自己身上。</p>`); }),
  fogas(v) { const p = S.profs.find(x => x.id === v); if (p) fogGo(p); },
};
addEventListener('pageshow', e => { if (e.persisted && S.view === 'home') vHome(); });   // 按上一頁回來時，畫面是舊的，重畫一次
