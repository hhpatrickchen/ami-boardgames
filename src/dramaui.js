/* ===== 狗血劇場：演出、小關卡、連線流程 =====
   每支手機各自看戲、各自玩小關卡，只把結果交出去（kind 'a'）；房主收齊後算下一步，再把新狀態傳給大家 */
const D = { id: 0, key: '', mode: '' };
const DRLIM = { cast: 80e3, ep: 130e3, vote: 75e3, show: 45e3, accuse: 110e3 };
// 一半以上的人都好了，就開始倒數，時間到幫還沒好的人交卷，不讓全家乾等
const DRWAIT = { cast: 30e3, ep: 60e3, line: 75e3, vote: 30e3, show: 20e3, accuse: 40e3 };
// 狗血劇場和 AI短劇共用同一套演出和收卷流程
const STG = g => g?.t === 'dr' || g?.t === 'ai', EN = () => GAMES[S.R.g.t], SC = () => S.R.g.t === 'ai' ? AIS : SCRIPTS[S.R.g.sc];
const drKey = () => `${S.R.t0}.${S.R.g.ep}.${S.R.g.ph}`, sleep = ms => new Promise(r => setTimeout(r, ms));
Snd.TONE.push([1, 1.12], [.62, 1.1], [.92, 1.25], [1.25, 1], [.4, 1.15], [.7, 1], [.78, 1.02]);   // 8 旁白，9～14 反派
Snd.TONE.push([.7, 1.02], [1.34, 1.1], [1.02, .95], [.88, 1.14], [1.6, 1.2]);   // 15～19 AI短劇
Snd.TONE.push([.84, .96], [1.08, .98]);   // 20、21 修仙和末日的反派

/* ---- 流程：交卷、收卷 ---- */
function drBoss() { const R = S.R; if (S.net.local) return true; const ok = s => !s.ai && !away(s.id) && !S.P[s.id]?.off, h = R.seats.find(s => s.id === R.host); return (h && ok(h) ? h : R.seats.find(ok))?.id === me().id; }
function drCommit(g) { const N = { ...clone(S.R), g }; if (g.over) N.seats.forEach((s, i) => N.sc[s.id] = (N.sc[s.id] || 0) + g.pts[i]); commit(N); }
function drTick() {
  clearTimeout(S.drT); const R = S.R, g = R?.g; if (!STG(g) || g.over || R.status !== 'play') return; const k = drKey(), DR = EN(); if (!drBoss() && S.force !== k) return;
  const el = Date.now() - g.at, late = !S.net.local && (el > DRLIM[g.ph] || (g.dl && Date.now() > g.dl) || S.force === k || Object.values(S.A).some(a => a.k === k && a.skip));
  const sub = g.sub.map((x, i) => { if (x || isBot(R.seats[i])) return x; const a = S.A[R.seats[i].id]; return a?.k === k ? { s: a.s ?? null, k: !!a.u, x: a.x ?? null, v: a.v ?? null, d: a.d ?? null, ok: 1 } : late ? DR.auto(g, i, R.opt.lv, true) : null; });
  if (R.seats.every((s, i) => isBot(s) || sub[i]) || el > 2500) R.seats.forEach((s, i) => { if (isBot(s) && !sub[i]) sub[i] = DR.auto(g, i, R.opt.lv); });
  if (sub.every(Boolean)) return drCommit({ ...DR.step({ ...clone(g), sub }, R.seats, R.opt.lv), dl: 0 });
  const hs = range(sub.length).filter(i => !isBot(R.seats[i])), left = hs.filter(i => !sub[i]).length, dl = g.dl || (!S.net.local && left && left <= hs.length / 2 ? Date.now() + (g.ph === 'ep' && DR.epOf(g).g === 'line' ? DRWAIT.line : DRWAIT[g.ph]) : 0);
  if (sub.some((x, i) => x && !g.sub[i])) return drCommit({ ...clone(g), sub, dl, n: g.n + 1 });
  S.drT = setTimeout(drTick, el < 2600 ? 2600 - el : 2000);
}
// 房主那邊沒反應時，由其他人接手往下推
function drGuard() { const g = S.R.g; if (g.over || S.R.status !== 'play' || mySeat() < 0) return; if (Date.now() > (g.dl || g.at + DRLIM[g.ph]) + 6e3 + mySeat() * 3e3) { S.force = drKey(); drTick(); } }
function drClock() {
  const R = S.R, g = R?.g; if (S.view !== 'game' || !STG(g)) return; const n = g.dl && !g.over ? Math.max(0, Math.ceil((g.dl - Date.now()) / 1e3)) : null, m = mySeat(), slow = n != null && m >= 0 && !g.sub[m] && D.mode !== 'wait' && S.A[me().id]?.k !== drKey(), h = $('#hur'), c = $('#drcd');
  if (h) { h.hidden = !slow; if (slow) h.textContent = `大家在等你，剩 ${n} 秒`; } if (c) c.textContent = n == null ? '' : n ? `再等 ${n} 秒就自動繼續` : '馬上繼續…';
}
setInterval(drClock, 500);
function drSend(i, v) { const s = S.R.seats[i], o = { k: drKey(), ...v }; S.A[s.id] = o; if (!S.net.local) S.net.put('a', s.id, o); drTick(); if (D.mode !== 'wait' && S.R.g && !S.R.g.over && drKey() === o.k) drTurns(); }
function drStop() { D.id++; D.mode = ''; D.key = ''; clearTimeout(D.t); clearInterval(D.iv); D.tap = null; try { speechSynthesis.cancel(); } catch { } }

