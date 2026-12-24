/* ===== AI短劇：畫面 =====
   流程和收卷沿用 dramaui.js；這裡只管 AI短劇自己的三個數值、投票卡、算圖效果和結局 */
function aiMets(d) {
  const e = $('#mets'), g = S.R.g; if (!e || g.t !== 'ai') return; if (!e.innerHTML) e.innerHTML = STAT.map(([n, c]) => `<div style="--c:${c}"><b>${n}</b><span><i></i></span><em></em></div>`).join('');
  [...e.children].forEach((x, k) => { const v = g.st[k]; x.querySelector('i').style.width = v + '%'; x.querySelector('em').textContent = v; x.classList.toggle('top', v === Math.max(...g.st)); if (d) { x.classList.remove('jp'); void x.offsetWidth; if (d[k]) x.classList.add('jp'); } });
}
const aiOld = () => { const e = $('#mets'), g = S.R.g, r = g.res[g.ep]; if (!r) return aiMets(); const st = g.st; g.st = r.st; aiMets(); g.st = st; };
// 算圖成功／出包的特效
async function aiFlash(ok) { const id = D.id, s = $('#stg'); D.mode = 'story'; ov(`<div class="rnd ${ok ? 'y' : 'n'}"><b>${ok ? '算圖成功' : 'AI 出包了'}</b><span><i></i></span></div>`, 'full'); Snd.fx(ok ? 'win' : 'bad'); if (!ok) { s.classList.add('gli'); Snd.tone(90, .1, .4, 'sawtooth', .12); } await Promise.race([sleep(1500), new Promise(r => D.tap = r)]); D.tap = null; if (D.id !== id) return false; ov(''); setTimeout(() => s.classList.remove('gli'), 1200); return true; }
const goalNow = (g, i) => AIGOAL[g.goal[i]].f(g), goalP = (g, i) => { const q = AIGOAL[g.goal[i]]; return `<p class="sec">秘密目標：${q.s}　<b class="${goalNow(g, i) ? 'gd' : 'bd2'}">${g.ph === 'cast' ? `+${q.r}` : goalNow(g, i) ? '現在達成' : '現在還沒'}</b></p>`; };
const arrows = k => k === 0 ? [['財力', 2], ['人緣', -1]] : k === 1 ? [['人緣', 2], ['財力', -1]] : [['覺醒', 2]];
async function aiEnter() {
  const R = S.R, g = R.g, id = D.id, sc = AIS.eps[g.ep], old = !S.net.local && Date.now() - g.at > 3e4, go = () => D.id === id && drTurns();
  $('#ept').innerHTML = g.ph === 'cast' ? '' : g.ph === 'end' ? `大結局<b>${AIS.end[g.fin.k][g.fin.ok ? 0 : 1].t}</b>` : `第 ${g.ep + 1} 集<b>${sc.t}</b>`;
  if (g.ph === 'show') aiOld(); else aiMets();
  if (g.ph === 'cast') {
    drSet('gu'); D.mode = 'story'; ov(`<div class="poster ai"><div class="gs">${actor('G')}</div><small>${AIS.tag}</small><h1 class="${brush(AIS.title)}">${brk(AIS.title)}</h1><p>${AIS.log}</p><span>編劇　${R.seats.map(s => esc(s.name)).join('、')}</span></div>`, 'full'); Snd.fx('cut');
    await Promise.race([Promise.all([sleep(3800), drSay(AIS.title + '。' + AIS.log, 8)]), new Promise(r => D.tap = r)]); return go();
  }
  if (g.ph === 'vote') { drSet(sc.bg); if (!old && !await drStory(sc.a)) return; return go(); }
  if (g.ph === 'ep') {
    if (!$('#bg').innerHTML) drSet(sc.bg); const k = g.hist[g.ep];
    if (!old) {
      D.mode = 'story'; ov(`<div class="dc bal"><small>${g.tie ? `平手！聽這集導演 ${drN(g.lead[g.ep % R.seats.length])} 的` : '指令決定了'}</small>${sc.o.map((o, j) => `<div class="${j === k ? 'on' : ''}"><b>${o.x}</b><span>${g.bal.flatMap((b, i) => b.v === j ? [`<i class="${b.big ? 'x3' : ''}">${pav(R.seats[i])}</i>`] : []).join('') || '<small>沒有人選</small>'}</span></div>`).join('')}</div>`); Snd.fx('turn');
      await Promise.race([sleep(3000), new Promise(r => D.tap = r)]); D.tap = null; if (D.id !== id) return;
      const x = sc.o[k].x; if (!await drStory([x[0] === '「' ? ['G', x.slice(1, -1)] : ['S', '收到指令：' + x + '。'], ['S', '算圖中……成不成功，就看各位編劇了！']])) return;
    } return go();
  }
  if (g.ph === 'show') {
    const e = AID.epOf(g), r = g.res[g.ep]; if (!$('#bg').innerHTML) drSet(sc.bg); D.L = D.R = null; if (!old) { if (!await aiFlash(r.ok)) return; if (g.ep < 5 && !await drStory(r.ok ? e.w : e.l, r.ok ? '' : 's')) return; if (g.ep === 5 && !await drStory([['S', r.ok ? '最後一個畫面，算好了。' : '最後一個畫面……有點糊，但是，還看得見。']])) return; }
    if (D.id !== id) return; aiMets(g.st.map((v, k) => v - r.st[k])); return go();
  }
  if (g.ph === 'end') {
    const E = AIS.end[g.fin.k][g.fin.ok ? 0 : 1]; drSet(E.bg); if (!await drStory(E.a, '')) return; D.mode = 'fin'; Snd.fx('win');
    ov(`<div class="dc fin"><small>全劇終・六種結局之一</small><h2>${E.t}</h2><div class="gl">${range(R.seats.length).sort((a, b) => g.pt[b] - g.pt[a]).map(i => { const q = AIGOAL[g.goal[i]]; return `<div class="${g.done[i] ? 'y' : ''}">${pav(R.seats[i], g.done[i] ? 'h' : 's')}<span><b class="nm">${drN(i)}</b><small>${q.n}：${q.s}</small></span><em>${g.done[i] ? '+' + q.r : '沒達成'}</em></div>`; }).join('')}</div><button class="btn p" data-a="end">看誰是金牌編劇</button></div>`);
  }
}
function aiAct(i) {
  const R = S.R, g = R.g, id = D.id, sc = AIS.eps[g.ep]; D.mode = 'act'; const done = v => D.id === id && drSend(i, v);
  if (g.ph === 'cast') { const q = AIGOAL[g.goal[i]]; ov(`<div class="dc role"><small>${esc(R.seats[i].name)} 的秘密目標</small><h2>${q.n}</h2><p>${q.d}。</p><p class="hid"><b>達成 +${q.r} 分</b></p><p class="sec">別讓其他編劇知道。每個人的目標都不一樣，有些剛好相反。</p><button class="btn p" id="dok">記住了，開始寫！</button></div>`); return $('#dok').onclick = () => done({ ok: 1 }); }
  if (g.ph === 'vote') {
    let v = -1, big = false; const dir = g.lead[g.ep % R.seats.length];
    ov(`<div class="dc cmd"><h2>${sc.q}</h2><small>平手時，聽這集導演${dir === i ? '（就是你）' : ' ' + drN(dir) + ' '}的</small><div class="cm">${sc.o.map((o, k) => `<button data-v="${k}" aria-pressed="false" style="--c:${STAT[k][1]}"><b>${o.x}</b><span>${arrows(k).map(([n, d]) => `<i class="${d > 0 ? 'u' : 'd'}">${n} ${d > 1 ? '▲▲' : '▼'}</i>`).join('')}</span></button>`).join('')}</div>${g.used[i] ? '' : '<button class="skl one" id="dsk" aria-pressed="false"><b>我說了算（這票算 3 票，只有一次）</b></button>'}${goalP(g, i)}<button class="btn p" id="dok" disabled>先選一個指令</button></div>`);
    $('.cm').onclick = e => { const b = e.target.closest('button'); if (!b) return; v = +b.dataset.v; document.querySelectorAll('.cm button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#dok').disabled = false; $('#dok').textContent = '下指令！'; Snd.fx('tap'); };
    if ($('#dsk')) $('#dsk').onclick = e => { big = !big; e.currentTarget.setAttribute('aria-pressed', big); Snd.fx(big ? 'cut' : 'tap'); };
    return $('#dok').onclick = () => done({ v, u: big });
  }
  if (g.ph === 'ep') {
    const ep = AID.epOf(g); ov(`<div class="dc tk"><small>算圖任務</small><h2>${ep.m}</h2><p>${ep.g === 'cash' ? `左右拖曳去接「${ep.good}」，閃開「${ep.bad}」。` : HOW[ep.g]}</p><p class="mut">全家平均過標準就算圖成功，沒過 AI 會出包。</p>${goalP(g, i)}<button class="btn p" id="dok">開始算圖！</button></div>`);
    return $('#dok').onclick = async () => { const s = await drMini(ep, i, 9); if (s != null) done({ s }); };
  }
  if (g.ph === 'show') return aiResult([i]);
}
function aiResult(ids) {
  const R = S.R, g = R.g, r = g.res[g.ep], id = D.id; D.mode = 'act';
  ov(`<div class="dc rs"><h2 class="${r.ok ? 'gd' : 'bd2'}">${r.ok ? '算圖成功！' : `AI 第 ${g.bug} 次出包`}</h2><div class="fam"><i style="width:${r.avg}%"></i><u style="left:${r.goal}%"></u><em>平均 ${r.avg}，標準 ${r.goal}</em></div><div class="dl">${STAT.map(([n, c], k) => { const d = g.st[k] - r.st[k]; return `<span style="--c:${c}">${n}<b>${d > 0 ? '+' : ''}${d}</b></span>`; }).join('')}</div><div class="rl">${range(R.seats.length).sort((a, b) => g.pt[b] - g.pt[a]).map(k => `<div class="${k === r.win ? 'top' : ''}">${pav(R.seats[k], k === r.win ? 'h' : '')}<span><b class="nm">${drN(k)}</b></span><em>+${r.add[k]}</em></div>`).join('')}</div>${ids.length === 1 ? goalP(g, ids[0]) : ''}<button class="btn p" id="dok">${g.ep < 5 ? '看下一集' : '看結局'}</button></div>`);
  $('#dok').onclick = () => { if (D.id !== id) return; if (S.net.local) { ids.forEach(k => S.A[R.seats[k].id] = { k: drKey(), ok: 1 }); drTick(); } else drSend(ids[0], { ok: 1 }); };
}
