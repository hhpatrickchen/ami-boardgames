/* ===== 大廳、放映、存檔 ===== */
const PID = new URLSearchParams(location.search).get('p') || '', KEY = 'idiom-v1.' + (PID || 'solo'), SAVE = { log: {} }, HALL = [['早場', '課本第 46 頁'], ['午場', '課本第 55、56 頁'], ['晚場', '課本第 66、67 頁']], STN = { tale: '童話歌舞片', ink: '墨咒戰鬥片', nut: '花生小隊片', pop: '甜點樂園片' }, ONSITE = PID || /\.github\.io$/.test(location.hostname);
try { Object.assign(SAVE, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) { }
/* 記一筆，並寫進桌遊社的帳本（wkg.idiom），回首頁時換金幣：看完一部 20、小測驗通過 60／全對 100、總複習 100／全對 150、全部完成再送 200 */
function mark(k, v = 1) { if ((SAVE.log[k] || 0) >= v) return; SAVE.log[k] = v; try { localStorage.setItem(KEY, JSON.stringify(SAVE)); if (PID) { const o = JSON.parse(localStorage.getItem('wkg.idiom') || '{}'); (o[PID] ||= {})[k] = v; localStorage.setItem('wkg.idiom', JSON.stringify(o)); } } catch (e) { } }
const PAYV = { f: { 1: 20 }, q: { 1: 60, 2: 100 }, fin: { 1: 100, 2: 150 } }, coinLine = (k, was) => { const t = PAYV[k === 'fin' ? 'fin' : 'q'], n = (t[SAVE.log[k]] || 0) - (t[was] || 0); return PID && n > 0 ? `<p style="font-size:20px"><b>＋${n} 金幣</b></p>` : ''; };
const seen = () => FILMS.filter(f => SAVE.log[f.id]).length, nextF = f => { const i = f ? FILMS.indexOf(f) + 1 : 0; return [...FILMS.slice(i), ...FILMS.slice(0, i)].find(x => !SAVE.log[x.id]); };
const zy = f => `<div class="zi" role="heading" aria-label="${f.t}">${f.z.split(' ').map((z, i) => { const m = /^(.*?)([ˊˇˋ])?$/.exec(z); return `<span>${f.t[i]}<i class="zy" style="font-style:normal"><em>${[...m[1]].map((c, j, a) => `<s>${c}${m[2] && j === a.length - 1 ? `<sup>${m[2]}</sup>` : ''}</s>`).join('')}</em></i></span>`; }).join('')}</div>`;
function show(h, c = '') { K.dead = 1; $('play').hidden = $('lobby').hidden = true; const p = $('page'); p.hidden = false; p.className = c; p.innerHTML = `<div>${h}</div>`; p.scrollTop = 0; }

function hero() {
  const lamp = N(22, i => C(24 + i * 25.300, 40, 6, '#fff6c8', `class="flick" style="animation-delay:${-(i % 2) * .25}s"`));
  return `<svg viewBox="0 0 580 400" style="overflow:visible" aria-hidden="true">${R(-1000, 0, 2600, 400, 0, '#ff9a2e')}${N(16, i => P('M290 330L-80 60L-80 0Z', '#ffb14a', `transform="rotate(${i * 22.500} 290 250)"`))}
  ${P('M-1000 0H86Q104 150 40 400H-1000Z', '#0f5a5e') + P('M1600 0H494Q476 150 540 400H1600Z', '#0f5a5e') + N(4, i => L(`M${66 - i * 26} 0Q${84 - i * 26} 150 ${26 - i * 22} 400M${514 + i * 26} 0Q${496 + i * 26} 150 ${554 + i * 22} 400`, '#0a4248', 7))}
  ${R(4, 18, 572, 126, 18, '#e5453a') + R(18, 52, 544, 80, 8, '#fff4dc') + lamp}<text x="290" y="117" font-size="76" class="big" fill="#e5453a" textLength="470">橙魚島戲院</text>
  ${G(160, 330, .92, nut({ c: 'r', m: 'happy', arm: 'up' }), 'bob')}${G(118, 352, .78, bun({ m: 'happy' }), 'bob', 0, -.5)}${G(438, 340, .82, mo({ m: 'smile', arm: 'up' }), 'bob', 0, -.3)}${G(494, 366, .72, cat({ m: 'sing', arm: 'sing' }), 'sway')}
  ${G(286, 262, 1.250, fish({ m: 'happy' }), 'float')}${R(-1000, 350, 2600, 60, 0, '#c4342c') + N(52, i => R(-1000 + i * 50, 350, 24, 60, 0, '#d8443a'))}${P('M196 400L210 316H366L380 400Z', '#fff4dc') + N(4, i => P(`M${216 + i * 40} 400L${222 + i * 38} 316h18l2 84Z`, '#e5453a')) + N(13, i => C(212 + i * 12.700, 312 - (i % 3) * 7, 13, i % 2 ? '#fff6d8' : '#ffe49a'))}</svg>`;
}
function lobby() {
  K.dead = 1; music(null); $('play').hidden = $('page').hidden = true; $('lobby').hidden = false; const n = seen(), nf = nextF();
  $('hero').innerHTML = `<h1>橙魚島戲院</h1>${hero()}<div id="cta"><p>${n ? n < 18 ? `看完 ${n} 部，還有 ${18 - n} 部` : '十八部都看完了，店長佩服你！' : '十八個成語，十八部很瞎的短片。<br>店長記憶只有七秒，等你教他意思。'}</p>${nf ? `<button class="go" data-film="${nf.id}">${n ? '下一部：' + nf.t : '買票進場'}</button>` : '<button class="go" data-exam="3">十八部總複習</button>'}</div>`;
  $('halls').innerHTML = HALL.map(([a, b], s) => { const l = FILMS.filter(f => f.set === s), d = l.filter(f => SAVE.log[f.id]).length, q = SAVE.log['q' + s]; return `<section class="hall"><h2>${a}<small>${b}</small></h2><div class="posters">${l.map(f => `<button class="ps" data-film="${f.id}" aria-label="${f.t}${SAVE.log[f.id] ? '，看過了' : ''}">${SVG(f.poster(), 'preserveAspectRatio="xMidYMid slice"')}<b>${f.t}</b>${SAVE.log[f.id] ? '<i><svg viewBox="0 0 20 20"><path d="M4 10l4 5l8 -10" fill="none" stroke="#fff" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round"/></svg></i>' : ''}</button>`).join('')}</div><button class="exam" data-exam="${s}"><svg viewBox="-66 -86 166 166">${fish({ m: q ? 'happy' : 'blank' })}</svg><span><b>${a}小測驗</b><small>${q === 2 ? '一次全對過了！' : q ? '通過了，挑戰一次全對' : d < 6 ? `先看完六部會比較簡單（${d}／6）` : '八題，四選一'}</small></span></button></section>`; }).join('') + `<button class="exam fin" data-exam="3"><svg viewBox="-66 -86 166 166">${fish({ m: SAVE.log.fin ? 'happy' : 'wow' })}</svg><span><b>十八部總複習</b><small>${SAVE.log.fin === 2 ? '一次全對，傳說等級！' : SAVE.log.fin ? '通過了，挑戰一次全對' : '每個成語一題，答錯會再出現'}</small></span></button>${ONSITE ? '<button id="back" data-go="home">回桌遊社</button>' : ''}`;
}

/* ===== 放映機 ===== */
let K = { dead: 1 };
/* 只改有變的地方，動畫才不會一直重來 */
function morph(a, b) { const x = [...a.childNodes], y = [...b.childNodes]; for (let i = 0; i < Math.max(x.length, y.length); i++) { const p = x[i], q = y[i]; if (!q) p.remove(); else if (!p) a.append(q); else if (p.nodeName !== q.nodeName || p.nodeType === 1 && p.getAttribute('data-e') !== q.getAttribute('data-e')) p.replaceWith(q); else if (p.nodeType === 3) { if (p.data !== q.data) p.data = q.data; } else { for (const t of q.attributes) if (p.getAttribute(t.name) !== t.value) p.setAttribute(t.name, t.value); for (const t of [...p.attributes]) if (!q.hasAttribute(t.name)) p.removeAttribute(t.name); morph(p, q); } } }
function newK() {
  const sv = $('sv'), k = { dead: 0, live: 0, w: [] }, never = new Promise(() => { }), pt = e => { const m = sv.getScreenCTM().inverse(); return { x: e.clientX * m.a + m.e, y: e.clientY * m.d + m.f, k: e.target.closest?.('[data-k]')?.dataset.k ?? null }; };
  const on = (t, f, el = sv) => { el.addEventListener(t, f); k.w.push([el, t, f]); }, live = p => p.then(v => k.dead ? never : v);
  k.off = () => { for (const [el, t, f] of k.w) el.removeEventListener(t, f); k.w = []; k.live = 0; };
  k.draw = h => { if (k.dead) return; const s = `<g>${h}</g>`; if (s === k.last) return; k.last = s; if (k.live && sv.firstChild) { const t = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); t.innerHTML = s; morph(sv.firstChild, t.firstChild); } else sv.innerHTML = s; };
  k.ask = t => { if (!k.dead) $('talk').innerHTML = `<b>換你動手</b><br>${t}`; };
  k.down = (f, up) => { on('pointerdown', e => { e.preventDefault(); audio(); f(pt(e)); }); if (up) for (const t of ['pointerup', 'pointercancel']) on(t, up, window); };
  k.tap = () => live(new Promise(r => { const f = e => { e.preventDefault(); audio(); sv.removeEventListener('pointerdown', f); r(pt(e)); }; on('pointerdown', f); }));
  k.move = (f, up) => { let d = 0; k.live = 1; on('pointerdown', e => { d = 1; audio(); f(pt(e)); }); on('pointermove', e => d && f(pt(e)), window); for (const t of ['pointerup', 'pointercancel']) on(t, () => { d = 0; up && up(); }, window); };
  k.drag = f => live(new Promise(r => { let d = 0; k.live = 1; on('pointerdown', e => { if (pt(e).k) { d = 1; audio(); sfx('tick'); } }); on('pointermove', e => d && f(pt(e)), window); for (const t of ['pointerup', 'pointercancel']) on(t, e => { if (d) { d = 0; k.off(); f(pt(e), 1); r(); } }, window); }));
  k.swipe = () => live(new Promise(r => { let s = null; on('pointerdown', e => { s = pt(e); audio(); }); on('pointerup', e => { if (!s) return; const q = pt(e), d = Math.hypot(q.x - s.x, q.y - s.y); k.off(); r(d); }, window); }));
  k.btn = (l, out = []) => live(new Promise(r => { const d = document.createElement('div'); d.className = 'bts'; d.innerHTML = l.map((t, i) => `<button data-i="${i}" ${out[i] ? 'disabled' : ''}>${t}</button>`).join(''); $('talk').append(d); d.onclick = e => { const b = e.target.closest('button'); if (b) { audio(); sfx('tick'); r(+b.dataset.i); } }; }));
  k.loop = f => live(new Promise(r => { k.live = 1; let t0 = performance.now(); const go = t => { if (k.dead) return; const dt = (t - t0) / 1000; if (dt > .03) { t0 = t; if (f(Math.min(dt, .1))) { k.live = 0; return r(); } } requestAnimationFrame(go); }; requestAnimationFrame(go); }));
  k.until = f => k.loop(f); k.wait = t => live(wait(t));
  k.bar = (v, t = '', c = '#ffd35c') => R(60, 14, 280, 24, 12, '#fff') + R(64, 18, Math.max(0, 272 * clamp(v, 0, 1)), 16, 8, c) + (t ? T(200, 32, t, 15, '#22140a') : '');
  /* 台詞：逐字出現；點一下先補完，再點才下一句 */
  k.line = (who, t) => live(new Promise(r => { const b = $('talk'); b.innerHTML = `${who ? `<b>${who}</b><br>` : ''}<span></span><i class="nx" hidden></i>`; const s = b.querySelector('span'), a = [...t]; let i = 0, t0 = performance.now(); const fin = () => { i = a.length; s.textContent = t; b.querySelector('.nx').hidden = false; }, tk = setInterval(() => { if (k.dead) return clearInterval(tk); if (++i >= a.length) { clearInterval(tk); fin(); } else s.textContent = a.slice(0, i).join(''); }, 26); const f = e => { if (e.target.closest?.('#bar')) return; e.preventDefault(); audio(); if (i < a.length) { clearInterval(tk); return fin(); } if (performance.now() - t0 < 260) return; k.off(); r(); }; on('pointerdown', f, $('play')); on('keydown', e => (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowRight') && f(e), window); }));
  k.say = t => { k.off(); return k.line('', t); };
  return k;
}
async function run(id) {
  K.dead = 1; K.off?.(); const f = F(id), k = K = newK(); audio(); $('lobby').hidden = $('page').hidden = true; const p = $('play'); p.hidden = false; p.className = f.st; $('mute').innerHTML = muteI(); music(f.st);
  const dots = n => $('prog').innerHTML = f.shots.map((_, i) => `<u class="${i <= n ? 'on' : ''}"></u>`).join(''); dots(-1); sfx('magic');
  k.draw(f.poster() + R(0, 372, 400, 128, 0, { tale: '#3a2a6acc', ink: '#141018', nut: '#1f5a34d9', pop: '#ff7a9ae0' }[f.st]) + `<g class="pop"><text x="200" y="${446}" font-size="78" class="std" fill="#fff" stroke="#fff" stroke-width="2">${f.t}</text></g>` + T(200, 484, f.tag, 21, '#fff')); await k.line(STN[f.st], '點一下，開演！');
  for (let n = 0; n < f.shots.length; n++) { const s = f.shots[n]; dots(n); k.off(); if (s.mini) { await MINI[s.mini](k); if (k.dead) return; k.off(); continue; } for (let i = 0; i < s.s.length; i++) { k.draw(s.v(i)); sfx(s.s[i][2] || 'tick'); await k.line(s.s[i][0], s.s[i][1]); if (k.dead) return; } }
  k.off(); music(null); const nw = !SAVE.log[id]; mark(id); card(f, nw);
}
function card(f, nw) {
  sfx('ding'); const nx = nextF(f), done = FILMS.filter(x => x.set === f.set).every(x => SAVE.log[x.id]);
  show(`${zy(f)}<div class="sheet"><h3>意思</h3><p class="mean">${f.mean}</p><div class="wd">${f.w.map(([a, b]) => `<span><b>${a}</b>${b}</span>`).join('')}</div></div><div class="sheet hook">${mini(f)}<div><h3>這樣記</h3>${f.hook}</div></div><div class="sheet"><h3>造句</h3>${f.ex}</div>${nw && PID ? '<p style="text-align:center"><b>＋20 金幣</b></p>' : ''}<div class="row">${nw && done ? `<button class="go" data-exam="${f.set}">${HALL[f.set][0]}小測驗</button>` : nx ? `<button class="go" data-film="${nx.id}">下一部：${nx.t}</button>` : '<button class="go" data-exam="3">十八部總複習</button>'}<button class="go sub" data-film="${f.id}">再看一次</button><button class="go sub" data-go="lobby">回大廳</button></div>`);
}
const muteI = () => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h4l5 4v-13l-5 4Z" fill="currentColor"/>${MUTE ? '<path d="M17 9.500l5 5m0 -5l-5 5"/>' : '<path d="M16.500 9q2 3 0 6M19.500 6.500q4 5.500 0 11"/>'}</svg>`;
DEFS.push('<clipPath id="round"><rect width="400" height="500" rx="16"/></clipPath>'); mountDefs();
document.addEventListener('click', e => { const b = e.target.closest('[data-film],[data-exam],[data-go]'); if (!b) return; const d = b.dataset; if (d.film) run(d.film); else if (d.exam) { K.dead = 1; K.off?.(); exam(+d.exam); } else if (d.go === 'home') location.href = '../'; else { lobby(); scrollTo(0, 0); } });
$('quit').onclick = () => { K.dead = 1; K.off?.(); lobby(); }; $('mute').onclick = () => { MUTE = MUTE ? 0 : 1; try { localStorage.setItem('idiom.mute', MUTE); } catch (e) { } $('mute').innerHTML = muteI(); };
addEventListener('contextmenu', e => { if (e.target.closest('#play')) e.preventDefault(); });
lobby(); bake().then(() => { if (!$('lobby').hidden) lobby(); });
