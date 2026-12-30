'use strict';
/* 昨日島郵差：開場 */
{
  const cs = ['#f4694b', '#159a8c', '#e8a317', '#4d8fd6', '#d9629b'];
  const L = (t, i, x, y, r) => `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y - 38})" stroke="${cs[i]}">${t}</text>`, wide = innerWidth > innerHeight;
  $('logo').innerHTML = wide ? `<svg viewBox="0 0 640 150" aria-hidden="true">${[...'昨日島郵差'].map((t, i) => L(t, i, 76 + i * 122, 112 + (i % 2) * 6, [-6, 4, -3, 5, -5][i])).join('')}</svg>` : `<svg viewBox="0 0 400 268" aria-hidden="true">${[...'昨日島'].map((t, i) => L(t, i, 78 + i * 122, 116 + (i % 2) * 6, [-7, 4, -4][i])).join('')}${[...'郵差'].map((t, i) => L(t, i + 3, 140 + i * 122, 238 + (i % 2) * 4, [5, -5][i])).join('')}</svg>`;
  const HC = ['#4a3428', '#2b2624', '#8a5a34', '#c9803f', '#7a5aa8'], CC = ['#f4694b', '#4d8fd6', '#ffcb3d', '#c98ad9', '#5fb86a'], HS = [['short', '短髮'], ['long', '長髮'], ['bun', '丸子頭'], ['crop', '平頭']];
  const dress = () => { const w = (el, done) => {
    const pic = () => portrait($('pp'), kid({ hat: '' }));
    const draw = () => { const nm = $('nm') ? $('nm').value : SAVE.name || siteName(); el.innerHTML = `<h2>你是誰？</h2><canvas id="pp" width="420" height="380" style="width:210px;height:190px;display:block;margin:0 auto"></canvas><input type="text" id="nm" maxlength="10" placeholder="寫下你的名字" aria-label="你的名字" value="${esc(nm)}"><div class="row">${HS.map(h => `<button data-h="${h[0]}" class="${SAVE.hair === h[0] ? 'on' : ''}">${h[1]}</button>`).join('')}</div><div class="row">${HC.map(c => `<button class="sw ${SAVE.hc === c ? 'on' : ''}" data-c="${c}" style="background:${c}" aria-label="髮色"></button>`).join('')}</div><div class="row">${CC.map(c => `<button class="sw ${SAVE.cloth === c ? 'on' : ''}" data-k="${c}" style="background:${c};border-radius:16px!important" aria-label="衣服顏色"></button>`).join('')}</div><button class="go" id="okk">戴上郵差帽</button>`;
      pic(); const on = (a, f) => el.querySelectorAll(`[data-${a}]`).forEach(b => b.onclick = () => { SAVE[f] = b.dataset[a]; AU.sfx('pop'); draw(); }); on('h', 'hair'); on('c', 'hc'); on('k', 'cloth');
      $('okk').onclick = () => { SAVE.name = $('nm').value.trim().slice(0, 10) || '小郵差'; save(); done(1); }; };
    draw(); if (UI.auto) setTimeout(() => $('okk').click(), 0);
  }; w.manual = true; return UI.card('', w); };
  const begin = async fresh => { AU.init(); AU.sfx('get'); $('title').style.opacity = 0; $('title').style.pointerEvents = 'none'; $('title').querySelectorAll('*').forEach(e => e.style.pointerEvents = 'none'); if (fresh || !SAVE.name) { if (fresh) { Object.assign(SAVE, { done: {}, think: {}, cards: {}, future: '', met: false }); } await dress(); } G.started = true; $('title').hidden = true; load(hub); };
  const menu = () => { const has = SAVE.name; $('start').innerHTML = `<button class="go" id="b1">${has ? '繼續送信' : '開始送信'}</button>${has ? '<button class="go sub" id="b2">換個郵差</button>' : ''}`; $('b1').onclick = () => begin(false); if (has) $('b2').onclick = () => begin(true); };
  window.addEventListener('contextmenu', e => e.target.tagName !== 'TEXTAREA' && e.preventDefault());
  resize(); G.S = null;
  /* 標題畫面直接用主島當背景 */
  const S = newScene(); G.S = S; look(null); hub(S); S.nohud = true; S.frozen = true; scene.add(S.root); C.wantZoom = C.zoom = 1.12; UI.quest(''); for (const l of LB) l.hide = true; G.P.put(1.1, .2, -.35); S.boss.put(-.8, .2, .3); S.boss.pose = 'wave'; S.boss.mark(); C.focus = { x: 0, z: -1.6 }; camTick(1, true);
  if (PID) $('sub').insertAdjacentHTML('afterend', '<p id="prz">完成一站 80 金幣，回信一次寫對 100<br>' + (stations() > 11 ? '十二站的獎賞全部拿到了！' : `十二站都完成再送 300（${stations()}／12）`) + '</p>');
  if (PID || /\.github\.io$/.test(location.hostname)) $('back').hidden = false;
  menu(); requestAnimationFrame(loop);
}
