/* ===== 橙魚島戲院：六年級國語，十八個成語短片 =====
   遊戲本體是獨立的網頁 idiom/，跟桌遊社放在同一個網站，所以共用這支手機的存檔。
   每位玩家的進度分開存；記在 wkg.idiom：{ 玩家id: { 片名: 1 看完；q0～q2 小測驗、fin 總複習: 1 通過、2 一次全對 } }，回到首頁時換成金幣。通過之後又拿到全對，只補差額 */
const IDALL = 200, IDFILM = ['ziya', 'mingbu', 'touhun', 'jinpi', 'jiren', 'linyuan', 'kang', 'chang', 'xuan', 'cang', 'yin', 'tian', 'qiao', 'shuo', 'dao', 'jia', 'chuan', 'gua'];
const idPay1 = (k, v) => IDFILM.includes(k) ? (v === 1 ? 20 : 0) : /^q[0-2]$/.test(k) ? { 1: 60, 2: 100 }[v] || 0 : k === 'fin' ? { 1: 100, 2: 150 }[v] || 0 : 0;
const IDMAX = 18 * 20 + 3 * 100 + 150 + IDALL;
const idLog = p => Object.entries(disk.get('idiom', {})?.[p.id] || {}).filter(([k, v]) => idPay1(k, v)), idDone = p => idLog(p).length === 22;   // 18 部＋3 個小測驗＋總複習
const idGot = p => idLog(p).reduce((a, [k, v]) => a + idPay1(k, v), 0) + (idDone(p) ? IDALL : 0), idProg = p => { const n = idGot(p); return n >= IDMAX ? '全部拿滿了！' : `已拿 ${n}／${IDMAX}`; };
function idPay() {
  const ok = disk.get('idiomok', {}), out = [];   // ok：{ 玩家id: 已經給過的金幣總數 }
  for (const p of S.profs) { if (!p.name) continue; const got = idGot(p), n = got - (ok[p.id] || 0); if (n <= 0) continue; ok[p.id] = got; disk.set('idiomok', ok); Shop.gift(p); Shop.earn(p, n); out.push(`${p.name} ＋${n} 金幣`); }
  if (out.length) setTimeout(() => toast('從橙魚島帶回來：' + out.join('、'), 4500), 300);
}
const idGo = p => { location.href = 'idiom/?p=' + encodeURIComponent(p.id); };
const isIdiom = () => `<svg viewBox="0 0 400 132" preserveAspectRatio="xMidYMid slice"><rect y="-40" width="400" height="220" fill="#ff9a2e"/>${Array.from({ length: 14 }, (_, i) => `<path d="M200 90L-60 60V20Z" fill="#ffb14a" transform="rotate(${i * 25.700} 200 90)"/>`).join('')}<path d="M0 -40H62Q76 60 24 180H0ZM400 -40H338Q324 60 376 180H400Z" fill="#0f5a5e"/><path d="M44 -40Q58 60 12 170M20 -40Q34 60 0 130M356 -40Q342 60 388 170M380 -40Q366 60 400 130" fill="none" stroke="#0a4248" stroke-width="5"/>
<g transform="translate(196 82) scale(.86)"><g transform="translate(56 4)"><circle cx="22" r="29" fill="#f28a12"/><circle cx="22" r="24" fill="#fff3d6"/>${Array.from({ length: 8 }, (_, i) => `<path d="M22 -2.500L18 -18Q22 -22 26 -18Z" fill="#ffa52e" transform="rotate(${i * 45} 22 0)"/>`).join('')}</g><circle r="52" fill="#ff9a1f"/><circle cx="-8" cy="-8" r="42" fill="#ffb03c"/><path d="M-32 -6Q-20 -22 -8 -6M8 -6Q20 -22 32 -6" fill="none" stroke="#2a1408" stroke-width="5" stroke-linecap="round"/><path d="M-15 12Q1 18 17 12Q14 34 1 34T-15 12Z" fill="#7a1f10"/><path d="M-27 -46Q-28 -74 0 -76T27 -46Q0 -38 -27 -46Z" fill="#0f5a5e"/><path d="M-31 -46Q0 -32 31 -46L29 -54Q0 -42 -29 -54Z" fill="#ffd35c"/></g>
<g transform="translate(98 116)"><path d="M-34 0Q-38 -52 -12 -56Q0 -66 12 -56Q38 -52 34 0Z" fill="#fffaf2" stroke="#6a4452" stroke-width="3"/><path d="M-19 -24Q-13 -31 -7 -24M7 -24Q13 -31 19 -24M-6 -14Q0 -4 6 -14Z" fill="#ff7a8f" stroke="#6a4452" stroke-width="3" stroke-linecap="round"/></g>
<g transform="translate(310 118)"><path d="M-36 -70L-39 -106L-12 -88H12L39 -106L36 -70Q40 -36 0 -34T-36 -70Z" fill="#efe6ff"/><path d="M-26 -34Q-40 0 -36 14H36Q40 0 26 -34Z" fill="#d94f86"/><path d="M-22 -66Q-14 -76 -6 -66M6 -66Q14 -76 22 -66" fill="none" stroke="#2a1a3e" stroke-width="3.500" stroke-linecap="round"/><path d="M-8 -54Q0 -58 8 -54Q9 -39 0 -39T-8 -54Z" fill="#8a2030"/><path d="M-16 -90L-19 -108L-8 -99L0 -113L8 -99L19 -108L16 -90Z" fill="#ffd75e"/></g></svg>`;
const idCard = (L = S.profs.filter(p => p.name)) => `<button class="game g-idiom" style="--c:#c4342c" data-a="idiom">${isIdiom()}<span class="br">橙魚島戲院<small>六年級國語，十八部成語短片</small></span><span class="rw">${coin}<span>一部 20，測驗最多 150，全破再送 ${IDALL}</span></span>${L.length === 1 && idGot(L[0]) ? `<span class="rp">${idProg(L[0])}</span>` : ''}</button>`;
const IDA = {
  idiom: () => named(() => { const L = S.profs.filter(p => p.name); if (L.length < 2) return idGo(me()); dlg(`${head('誰要去看電影？')}<div class="seats">${L.map(p => `<button class="st" data-a="idiomas" data-v="${p.id}">${pav(p)}<b>${esc(p.name)}</b><small class="rp">${idProg(p)}</small></button>`).join('')}</div><p class="mut">看完一部 20 金幣。小測驗通過 60，一次全對 100；總複習通過 100，一次全對 150。全部完成再送 ${IDALL}。每個人的進度分開存，金幣也算在自己身上。</p>`); }),
  idiomas(v) { const p = S.profs.find(x => x.id === v); if (p) idGo(p); },
};