/* ---- 演出 ---- */
// 海報標題只在詞的中間斷行
const brk = t => ['烤肉被駁回|一百次', '重生|一九九六', '我家掃地的|是戰神', '聖誕禮物|失蹤案', '全宗門|最廢的我', '末日|第一百天', '顧總的人生，|是我們寫的'].find(x => x.replace('|', '') === t)?.replace('|', '<wbr>') || t;
const drN = i => esc(S.R.seats[i]?.name || ''), drA = () => S.R.g.lead[S.R.g.ep % S.R.seats.length], drB = () => S.R.g.lead[(S.R.g.ep + 1) % S.R.seats.length];
const fillT = (t, x = {}) => t.replace(/\{(\w+)\}/g, (_, k) => ({ A: drN(drA()), B: drN(drB()), Aj: PERSONA[S.R.seats[drA()].av].job, M: drN(S.R.g.mole), N: S.R.seats.length, P: S.R.seats.slice(0, 3).map((_, i) => drN(i)).join('、') + (S.R.seats.length > 3 ? '，還有其他人' : ''), K: S.R.g.bug, ...x })[k] ?? '');
function actor(w, mood) {
  if (ROLE[w]) return `<svg viewBox="0 0 120 120"><use href="#np${ROLE[w].np}${mood === 's' ? 's' : ''}"/></svg>`;
  if (w === 'V') return `<svg viewBox="0 0 120 120"><use href="#np${SCRIPTS[S.R.g.sc].foe}${mood === 's' ? 's' : ''}"/></svg>`;
  const s = S.R.seats[w], f = s.ai ? '' : photo(s, mood ? 'x' : 'f'), c = CAST[s.av]; if (!f) return `<svg viewBox="0 0 120 120"><use href="#av${s.av}${mood}"/></svg>`;
  inkSeed = 41 + w * 13; const BODY = 'M10 124C12 106 36 98 60 97C84 98 108 105 111 124Z', NECK = 'M44 99L61 117L77 98L70 94H51Z', RING = 'M18 55C17 24 38 3 61 3C86 4 103 26 102 56C101 86 83 106 60 106C37 105 19 85 18 55Z';
  return `<svg viewBox="0 0 120 120">${offReg(fl(BODY, c.cloth) + fl(NECK, c.trim))}${ink('M10 124C12 106 36 98 60 97C84 98 108 105 111 124', 3.4, .6, .6)}${ink('M44 99L61 117L77 98', 2.6)}${fl(RING, '#fffaf0')}<clipPath id="oc${w}"><ellipse cx="60" cy="54.500" rx="38" ry="47.500"/></clipPath><image href="data:image/jpeg;base64,${f}" x="11" y="6" width="98" height="98" preserveAspectRatio="xMidYMid slice" clip-path="url(#oc${w})" style="filter:contrast(1.08) sepia(.16)"/>${ink(RING, 3.6)}</svg>`;
}
function drSay(t, a) { if (!Snd.voxOn) return Promise.resolve(); try { speechSynthesis.cancel(); } catch { } return Snd.tts(t.replace(/[「」『』]/g, ''), a, 900 + t.length * 230, 1); }
function dmk() {
  const box = $('#dmk'); if (!box || Math.random() < .25 || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const e = document.createElement('span'); const own = SC().dmk, L0 = own && Math.random() < .5 ? own : DMK; e.innerHTML = fillT(L0[Math.random() * L0.length | 0]); const now = Date.now(), L = D.lane ??= [0, 0, 0, 0, 0], free = shuffle(range(5).filter(i => now - L[i] > 4200)); if (!free.length) return; L[free[0]] = now; e.style.top = 4 + free[0] * 19 + '%'; e.style.animationDuration = '6.500s'; box.append(e); setTimeout(() => e.remove(), 8200);
}
async function drLine(w, raw, mood = '') {
  const id = D.id, t = fillT(raw), who = w === 'A' ? drA() : w === 'B' ? drB() : w, box = $('#act'), sub = $('#sub'); if (!box) return;
  const role = who === 'V' ? { name: FOES[SCRIPTS[S.R.g.sc].foe].name, v: 9 + SCRIPTS[S.R.g.sc].foe } : ROLE[who];
  if (role && who !== 'V') { if (who === 'G') D.L = 'G'; else D.R = who; } else if (who !== 'n') { if (who === 'V') D.R = 'V'; else if (D.R != null && D.R !== 'V' && D.L !== who) D.R = who; else if (D.L == null || D.R === 'V' || D.L === who) D.L = who; else D.R = who; }
  box.innerHTML = [['l', D.L], ['r', D.R]].map(([c, x]) => x == null ? '' : `<div class="actor ${c} ${x === who ? 'on' : ''}">${actor(x, x === who ? mood : '')}</div>`).join('');
  sub.className = 'sub' + (who === 'n' ? ' nar' : who === 'V' ? ' foe' : role ? ' r' + who : ''); sub.innerHTML = (who === 'n' ? '' : `<b>${role ? role.name : drN(who)}</b>`) + `<p>${t}</p>`; dmk();
  const plain = sub.querySelector('p').textContent, talk = drSay(plain, who === 'n' ? 8 : role ? role.v : S.R.seats[who].av);
  await Promise.race([Promise.all([sleep(900 + plain.length * 95), talk]), new Promise(r => D.tap = r)]); D.tap = null; if (D.id === id) await sleep(60);
}
async function drStory(lines, mood) { const id = D.id; D.mode = 'story'; D.skip = false; ov(''); $('#skip').hidden = false; for (const [w, t] of EN().pick(S.R.g, lines)) { if (D.id !== id) return false; if (D.skip) break; await drLine(w, t, w === 'V' ? mood === 'h' ? 's' : '' : mood || ''); } if (D.id !== id) return false; $('#skip').hidden = true; return true; }
function drSet(bg) { D.L = D.R = null; $('#bg').innerHTML = scene(bg); $('#act').innerHTML = ''; $('#sub').className = 'sub'; $('#sub').innerHTML = ''; $('#skip').hidden = true; }
const ov = (h, c = '') => { const o = $('#ov'); if (o) { o.className = 'ov ' + c; o.innerHTML = h; $('#stg').classList.toggle('cov', !!h); $('#stg').classList.toggle('min', h.includes('class="mg"')); } };

/* ---- 主畫面 ---- */
function vDrama(fresh) {
  const R = S.R, g = R.g, key = R.code + '|' + R.round + '|' + g.t, sc = SC();
  if (fresh || S.skel !== key || !$('#stg')) {
    S.skel = key; drStop(); app.innerHTML = `<main class="play dram ${g.t === 'ai' ? 'aid' : ''}"><div class="bar"><button class="ib" data-a="askleave" aria-label="離開">${ic('back')}</button><h2>${g.t === 'ai' ? 'AI短劇' : sc.title}</h2>${S.net.local ? '' : `<button class="ib" data-a="emo" aria-label="喊話">${ic('chat')}</button>`}<button class="ib" data-a="rules" aria-label="玩法">${ic('help')}</button><button class="ib" data-a="sound" aria-label="設定">${ic('set')}</button></div><div><div class="strip" id="strip"></div>${g.t === 'ai' ? '<div class="mets" id="mets"></div>' : '<div class="heat" id="heat"><b>內鬼值</b><span><i></i></span><em></em></div>'}</div>
    <div class="stg" id="stg"><div id="bg"></div><div id="act"></div><div id="dmk" aria-hidden="true"></div>${g.t === 'ai' ? '<div class="wm" aria-hidden="true">AI 生成</div>' : ''}<div class="ept" id="ept"></div><button class="skip" id="skip" data-a="drskip" hidden>跳過劇情</button><div class="sub" id="sub"></div><div class="ov" id="ov"></div><div class="hur" id="hur" hidden></div></div></main>`;
    $('#stg').onclick = e => { if (!e.target.closest('button,input,#ov > *')) D.tap?.(); };
  }
  strip(); if (g.ph !== 'show' && !(g.over && S.shownEnd !== R.round)) g.t === 'ai' ? aiMets() : drHeat(); const k = drKey(); if (D.key !== k) { drStop(); D.key = k; drEnter(); } else if (D.mode === 'wait') drTurns();
}
// 內鬼值的條；揭曉那一集先不動，等演完再往上跳
function drHeat(up) {
  const g = S.R.g, e = $('#heat'); if (!e || g.t !== 'dr') return; const v = g.heat; e.querySelector('i').style.width = v + '%'; e.querySelector('em').textContent = v; const hot = v >= 70; $('.dram').classList.toggle('hot', hot); D.hot = hot; if (up) { e.classList.remove('jp'); void e.offsetWidth; e.classList.add('jp'); }
}
setInterval(() => { if (S.view === 'game' && D.hot && (D.mode === 'act' || D.mode === 'wait') && S.R?.g?.t === 'dr' && !S.R.g.over) { Snd.tone(62, 0, .14, 'sine', .3); Snd.tone(52, .24, .16, 'sine', .24); } }, 1150);
const dnames = a => a.map(drN).join('、'), clueT = c => !c.sab ? '倒帶看了一遍，這一集沒有人動手腳。' : c.set ? `倒帶發現，有人動了手腳！就在${dnames(c.set)}之中。` : '倒帶發現，這一集有人動了手腳！';
const tipT = t => t.w != null ? `動手腳的不是 <b>${drN(t.w)}</b>` : `內鬼這集的分數，比平均<b>${t.hi ? '高' : '低'}</b>`;
async function drEnter() {
  if (S.R.g.t === 'ai') return aiEnter();
  const R = S.R, g = R.g, sc = SCRIPTS[g.sc], ep = DR.epOf(g), id = D.id, old = !S.net.local && Date.now() - g.at > 3e4, say = (h) => D.id === id && h();
  $('#ept').innerHTML = g.ph === 'cast' ? '' : g.ph === 'accuse' || g.ph === 'end' ? `大結局<b>${g.ph === 'end' ? '真相大白' : '誰是內鬼？'}</b>` : `第 ${g.ep + 1} 集<b>${ep.t}</b>`;
  if (g.ph === 'cast') {
    drSet(sc.eps[0].bg); D.mode = 'story'; ov(`<div class="poster"><small>${sc.tag}</small><h1 class="${brush(sc.title)}">${brk(sc.title)}</h1><p>${sc.log}</p><div class="who">${R.seats.map(s => pav(s)).join('')}</div><span>領銜主演　${R.seats.map(s => esc(s.name)).join('、')}</span></div>`, 'full'); Snd.fx('cut');
    await Promise.race([Promise.all([sleep(3600), drSay(sc.title + '。' + sc.log, 8)]), new Promise(r => D.tap = r)]); return say(drTurns);
  }
  if (g.ph === 'ep') { drSet(ep.bg); if (!old && !await drStory(ep.a)) return; return say(drTurns); }
  if (g.ph === 'vote') { if (!$('#bg').innerHTML) drSet(ep.bg); return drTurns(); }
  if (g.ph === 'show') {
    const r = g.res[g.ep], w = r.win, s = R.seats[w], P = PERSONA[s.av]; if (!$('#bg').innerHTML) drSet(ep.bg); D.L = D.R = null;
    if (!old) {
      if (ep.g === 'line') { const top = g.votes.indexOf(Math.max(...g.votes)); if (!await drStory([['n', '全場最高票的神台詞是……'], [top, g.txt[top].replace(/[<>&]/g, '')]], 'h')) return; }
      if (!await drStory(r.ok ? ep.w : ep.l, r.ok ? 'h' : 's')) return; const first = g.shown[w] <= 1;
      if (!await drStory([['n', (first ? P.rv : AGAIN[g.ep % AGAIN.length]).replaceAll('{N}', drN(w))]])) return;
      cutin(s, first ? P.real + '！' : '又是我！', 'h'); if (quip(s.id, 'cx')) Snd.say(s, ['cx']); else drSay(first ? P.real : '又是我', s.av); await sleep(photo(s, 'x') && !s.ai ? 2000 : 1600); if (D.id !== id) return;
      if (!await drStory([['n', clueT(g.clue[g.ep]).replaceAll('<b>', '').replaceAll('</b>', '')]])) return;
    }
    drHeat(!old); if (!old && g.res[g.ep].h >= 70) Snd.tone(70, 0, .5, 'sawtooth', .08);
    return say(drTurns);
  }
  if (g.ph === 'accuse') { drSet('night'); if (!old && !await drStory(sc.acc)) return; return say(drTurns); }
  if (g.ph === 'end') {
    drSet(sc.eps[4].bg); const t = g.votes.indexOf(Math.max(...g.votes));
    drHeat(); if (!await drStory(g.blown ? [['n', '內鬼值滿了！還來不及投票，內鬼就已經得逞。'], ['n', '真正的內鬼是……']] : [['n', `投票結果，最多人懷疑的是……${drN(t)}！`], ['n', g.caught ? '這一次，大家沒有看錯。' : '可惜，大家都被騙了。真正的內鬼是……']])) return;
    cutin(R.seats[g.mole], '內鬼是我！', g.caught ? 's' : 'h'); drSay('內鬼是我', R.seats[g.mole].av); await sleep(1900); if (D.id !== id) return;
    if (!await drStory(sc.end[g.end], g.end === 'bad' ? 's' : 'h')) return; D.mode = 'fin'; const n = g.res.filter(r => r.ok).length; Snd.fx('win');
    ov(`<div class="dc"><small>全劇終</small><h2>${{ best: '爽文大結局', mid: '意猶未盡的結局', bad: '虐心結局，等續集' }[g.end]}</h2><p>五集裡全家過了 ${n} 集，內鬼${g.caught ? '被抓到了' : g.blown ? '提前得逞' : '成功逃走'}。</p><div class="mole">${pav(R.seats[g.mole], g.caught ? 's' : 'h')}<b>內鬼：${drN(g.mole)}</b></div><p class="mut">${(e => e.length ? `第 ${e.join('、')} 集，就是他動的手腳。` : '從頭到尾都在潛伏，一次也沒動手。')(g.res.flatMap((r, i) => r.sab ? [i + 1] : []))}</p><button class="btn p" data-a="end">看誰是本季戲精</button></div>`);
  }
}
/* ---- 輪到誰操作 ---- */
function drTurns() {
  const R = S.R, g = R.g, loc = S.net.local, id = D.id; if (!STG(g) || g.over) return; const hs = range(R.seats.length).filter(i => !R.seats[i].ai);
  if (loc && g.ph === 'show') return g.t === 'ai' ? aiResult(hs) : drResult(hs, true);
  const todo = i => i >= 0 && !g.sub[i] && S.A[R.seats[i].id]?.k !== drKey(), i = loc ? hs.find(todo) ?? -1 : mySeat(); if (!todo(i)) return drWait();
  if (loc && hs.length > 1) { D.mode = 'pass'; const s = R.seats[i]; return ov(`<div class="dc"><div class="big">${pav(s, 'h')}</div><h2>換 ${esc(s.name)}</h2><p>把手機交給 ${esc(s.name)}，其他人先別偷看</p><button class="btn p" data-a="drgo" data-v="${i}">我是 ${esc(s.name)}</button></div>`); }
  drAct(i);
}
function drWait() {
  const R = S.R, g = R.g, left = R.seats.filter((s, i) => !g.sub[i] && !isBot(s) && S.A[s.id]?.k !== drKey()); D.mode = 'wait'; clearInterval(D.iv);
  ov(`<div class="dc"><h2>${mySeat() < 0 ? '觀戰中' : '交出去了！'}</h2><p>${left.length ? '等 ' + left.map(s => esc(s.name)).join('、') + (g.ph === 'ep' ? ' 拍完這一場' : ' 決定') : '馬上揭曉…'}</p><p class="mut" id="drcd"></p><div class="who">${R.seats.map((s, i) => `<span class="${g.sub[i] ? 'ok' : ''}">${pav(s)}</span>`).join('')}</div><button class="btn s" id="drno" data-a="drnowait" hidden>不等了，直接繼續</button></div>`);
  const t0 = Date.now(); D.iv = setInterval(() => { const a = S.A[me().id]; if (!S.net || S.net.local || D.mode !== 'wait') return; if (Date.now() - t0 > 12e3 && $('#drno') && left.length && mySeat() >= 0) $('#drno').hidden = false; const i = mySeat(); if (i >= 0 && a?.k === drKey() && !S.R.g.sub[i]) S.net.put('a', me().id, a); }, 5000);
}
// 玩一個小關卡，回傳分數；中途換場就回傳 null
async function drMini(ep, i, foe) {
  const id = D.id; D.mode = 'mini'; ov('<div class="mg"><div class="tb"><i></i></div><div class="hud"></div><div class="mf"></div></div>', 'full'); const mf = $('.mf');
  for (const n of [3, 2, 1]) { mf.innerHTML = `<b class="cd">${n}</b>`; Snd.fx('tap'); await sleep(620); if (D.id !== id) return null; } mf.innerHTML = '';
  const sco = lim100(await MG[ep.g](mf, { ep, i, big: S.big, id, foe })); if (D.id !== id) return null; Snd.fx(sco >= 60 ? 'win' : 'place');
  ov(`<div class="dc"><small>這一場</small><div class="sco">${sco}</div><p>${sco >= 85 ? '影帝影后等級！' : sco >= 60 ? '導演說：很好，再來一條！' : sco >= 35 ? '觀眾：有誠意。' : '導演默默轉過頭……'}</p></div>`); await sleep(1300); return D.id === id ? sco : null;
}
const secret = i => S.R.g.mole === i ? '你是<b>內鬼</b>：把內鬼值推高，別被發現！' : '你是<b>自己人</b>：一起過關，找出內鬼。';
// 每集偷偷選一件事：內鬼和自己人看到的位置、按的次數都一樣
const deed = i => { const g = S.R.g, m = g.mole === i, h = m && g.hold === i, L = m ? [['潛伏', '自己多 8 分'], ['搞破壞', h ? '被盯著，不能動' : '全家扣 12 分']] : [['加油', '自己多 8 分'], ['查線索', '多知道一件事']]; return `<div class="dd ${m ? 'm' : ''}"><small>${m ? '你是<b>內鬼</b>，偷偷選一件事' : '你是<b>自己人</b>，偷偷選一件事'}</small>${L.map(([a, b], k) => `<button data-d="${k}" aria-pressed="false" ${k && h ? 'disabled' : ''}><b>${a}</b><span>${b}</span></button>`).join('')}</div>`; };
function drAct(i) {
  if (S.R.g.t === 'ai') return aiAct(i);
  const R = S.R, g = R.g, s = R.seats[i], P = PERSONA[s.av], ep = DR.epOf(g), id = D.id; D.mode = 'act'; const done = v => D.id === id && drSend(i, v);
  if (g.ph === 'cast') { ov(`<div class="dc role ${g.mole === i ? 'bad' : ''}"><small>${esc(s.name)} 的角色</small><div class="big">${pav(s)}</div><h2>表面上是${P.job}</h2><p class="hid">其實是<b>${P.real}</b></p><p>絕招「${P.sk}」<br>${P.sd}，整部戲只能用一次。</p><p class="sec">${secret(i)}</p><button class="btn p" id="dok">記住了，開拍！</button></div>`); return $('#dok').onclick = () => done({ ok: 1 }); }
  if (g.ph === 'ep') {
    const can = g.used[i] < 0; let use = false;
    ov(`<div class="dc tk"><h2>${ep.m}</h2><p>${ep.good ? `左右拖曳去接「${ep.good}」，閃開「${ep.bad}」。` : HOW[ep.g]}</p>${can ? `<button class="skl" id="dsk" aria-pressed="false"><b>發動絕招：${P.sk}</b><span>${P.sd}</span></button>` : ''}${deed(i)}<button class="btn p" id="dok" disabled>先選上面一件事</button></div>`);
    let dd = 0; document.querySelectorAll('.dd button').forEach(b => b.onclick = () => { dd = +b.dataset.d; document.querySelectorAll('.dd button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#dok').disabled = false; $('#dok').textContent = ep.g === 'line' ? '寫台詞' : '開拍！'; Snd.fx('tap'); });
    if (can) $('#dsk').onclick = e => { use = !use; e.currentTarget.setAttribute('aria-pressed', use); Snd.fx(use ? 'cut' : 'tap'); };
    return $('#dok').onclick = async () => {
      if (ep.g === 'line') return drWrite(i, use, v => done({ ...v, d: dd })); const sco = await drMini(ep, i, SCRIPTS[g.sc].foe); if (sco != null) done({ s: sco, u: use, d: dd });
    };
  }
  if (g.ph === 'vote') { ov(`<div class="dc"><small>${esc(ep.q)}</small><h2>哪一句最狗血？</h2><div class="ln">${shuffle(range(R.seats.length).filter(k => k !== i)).map(k => `<button data-v="${k}">「${esc(g.txt[k])}」</button>`).join('')}</div><p class="mut">不能投自己，也看不到是誰寫的。</p></div>`); return $('.ln').onclick = e => { const b = e.target.closest('[data-v]'); if (b) done({ v: +b.dataset.v }); }; }
  if (g.ph === 'show') return drResult([i]);
  if (g.ph === 'accuse') { ov(`<div class="dc"><h2>指出內鬼！</h2><p>猜對多 40 個讚。</p>${dtips(i)}<div class="sus">${range(R.seats.length).filter(k => k !== i).map(k => `<button data-v="${k}">${pav(R.seats[k])}<b>${drN(k)}</b><span class="brs" role="img" aria-label="五集分數 ${g.res.map(r => r.s[k]).join('、')}">${g.res.map(r => `<i${r.s[k] < 40 ? ' class="lo"' : ''} style="height:${Math.max(8, r.s[k])}%"></i>`).join('')}</span><small class="ls">${listed(k, i)}</small></button>`).join('')}</div><p class="mut">長條是分數。分數低不一定是內鬼。</p></div>`); $('.sus').onclick = e => { const b = e.target.closest('[data-v]'); if (b) done({ v: +b.dataset.v }); }; }
}
function drWrite(i, use, done) {
  const ep = DR.epOf(S.R.g); D.mode = 'mini'; ov(`<div class="dc"><small>${esc(S.R.seats[i].name)} 的神台詞</small><h2>「${ep.q}」</h2><input class="field" id="dtx" maxlength="24" placeholder="自己寫，或點下面的" autocomplete="off"><div class="ln sug">${shuffle([...ep.sug]).slice(0, 3).map(x => `<button>${x}</button>`).join('')}</div><button class="btn p" id="dok">就這句！</button></div>`);
  $('.sug').onclick = e => { const b = e.target.closest('button'); if (b) $('#dtx').value = b.textContent; }; const go = () => { const x = clean($('#dtx').value.trim()).slice(0, 24); if (!x) return toast('先寫一句，或點一句現成的'); done({ x, u: use }); };
  $('#dok').onclick = go; onEnter($('#dtx'), go);
}
const dtips = i => { const t = (S.R.g.tip[i] || []).filter(x => x.w == null).slice(-3); return t.length ? `<p class="sec tips">你查到：${t.map(x => `第 ${x.e + 1} 集內鬼的分數比平均<b>${x.hi ? '高' : '低'}</b>`).join('、')}</p>` : ''; };
const listed = (k, i) => { if (S.R.g.tip[i]?.some(t => t.w === k)) return '<u>查過，不是</u>'; const L = S.R.g.clue.filter(c => c.set); return L.length ? `名單 ${L.filter(c => c.set.includes(k)).length}/${L.length}` : `被指 ${S.R.g.sus[k]} 次`; };
function drResult(ids) {
  const R = S.R, g = R.g, r = g.res[g.ep], i = ids[0], pk = ids.length === 1 || !S.net.local ? g.peek[i] : null; D.mode = 'act'; const c = g.clue[g.ep], fin = g.ep >= 4, tp = ids.length === 1 && g.tip[i]?.at(-1)?.e === g.ep ? g.tip[i].at(-1) : null;
  ov(`<div class="dc rs"><h2 class="${r.ok ? 'gd' : 'bd2'}">${r.ok ? '全家反擊成功！' : '反派得逞了…'}</h2><div class="fam"><i style="width:${r.avg}%"></i><u style="left:${r.goal}%"></u><em>平均 ${r.avg}，標準 ${r.goal}</em></div><p class="clu ${c.sab ? 'y' : ''}">${clueT(c).replace('倒帶看了一遍，', '').replace('倒帶發現，', '')}</p><div class="rl">${range(R.seats.length).sort((a, b) => g.pt[b] - g.pt[a]).map(k => `<button class="${k === r.win ? 'top' : ''} ${c.set?.includes(k) ? 'lst' : ''}" data-v="${k}" ${fin || (ids.length === 1 && k === i) ? 'disabled' : ''}>${pav(R.seats[k], k === r.win ? 'h' : '')}<span><b class="nm">${drN(k)}</b>${r.sk.includes(k) ? `<small>${PERSONA[R.seats[k].av].sk}</small>` : k === r.win ? '<small>MVP</small>' : ''}</span><em>+${r.add[k]}</em></button>`).join('')}</div>${pk ? `<p class="sec">貓眼看穿：${drN(pk.who)} ${pk.bad ? '是<b>內鬼</b>！' : '是自己人。'}（只有你看得到）</p>` : ''}${tp ? `<p class="sec">你查到：${tipT(tp)}</p>` : ''}${fin ? '' : `<p class="ask">${ids.length > 1 ? '一起討論，點一個最可疑的人' : '誰最可疑？點他一下'}</p>`}<button class="btn p" id="dok">${fin ? (g.heat >= 100 ? '內鬼值滿了……' : '揪出內鬼') : '看不出來，先看下一集'}</button></div>`); let sv = -1;
  $('.rl').onclick = e => { const b = e.target.closest('button:not(:disabled)'); if (!b) return; sv = sv === +b.dataset.v ? -1 : +b.dataset.v; document.querySelectorAll('.rl button').forEach(x => x.classList.toggle('sel', +x.dataset.v === sv)); $('#dok').textContent = sv < 0 ? '看不出來，先看下一集' : `我覺得是 ${R.seats[sv].name}`; Snd.fx('tap'); };
  const id = D.id; $('#dok').onclick = () => { if (D.id !== id) return; if (S.net.local) { ids.forEach(k => S.A[R.seats[k].id] = { k: drKey(), ok: 1, v: sv === k ? -1 : sv }); drTick(); } else drSend(i, { ok: 1, v: sv }); };
}
const lim100 = x => Math.max(0, Math.min(100, Math.round(x || 0)));

/* ---- 小關卡：每個都回傳 0～100 分 ---- */
const MG = {
  run(sec, o, tick) { return new Promise(ok => { const t0 = performance.now(), bar = $('.tb i'); let last = t0; const f = t => { if (D.id !== o.id) return; const p = (t - t0) / 1000; if (bar) bar.style.width = Math.max(0, 100 - p / sec * 100) + '%'; if (tick?.(p, Math.min(.05, (t - last) / 1000)) === false || p >= sec) return ok(p); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); }); },
  hud(t) { const h = $('.hud'); if (h) h.textContent = t; },
  pop(el, t, c = '') { const b = document.createElement('b'); b.className = 'pw ' + c; b.textContent = t; el.append(b); setTimeout(() => b.remove(), 600); },
  // 打臉：3×3 冒出壞人
  async slap(f, o) {
    f.innerHTML = `<div class="holes">${range(9).map(() => '<button><span></span></button>').join('')}</div>`; const B = [...f.querySelectorAll('button')], up = Array(9).fill(null), life = o.big ? 1.45 : .92, gap = o.big ? .85 : .52; let next = .1, all = 0, hit = 0, bad = 0;
    const pals = shuffle(range(8)), down = k => { up[k] = null; B[k].className = ''; };
    B.forEach((b, k) => b.onpointerdown = e => { e.preventDefault(); const u = up[k]; if (!u || u.d) return; u.d = 1; u.t += .28; if (u.foe) { hit++; b.classList.add('hit'); b.firstChild.innerHTML = nav(4, 's'); MG.pop(b, '啪！'); Snd.tone(180, 0, .12, 'square', .1); } else { bad++; MG.pop(b, '誤傷！', 'x'); Snd.fx('bad'); } MG.hud(`打中 ${hit}`); });
    await MG.run(14, o, p => { up.forEach((u, k) => { if (u && p > u.t) down(k); }); if (p > next && p < 13.2) { next = p + gap * (.8 + Math.random() * .4); const k = shuffle(range(9).filter(x => !up[x]))[0]; if (k != null) { const foe = Math.random() < .76; if (foe) all++; up[k] = { foe, t: p + life }; B[k].firstChild.innerHTML = foe ? nav(4) : av(pals[k % 8]); B[k].className = 'up' + (foe ? '' : ' pal'); } } });
    return (hit - bad * 2) / Math.max(1, all * (o.big ? .88 : .96)) * 100;
  },
  // 接東西
  async cash(f, o) {
    f.innerHTML = `<div class="fld"><div class="bsk">${pav(S.R.seats[o.i], 'h')}</div></div>`; const F = f.firstChild, K = F.firstChild; let x = .5, next = .2, good = 0, got = 0, bad = 0; const it = [], mv = e => { const r = F.getBoundingClientRect(); x = Math.max(.08, Math.min(.92, (e.clientX - r.left) / r.width)); }; F.onpointerdown = F.onpointermove = mv;
    await MG.run(15, o, (p, dt) => {
      const W = F.clientWidth, H = F.clientHeight; K.style.transform = `translate(${x * W - K.offsetWidth / 2}px,0)`;
      if (p > next && p < 13) { next = p + (o.big ? .62 : .42) * (.7 + Math.random() * .6); const g = Math.random() < .7, e = document.createElement('i'); e.className = 'it ' + (g ? 'g' : 'b'); e.textContent = g ? o.ep.good : o.ep.bad; F.append(e); if (g) good++; it.push({ e, g, x: .1 + Math.random() * .8, y: -.08, v: (o.big ? .34 : .46) + Math.random() * .2, s: Math.random() * 6 }); }
      for (let k = it.length - 1; k >= 0; k--) { const q = it[k]; q.y += q.v * dt; const X = q.x + Math.sin(p * 2 + q.s) * .04; q.e.style.transform = `translate(${X * W - q.e.offsetWidth / 2}px,${q.y * H}px) rotate(${Math.sin(p * 3 + q.s) * 12}deg)`; if (q.y > .76 && q.y < .92 && Math.abs(X - x) * W < K.offsetWidth * .62) { if (q.g) { got++; Snd.tone(900, 0, .07); } else { bad++; Snd.fx('bad'); K.classList.add('ow'); setTimeout(() => K.classList.remove('ow'), 300); } q.e.remove(); it.splice(k, 1); MG.hud(`接到 ${got}`); } else if (q.y > 1.05) { q.e.remove(); it.splice(k, 1); } }
    });
    return (got - bad * 1.2) / Math.max(1, good * (o.big ? .85 : .95)) * 100;
  },
  // 找出表情不同的
  async find(f, o) {
    let n = 0, lock = 0; const goal = o.big ? 6 : 11, P = [['', 'h'], ['h', 's'], ['', 's']];
    const make = () => { const c = o.big ? 3 : n < 2 ? 3 : n < 6 ? 4 : 5, q = P[Math.random() * 3 | 0], a = (Math.random() * 8 | 0), who = a === 5 && q[0] === '' && q[1] === 'h' ? 2 : a, odd = Math.random() * c * c | 0; f.innerHTML = `<div class="fg" style="--c:${c}">${range(c * c).map(k => `<button data-k="${k === odd ? 1 : 0}">${av(who, k === odd ? q[1] : q[0])}</button>`).join('')}</div>`; };
    f.onpointerdown = e => { const b = e.target.closest('button'); if (!b || performance.now() < lock) return; if (b.dataset.k === '1') { n++; Snd.tone(880 + n * 40, 0, .1); MG.hud(`找到 ${n}`); make(); } else { lock = performance.now() + 700; b.classList.add('no'); Snd.fx('bad'); } };
    make(); await MG.run(18, o); return n / goal * 100;
  },
  // 停在目標數字
  async sign(f, o) {
    let tot = 0; for (let r = 0; r < 3; r++) {
      const goal = o.ep.goal[r], max = Math.round(goal * 1.7), spd = (o.big ? .42 : .62) + r * .12; let v = 0, stop = false, dir = 1;
      f.innerHTML = `<div class="sg"><p>第 ${r + 1} 次，目標</p><b class="tg">${goal}${o.ep.u}</b><div class="rail"><u style="left:${goal / max * 100}%"></u><i></i></div><b class="nu">0</b><button class="btn p big">${o.ep.btn}</button></div>`; const nu = f.querySelector('.nu'), dot = f.querySelector('.rail i'); f.querySelector('button').onpointerdown = e => { e.preventDefault(); stop = true; };
      await MG.run(9, o, (p, dt) => { v += dir * spd * dt; if (v > 1) { v = 1; dir = -1; } if (v < 0) { v = 0; dir = 1; } dot.style.left = v * 100 + '%'; nu.textContent = Math.round(v * max) + o.ep.u; return !stop; }); if (D.id !== o.id) return 0;
      const off = Math.abs(v * max - goal) / goal, s = stop ? Math.max(0, 1 - off / (o.big ? .42 : .3)) : 0; tot += s; MG.hud(off < .02 ? '分毫不差！' : off < .1 ? '很接近！' : '差一點…'); Snd.fx(s > .7 ? 'turn' : 'bad'); nu.classList.add(s > .7 ? 'ok' : 'no'); await sleep(900); if (D.id !== o.id) return 0;
    } return tot / 3 * 100;
  },
  // 看到「反轉！」才拍
  async flip(f, o) {
    const W = ['反省！', '反正！', '反胃！', '反而！', '反彈！', '反應！', '回轉！', '反對！'], N = 5, ok = o.big ? 2.4 : 1.5; let tot = 0; f.innerHTML = '<button class="desk"><b></b><span>拍桌</span></button>'; const b = f.querySelector('button'), w = f.querySelector('b'); let hit = 0; b.onpointerdown = e => { e.preventDefault(); hit = performance.now(); b.classList.add('dn'); setTimeout(() => b.classList.remove('dn'), 120); };
    for (let r = 0; r < N; r++) {
      hit = 0; let early = false; const seq = shuffle([...W]).slice(0, 1 + (Math.random() * 3 | 0)); w.className = ''; w.textContent = '……'; await sleep(500 + Math.random() * 500);
      for (const x of seq) { if (D.id !== o.id) return 0; w.textContent = x; Snd.tone(330, 0, .05); await sleep((o.big ? 950 : 640) + Math.random() * 250); if (hit) { early = true; break; } }
      if (D.id !== o.id) return 0; if (early) { w.className = 'no'; w.textContent = '太早了！'; Snd.fx('bad'); MG.hud(`${r + 1}／${N}`); await sleep(800); continue; }
      hit = 0; w.className = 'go'; w.textContent = '反轉！'; const t0 = performance.now(); Snd.tone(990, 0, .1); await MG.run(ok, o, () => !hit); if (D.id !== o.id) return 0; const d = (hit - t0) / 1000; if (hit) { const s = Math.max(.15, Math.min(1, 1 - (d - (o.big ? .7 : .38)) / (ok - .3))); tot += s; w.textContent = s > .75 ? '漂亮！' : '拍到了'; Snd.fx('cut'); } else { w.className = 'no'; w.textContent = '太慢了…'; } MG.hud(`${r + 1}／${N}`); await sleep(700);
    } return tot / N * 104;
  },
  // 照順序點數字
  async safe(f, o) {
    const n = o.big ? 9 : 12, lo = o.big ? 11 : 8, hi = o.big ? 34 : 25; let k = 1, pen = 0; f.innerHTML = `<div class="nums" style="--c:3">${shuffle(range(n)).map(x => `<button data-n="${x + 1}">${x + 1}</button>`).join('')}</div>`; MG.hud('從 1 開始');
    f.onpointerdown = e => { const b = e.target.closest('button'); if (!b || b.classList.contains('ok')) return; if (+b.dataset.n === k) { b.classList.add('ok'); k++; Snd.tone(400 + k * 45, 0, .08); MG.hud(k > n ? '開了！' : `下一個 ${k}`); } else { pen++; b.classList.add('no'); setTimeout(() => b.classList.remove('no'), 250); Snd.fx('bad'); } };
    const t = await MG.run(hi, o, () => k <= n) + pen; return k <= n ? (k - 1) / n * 35 : 100 - Math.max(0, t - lo) / (hi - lo) * 65;
  },
  // 狂點集氣
  async rage(f, o) {
    const goal = o.big ? 34 : 60; let n = 0; f.innerHTML = `<button class="rg"><span>${actor(o.i, 'h')}</span><b>狂點！</b></button><div class="pw2"><i></i></div>`; const b = f.querySelector('button'), i = f.querySelector('.pw2 i'); b.onpointerdown = e => { e.preventDefault(); n++; i.style.width = Math.min(100, n / goal * 100) + '%'; b.style.setProperty('--z', 1 + Math.min(.35, n / goal * .35)); MG.hud(`${n} 下`); if (n % 4 === 0) Snd.tone(200 + n * 12, 0, .06, 'sawtooth', .05); };
    await MG.run(8, o); return n / goal * 100;
  },
  // 記順序
  async echo(f, o) {
    f.innerHTML = `<div class="ec">${range(4).map(k => `<button style="--k:${['#d6402b', '#25628f', '#e0a11d', '#3f7a63'][k]}" data-n="${k}">${av([0, 1, 3, 7][k])}</button>`).join('')}</div>`; const B = [...f.querySelectorAll('button')], N = [523, 659, 784, 988], seq = []; let best = 0; const lit = async (k, ms) => { B[k].classList.add('lit'); Snd.tone(N[k], 0, .22); await sleep(ms); B[k].classList.remove('lit'); }, from = o.big ? 2 : 3, to = o.big ? 5 : 7;
    while (seq.length < from - 1) seq.push(Math.random() * 4 | 0);
    for (let len = from; len <= to; len++) {
      seq.push(Math.random() * 4 | 0); MG.hud('看好順序'); await sleep(600); for (const k of seq) { if (D.id !== o.id) return 0; await lit(k, o.big ? 620 : 430); await sleep(130); }
      MG.hud(`換你，共 ${len} 個`); let p = 0, bad = false; f.onpointerdown = e => { const b = e.target.closest('button'); if (!b || bad || p >= len) return; const k = +b.dataset.n; lit(k, 160); if (k === seq[p]) p++; else bad = true; }; await MG.run(4 + len * (o.big ? 2 : 1.3), o, () => !bad && p < len); f.onpointerdown = null; if (D.id !== o.id) return 0;
      if (p < len) { MG.hud('記錯了！'); Snd.fx('bad'); await sleep(700); break; } best = len; Snd.fx('turn'); await sleep(450);
    } return best ? 40 + (best - from) / (to - from) * 60 : 15;
  },
  // 左右輪流拉
  async tug(f, o) {
    const st = o.big ? 5.3 : 3.4; let p = 40, last = -1, n = 0;
    f.innerHTML = `<div class="tug"><div class="rope"><span>${pav(S.R.seats[o.i], 'h')}</span><u></u><i>${o.ep.pull}</i>${o.ep.free ? '' : `<span class="r">${nav(o.foe)}</span>`}</div><div class="lr"><button data-k="0">左</button><button data-k="1">右</button></div></div>`;
    const B = [...f.querySelectorAll('button')], it = f.querySelector('i'), rope = f.querySelector('.rope'); B[0].classList.add('nx');
    B.forEach((b, k) => b.onpointerdown = e => { e.preventDefault(); if (k === last) return MG.hud('換另一邊！'); last = k; p += st; n++; B[k].classList.remove('nx'); B[1 - k].classList.add('nx'); MG.hud(p > 75 ? '快到了！' : p < 25 ? '快被拉走了！' : '左！右！左！右！'); Snd.tone(k ? 260 : 220, 0, .05, 'square', .05); rope.classList.toggle('lean', !!k); });
    await MG.run(12, o, (t, dt) => { if (t > .5) p -= (6 + p * .12) * dt; p = Math.max(0, p); it.style.left = 74 - Math.min(100, p) * .5 + '%'; return p < 100; }); return p;
  },
  // 看字分左右
  async sort(f, o) {
    const q = o.ep.sort, goal = o.big ? 9 : 14; let pool = [], cur, n = 0, bad = 0, run = 0, lock = 0;
    f.innerHTML = `<div class="so"><div class="cr"></div><div class="lr"><button data-k="0">${q.L}</button><button data-k="1">${q.R}</button></div></div>`; const c = f.querySelector('.cr'), next = () => { if (!pool.length) pool = shuffle([...q.c]); cur = pool.pop(); c.innerHTML = `<b>${cur[0]}</b>`; }; next();
    f.querySelectorAll('button').forEach((b, k) => b.onpointerdown = e => { e.preventDefault(); if (performance.now() < lock) return; if (k === cur[1]) { n++; run++; Snd.tone(620 + Math.min(run, 8) * 60, 0, .08); const g = c.firstChild; g.className = k ? 'gr' : 'gl';  MG.hud(run > 2 ? `連對 ${run} 張！` : `分對 ${n} 張`); lock = performance.now() + 130; setTimeout(next, 120); } else { bad++; run = 0; lock = performance.now() + 900; c.firstChild.className = 'no'; Snd.fx('bad'); MG.hud(`這是「${cur[1] ? q.R : q.L}」`); setTimeout(next, 850); } });
    await MG.run(o.big ? 22 : 17, o); return (n - bad) / goal * 100;
  },
  // 盯住杯子
  async cup(f, o) {
    const N = 4, W = 33.33; let ok = 0; f.innerHTML = `<div class="cups"><em>${o.ep.ball}</em>${range(3).map(k => `<button data-k="${k}"><svg viewBox="0 0 100 110" aria-hidden="true"><path d="M20 8H80L94 102H6Z" fill="${['#d6402b', '#d6402b', '#d6402b'][k]}" stroke="${LINE}" stroke-width="5" stroke-linejoin="round"/><path d="M12 78H88" stroke="#f0b32e" stroke-width="9"/><path d="M30 20L24 66" stroke="#fffaf0" stroke-width="7" stroke-linecap="round" opacity=".6"/></svg></button>`).join('')}</div>`;
    const B = [...f.querySelectorAll('button')], em = f.querySelector('em'), pos = [0, 1, 2], put = () => B.forEach((b, k) => b.style.left = pos[k] * W + '%'), show = k => { em.style.left = pos[k] * W + '%'; em.style.opacity = 1; B[k].classList.add('up'); }, hide = async k => { B[k].classList.remove('up'); await sleep(240); em.style.opacity = 0; }; put();
    for (let r = 0; r < N; r++) {
      const ball = Math.random() * 3 | 0, ms = o.big ? 640 - r * 50 : [430, 340, 270, 215][r], sw = (o.big ? 3 : 5) + r; MG.hud(`第 ${r + 1} 次，看好了`); show(ball); await sleep(900); if (D.id !== o.id) return 0; await hide(ball); let lp = -1;
      for (let i = 0; i < sw; i++) { let sk; do sk = Math.random() * 3 | 0; while (sk === lp); lp = sk; const [a, b] = range(3).filter(x => x !== sk), A = B[a], C = B[b], x = pos[a] * W, y = pos[b] * W, an = (el, s, e, d) => el.animate([{ left: s + '%', transform: 'none' }, { left: (s + e) / 2 + '%', transform: `translateY(${d}%) scale(${d > 0 ? 1.08 : .92})` }, { left: e + '%', transform: 'none' }], { duration: ms, easing: 'ease-in-out' }); A.style.zIndex = 3; C.style.zIndex = 1; an(A, x, y, 26); an(C, y, x, -26); [pos[a], pos[b]] = [pos[b], pos[a]]; put(); Snd.tone(300 + i * 25, 0, .05); await sleep(ms + 30); if (D.id !== o.id) return 0; }
      let pick = -1; MG.hud('在哪一個？'); f.onpointerdown = e => { const b = e.target.closest('button'); if (b && pick < 0) pick = +b.dataset.k; }; await MG.run(o.big ? 9 : 5, o, () => pick < 0); f.onpointerdown = null; if (D.id !== o.id) return 0; show(ball); if (pick === ball) { ok++; MG.hud('找到了！'); Snd.fx('turn'); } else { if (pick >= 0) B[pick].classList.add('up', 'no'); MG.hud(pick < 0 ? '太慢了…' : '被騙了！'); Snd.fx('bad'); } await sleep(850); if (D.id !== o.id) return 0; B.forEach(b => b.classList.remove('up', 'no')); await sleep(240); em.style.opacity = 0;
    } return [0, 30, 58, 82, 100][ok];
  },
  // 擦灰塵：手電筒照過來就要停手
  async wipe(f, o) {
    f.innerHTML = `<div class="wp"><div class="ppr">${o.ep.under.map((x, i) => `<${i ? 'p' : 'h4'}>${x}</${i ? 'p' : 'h4'}>`).join('')}</div><canvas></canvas><s></s></div>`; const c = f.querySelector('canvas'), box = f.firstChild, W = c.width = c.clientWidth, H = c.height = c.clientHeight, x = c.getContext('2d'), r = W * (o.big ? .125 : .085), GX = 16, GY = 20, done = new Set(); let last = null, st = 0, at = 1.6 + Math.random(), now = 0, hit = 0, cut = false;
    const dust = (n, a) => { x.globalCompositeOperation = 'source-over'; range(n).forEach(() => { x.fillStyle = ['#897767', '#6a5d51', '#8a7969', '#988574'][Math.random() * 4 | 0]; x.beginPath(); x.arc(Math.random() * W, Math.random() * H, a + Math.random() * 13, 0, 7); x.fill(); }); x.globalCompositeOperation = 'destination-out'; }; x.fillStyle = '#7d6e60'; x.fillRect(0, 0, W, H); dust(260, 2); x.lineCap = 'round'; x.lineWidth = r * 2;
    const pt = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * W, (e.clientY - b.top) / b.height * H]; }, pct = () => done.size / GX / GY / .93, rub = p => {
      if (cut) return; if (st === 2 && now > at - (o.big ? 1.1 : 1.35) + .3) { hit++; cut = true; last = null; box.classList.add('bz'); Snd.fx('bad'); MG.hud('被照到了！'); return; }
      const q = last || p; x.beginPath(); x.moveTo(...q); x.lineTo(p[0] + .01, p[1]); x.stroke(); const m = Math.ceil(Math.hypot(p[0] - q[0], p[1] - q[1]) / (r * .5)) || 1; for (let i = 0; i <= m; i++) { const X = q[0] + (p[0] - q[0]) * i / m, Y = q[1] + (p[1] - q[1]) * i / m; for (let gx = 0; gx < GX; gx++) for (let gy = 0; gy < GY; gy++) if (Math.hypot((gx + .5) / GX * W - X, (gy + .5) / GY * H - Y) < r) done.add(gx * GY + gy); } last = p; if (!st) MG.hud(`擦了 ${Math.min(100, Math.round(pct() * 100))}%`); };
    c.onpointerdown = e => { e.preventDefault(); last = null; rub(pt(e)); }; c.onpointermove = e => { if (last && (e.pointerType !== 'mouse' || e.buttons)) rub(pt(e)); }; c.onpointerup = c.onpointercancel = () => last = null; const lo = o.big ? 11 : 9, hi = o.big ? 28 : 20;
    const t = await MG.run(hi, o, t => { now = t; if (t > at) { st = (st + 1) % 3; at = t + [1.5 + Math.random() * 1.7, o.big ? 1 : .55, o.big ? 1.1 : 1.35][st]; box.className = 'wp ' + ['', 'wa', 'li'][st]; if (st === 1) { MG.hud('有腳步聲……'); Snd.tone(150, 0, .12); Snd.tone(150, .2, .12); } else if (st === 2) { MG.hud('手停下來！'); Snd.tone(880, 0, .15, 'square', .05); } else { cut = false; last = null; MG.hud('走了，快擦！'); } } return pct() < 1; }); if (D.id !== o.id) return 0; const ok = pct() >= 1; box.className = 'wp'; x.fillRect(0, 0, W, H); MG.hud(ok ? '看清楚了！' : '時間到'); await sleep(1100); return Math.max(0, (ok ? 100 - Math.max(0, t - lo) / (hi - lo) * 40 : pct() * 55) - hit * 12);
  },
  // 控制火候
  async heat(f, o) {
    const h = o.big ? .2 : .13, sec = 15; let v = .3, vel = 0, on = false, inn = 0, tot = 0, sp = o.big ? .6 : 1.1; f.innerHTML = `<div class="ht"><div class="ga"><u></u><i></i></div><div class="pot"><svg viewBox="0 0 200 210" aria-hidden="true"><g class="stm"><path d="M70 40q-14-16 0-32M100 34q-14-16 0-32M130 40q-14-16 0-32" fill="none" stroke="#fffaf0" stroke-width="7" stroke-linecap="round"/></g><path d="M30 62H170V112Q170 146 136 146H64Q30 146 30 112Z" fill="#5b676b" stroke="${LINE}" stroke-width="6"/><path d="M22 62H178" stroke="${LINE}" stroke-width="12" stroke-linecap="round"/><path d="M30 84H8M170 84H192" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/><g class="fl"><path d="M100 206C64 206 62 178 82 156C84 170 92 168 96 150C116 164 138 178 128 196Q122 206 100 206Z" fill="#d6402b" stroke="${LINE}" stroke-width="5"/><path d="M101 202C86 202 86 188 97 176C108 184 116 194 110 200Z" fill="#f0b32e"/></g></svg><b>按住加火</b></div></div>`;
    const u = f.querySelector('u'), m = f.querySelector('.ga i'), w = f.querySelector('.ht'); w.onpointerdown = e => { e.preventDefault(); on = true; try { w.setPointerCapture(e.pointerId); } catch { } }; w.onpointerup = w.onpointercancel = () => on = false; let ph = Math.random() * 6;
    await MG.run(sec, o, (t, dt) => { vel += (on ? 1.9 : -1.7) * dt; vel = Math.max(-.62, Math.min(.62, vel)); v += vel * dt; if (v < 0 || v > 1) { v = Math.max(0, Math.min(1, v)); vel = 0; } const c = .5 + .22 * Math.sin(ph + t * .8 * sp) + .1 * Math.sin(ph * 2 + t * 1.9 * sp), good = Math.abs(v - c) < h; if (t > 1.5) { tot += dt; if (good) inn += dt; } u.style.bottom = (c - h) * 100 + '%'; u.style.height = h * 200 + '%'; m.style.bottom = v * 100 + '%'; w.className = 'ht ' + (good ? 'ok' : v > c ? 'hot' : 'cold') + (on ? ' on' : ''); MG.hud(good ? '剛剛好！' : v > c ? '太大了，放開！' : '太小了，按住！'); }); return inn / Math.max(.1, tot) / .85 * 100;
  },
  // 翻牌配對
  async pair(f, o) {
    const n = o.big ? 4 : 6, c = o.big ? 2 : 3, w = shuffle([...o.ep.words]).slice(0, n), lo = o.big ? 14 : 10, hi = o.big ? 40 : 32; let got = 0, op = [], lock = true, miss = 0;
    f.innerHTML = `<div class="pr" style="--c:${c}">${shuffle([...w, ...w]).map(x => `<button data-w="${x}" class="up"><b>${x}</b><i>${o.ep.back || '駁回'}</i></button>`).join('')}</div>`; MG.hud('先記住位置'); await sleep(o.big ? 3200 : 2300); if (D.id !== o.id) return 0; f.querySelectorAll('button').forEach(b => b.className = ''); lock = false; MG.hud('找出一樣的');
    f.onpointerdown = e => { const b = e.target.closest('button'); if (!b || lock || b.className) return; b.className = 'up'; op.push(b); Snd.tone(500, 0, .05); if (op.length < 2) return; const [x, y] = op; op = []; if (x.dataset.w === y.dataset.w) { got++; x.className = y.className = 'up ok'; Snd.tone(760 + got * 50, 0, .12); MG.hud(`配對 ${got}／${n}`); } else { miss++; lock = true; setTimeout(() => { x.className = y.className = ''; lock = false; }, o.big ? 900 : 620); } };
    const t = await MG.run(hi, o, () => got < n); if (got === n) await sleep(400); const pen = Math.max(0, miss - (o.big ? 4 : 3)) * 4; return Math.max(0, (got < n ? got / n * 50 : 100 - Math.max(0, t - lo) / (hi - lo) * 50) - pen);
  },
  // 疊高高
  async stack(f, o) {
    const goal = o.big ? 6 : 9; let w = o.big ? .6 : .48, px = .5 - w / 2, n = 0, x = 0, dir = 1, go = true, perf = 0, q = 0; f.innerHTML = `<div class="sk"><b class="bs" style="left:${px * 100}%;width:${w * 100}%"></b><i>${o.ep.pile}</i></div>`; const a = f.firstChild, m = f.querySelector('i'), H = 100 / (goal + 2), place = (e, l, wd, k) => { e.style.left = l * 100 + '%'; e.style.width = wd * 100 + '%'; e.style.bottom = k * H + '%'; e.style.height = H + '%'; }; a.firstChild.style.height = H + '%';
    a.onpointerdown = e => { e.preventDefault(); if (!go) return; const d = x - px, ov = w - Math.abs(d); go = false; setTimeout(() => go = true, 170); const b = document.createElement('b'); if (ov < w * .3) { q = Math.max(0, q - .35); place(b, x, w, n + 1); b.textContent = '掉了！'; b.className = 'fall'; a.append(b); setTimeout(() => b.remove(), 600); Snd.fx('bad'); MG.hud('掉下去了！'); return; } let l = Math.max(x, px), nw = Math.max(ov, o.big ? .28 : .17); if (Math.abs(d) < (o.big ? .05 : .028)) { l = px; nw = w; perf++; q++; Snd.tone(900 + n * 40, 0, .14); MG.hud(perf > 1 ? `完美 ×${perf}！` : '完美！'); } else { perf = 0; q += Math.max(0, (ov / w - .3) / .7) ** 1.3; Snd.tone(320 + n * 30, 0, .08, 'square', .06); MG.hud(`疊了 ${n + 1} 層`); } n++; place(b, l, nw, n); if (nw === w && l === px) b.className = 'pf'; a.append(b); px = l; w = nw; dir = Math.random() < .5 ? 1 : -1; x = dir > 0 ? 0 : 1 - w; };
    await MG.run(o.big ? 24 : 18, o, (t, dt) => { x += dir * dt * (o.big ? .42 + n * .03 : .8 + n * .07); if (x > 1 - w) { x = 1 - w; dir = -1; } if (x < 0) { x = 0; dir = 1; } place(m, x, w, n + 1); return n < goal; }); if (n >= goal) await sleep(400); return q / goal * 108;
  },
  // 三條路閃障礙
  async dodge(f, o) {
    f.innerHTML = `<div class="road"><div class="ln3"></div><div class="mee">${pav(S.R.seats[o.i], 'h')}</div></div>`; const F = f.firstChild, me = f.querySelector('.mee'), it = []; let lane = 1, next = .4, rows = 0, hit = 0, cb = 0; const mv = e => { const r = F.getBoundingClientRect(); lane = Math.max(0, Math.min(2, (e.clientX - r.left) / r.width * 3 | 0)); me.style.left = lane * 33.33 + '%'; }; F.onpointerdown = e => { e.preventDefault(); mv(e); }; F.onpointermove = e => { if (e.pointerType !== 'mouse' || e.buttons) mv(e); }; me.style.left = '33.33%';
    await MG.run(16, o, (t, dt) => { if (t > next && t < 14.4) { const gap = o.big ? 1.7 : 1.12 - t * .03; next = t + gap; rows++; const two = !o.big && Math.random() < .3 + t * .03, L = shuffle(range(3)).slice(0, two ? 2 : 1); if (!L.includes(lane) && Math.random() < .7) L[0] = lane; const row = { y: -.12, L, e: L.map(l => { const e = document.createElement('i'); e.textContent = shuffle([...o.ep.obs])[0]; e.style.left = l * 33.33 + '%'; F.append(e); return e; }) }; it.push(row); }
      for (let k = it.length - 1; k >= 0; k--) { const q = it[k]; q.y += dt * (o.big ? .42 : .62 + t * .022); q.e.forEach(e => e.style.top = q.y * 100 + '%'); if (!q.d && q.y > .7 && q.y < .86 && q.L.includes(lane)) { q.d = 1; hit++; cb = 0; Snd.fx('bad'); me.classList.add('ow'); setTimeout(() => me.classList.remove('ow'), 350); MG.hud('撞到了！'); } if (!q.p && q.y > .86) { q.p = 1; if (!q.d) { cb++; Snd.tone(500 + cb * 30, 0, .05); MG.hud(cb > 2 ? `連閃 ${cb} 次！` : '閃過！'); } } if (q.y > 1.1) { q.e.forEach(e => e.remove()); it.splice(k, 1); } } });
    return (rows - hit * 1.35) / Math.max(1, rows) * 100;
  },
  // 顧烤爐
  async grill(f, o) {
    const N = o.big ? 4 : 6, win = o.big ? 3 : 1.8; let good = 0, early = 0, burnt = 0, cb = 0; f.innerHTML = `<div class="gq" style="--c:2">${range(N).map(() => `<button><svg viewBox="0 0 100 76" aria-hidden="true"><path class="mt" d="M10 44C6 20 30 8 52 12C72 4 96 18 92 40C92 62 66 70 48 66C28 72 12 62 10 44Z" stroke="${LINE}" stroke-width="5"/><path d="M28 28L38 52M46 24L56 52M64 24L72 46" stroke="${LINE}" stroke-width="5" stroke-linecap="round" opacity=".35"/></svg><b></b></button>`).join('')}</div>`; const B = [...f.querySelectorAll('button')], M = B.map((_, k) => ({ t: .1 + k * .35, st: '' })), set = (k, s, t = '') => { M[k].st = s; B[k].className = s; B[k].lastChild.textContent = t; };
    B.forEach((b, k) => b.onpointerdown = e => { e.preventDefault(); const m = M[k]; if (m.st === 'ok') { good++; cb++; Snd.tone(700 + Math.min(cb, 10) * 45, 0, .09); set(k, 'got', cb > 2 ? `×${cb}` : '香！'); m.t = m.now + .45; } else if (m.st === 'raw' || m.st === 'mid') { early++; cb = 0; Snd.fx('bad'); MG.pop(b, '還沒熟', 'x'); } MG.hud(`烤好 ${good} 片`); });
    await MG.run(o.big ? 22 : 18, o, p => { M.forEach((m, k) => { m.now = p; if ((m.st === '' || m.st === 'got' || m.st === 'burn') && p >= m.t) { if (p > (o.big ? 17.5 : 14.5)) return set(k, 'off'); const c = (o.big ? 2.6 : 1.7) + Math.random() * 2.2; m.a = p + c * .55; m.b = p + c; m.c = m.b + win; set(k, 'raw'); } else if (m.st === 'raw' && p > m.a) set(k, 'mid'); else if (m.st === 'mid' && p > m.b) set(k, 'ok', '翻！'); else if (m.st === 'ok' && p > m.c) { burnt++; cb = 0; Snd.tone(120, 0, .2, 'sawtooth', .05); set(k, 'burn', '焦了'); m.t = p + .9; } }); return !M.every(m => m.st === 'off'); });
    return (good - early * .4 - burnt * .5) / Math.max(1, good + burnt) * 100;
  },
  // 劇情問答
  async quiz(f, o) {
    const R = S.R, g = R.g, nm = R.seats.map(s => esc(s.name)), fam = [], pal = (q, w) => fam.push([q, nm[w], ...shuffle(range(nm.length).filter(i => i !== w)).slice(0, 2).map(i => nm[i])]);
    if (new Set(nm).size === nm.length && nm.length > 2) { g.res.forEach((r, i) => pal(`第 ${i + 1} 集，${g.t === 'ai' ? '誰的分數最高' : '誰拿到最多讚'}？`, r.win)); if (g.t === 'dr' && g.votes && g.res.length > 2) pal('最高票的神台詞，是誰說的？', g.votes.indexOf(Math.max(...g.votes))); const w = g.res.at(-1)?.win; if (w >= 0 && g.t === 'dr') { const me = PERSONA[R.seats[w].av].real; fam.push([`${nm[w]}的真實身分是什麼？`, me, ...shuffle(PERSONA.map(p => p.real).filter(x => x !== me)).slice(0, 2)]); } }
    const F = shuffle(fam).slice(0, 2), Q = shuffle([...F, ...shuffle([...o.ep.qs]).slice(0, 5 - F.length)]), sec = o.big ? 13 : 8; let tot = 0; for (const [r, q] of Q.entries()) {
      let pick = null; f.innerHTML = `<div class="qz"><p>${q[0]}</p>${shuffle(q.slice(1)).map(x => `<button data-x="${x}">${x}</button>`).join('')}</div>`; MG.hud(`第 ${r + 1} 題`); f.onpointerdown = e => { const b = e.target.closest('button'); if (b && !pick) pick = b; }; const d = await MG.run(sec, o, () => !pick); f.onpointerdown = null; if (D.id !== o.id) return 0;
      const ok = pick?.dataset.x === q[1]; f.querySelectorAll('button').forEach(b => { if (b.dataset.x === q[1]) b.className = 'ok'; else if (b === pick) b.className = 'no'; }); if (ok) tot += 1 - Math.max(0, d - (o.big ? 6 : 3.2)) / 14; MG.hud(ok ? '答對了！' : pick ? '不是喔…' : '時間到'); Snd.fx(ok ? 'turn' : 'bad'); await sleep(ok ? 750 : 1300); if (D.id !== o.id) return 0;
    } return tot / Q.length * 100;
  },
};
const DA = { drskip() { D.skip = true; D.tap?.(); }, drgo: v => drAct(+v), drnowait() { const k = drKey(), o = S.A[me().id], a = o?.k === k ? o : S.A[me().id] = { k }; a.skip = 1; S.net.put('a', me().id, a); drTick(); if ($('#drno')) $('#drno').disabled = true; setTimeout(() => { if (STG(S.R?.g) && !S.R.g.over && drKey() === k) { S.force = k; drTick(); } }, 2500); }, drs: v => lob(R => R.opt.dr = +v) };
