/* ===== 金魚腦測驗：店長記憶只有七秒，要你教他 =====
   四種考法輪流出：看情境選成語、選意思、選用對的句子、選寫對的字。答錯的會在後面再出一次，直到答對 */
const AV = { ziya: 'dao', touhun: 'jinpi', jinpi: 'touhun ziya', kang: 'gua jiren', gua: 'kang jiren', qiao: 'tian jia', tian: 'qiao jia', jia: 'qiao tian mingbu', cang: 'shuo', shuo: 'cang', xuan: 'chuan chang', chuan: 'xuan', dao: 'ziya', mingbu: 'jia chuan', jiren: 'gua kang' };   // 意思容易混的，不放在同一題
const F = id => FILMS.find(f => f.id === id), one = a => a[Math.random() * a.length | 0];
function mkQ(f, ty) {
  const o = { f, ty };
  if (ty === 'sc') { const no = [f.id, ...(AV[f.id] || '').split(' ')]; o.q = one(f.sc); o.h = '這種情形，可以用哪個成語？'; o.a = f.t; o.op = [f.t, ...shuf(FILMS.filter(x => !no.includes(x.id))).slice(0, 3).map(x => x.t)]; o.two = 1; }
  else if (ty === 'me') { o.q = `「${f.t}」是什麼意思？`; o.h = '店長又忘了，教教他！'; o.a = f.mean.split(/(?<=。)/)[f.mean.startsWith('站在') || f.mean.startsWith('大') || f.mean.startsWith('替') || f.mean.startsWith('高高') || f.mean.startsWith('寬闊') || f.mean.startsWith('瓜') ? 1 : 0].replace(/。$/, ''); o.op = [o.a, ...f.bad]; }
  else if (ty === 'use') { o.q = `哪一句「${f.t}」用對了？`; o.h = '其他三句，都是店長亂造的。'; o.a = f.ok; o.op = [f.ok, ...f.no]; }
  else { o.q = '哪一個成語，字全部寫對了？'; o.h = `提示：${f.mean.split('。')[0]}`; o.a = f.t; o.op = [f.t, ...f.typo]; o.two = 1; }
  o.op = shuf(o.op); return o;
}
/* set 0～2 是一場六個，3 是全部十八個 */
function exam(set) {
  audio(); music(null); const L0 = shuf(FILMS.filter(f => set > 2 || f.set === set)), ty = shuf(set > 2 ? N1(18).map(i => ['sc', 'me', 'use', 'sc', 'use', 'ty'][i % 6]) : ['sc', 'sc', 'me', 'use', 'use', 'ty']); let qs = L0.map((f, i) => mkQ(f, ty[i]));
  if (set < 3) qs.push(...shuf(L0).slice(0, 2).map(f => mkQ(f, ty[L0.indexOf(f)] === 'sc' ? 'use' : 'sc')));
  const total = qs.length, miss = new Set(); let i = 0, right = 0;
  const next = () => { if (i >= qs.length) return result(set, total, right, [...miss]); const o = qs[i];
    show(`<div class="qh"><button data-go="lobby">離開</button><div class="qb"><i style="width:${i / qs.length * 100}%"></i></div><b class="ti" style="font-size:24px">${i + 1}／${qs.length}</b></div><div class="ask">${bowl(o.re ? 'sad' : one(['ok', 'blank']))}<p><small>${o.re ? '這題剛剛答錯，再試一次！' : o.h}</small>${o.q}</p></div><div class="op ${o.two ? 'two' : ''}">${o.op.map((t, j) => `<button data-o="${j}">${t}</button>`).join('')}</div><div id="fb"></div>`, 'q');
    $('page').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const ok = o.op[b.dataset.o] === o.a; $('page').querySelectorAll('[data-o]').forEach(x => { x.disabled = true; x.classList.add(o.op[x.dataset.o] === o.a ? 'y' : x === b ? 'n' : 'o'); });
      sfx(ok ? 'ding' : 'no'); if (ok) { if (!o.re) right++; } else { miss.add(o.f.id); qs.push({ ...mkQ(o.f, o.ty === 'ty' ? 'ty' : one(['sc', 'me', 'use'])), re: 1 }); }
      $('page').querySelector('.ask svg').outerHTML = bowl(ok ? 'happy' : 'wow'); $('fb').innerHTML = `<div class="fb">${mini(o.f)}<div><b>${ok ? one(['答對了！', '店長記住了！', '就是這樣！']) : `答案是「${o.ty === 'me' || o.ty === 'use' ? '綠色那個' : o.f.t}」`}</b>${ok ? `${o.f.t}：${o.f.mean}` : o.f.hook}</div></div><div class="row"><button class="go" id="nx">${i + 1 >= qs.length ? '看成績' : '下一題'}</button></div>`; i++; $('nx').onclick = next; $('nx').scrollIntoView({ block: 'end', behavior: 'smooth' }); }); };
  next();
}
const N1 = n => Array.from({ length: n }, (_, i) => i);
const mini = f => SVG(f.poster()), bowl = m => `<svg viewBox="-84 -100 184 214">${G(-4, 0, .82, fish({ m }), 'float')}${P('M-62 -58Q-88 -20 -78 30Q-70 86 -40 96H46Q76 86 84 30Q92 -20 66 -58', '#bfeaff', 'opacity=".2"') + L('M-62 -58Q-88 -20 -78 30Q-70 86 -40 96H46Q76 86 84 30Q92 -20 66 -58', '#fff', 6) + L('M-60 -10Q-64 20 -56 46', '#fff', 6, 'opacity=".8"') + R(-52, 92, 110, 14, 7, '#ffd35c')}</svg>`;
function result(set, n, right, miss) {
  const all = right === n, pass = right / n >= .7, k = set > 2 ? 'fin' : 'q' + set, was = SAVE.log[k] || 0; if (pass) mark(k, Math.max(was, all ? 2 : 1)); sfx(pass ? 'magic' : 'low');
  const nm = set > 2 ? '十八部總複習' : HALL[set][0] + '測驗';
  show(`<div class="res">${bowl(all ? 'happy' : pass ? 'ok' : 'sad')}<h2>${all ? '全部一次答對！' : pass ? '通過了！' : '差一點點！'}</h2><p style="font-size:20px">${nm}：${n} 題，一次就答對 ${right} 題</p>${coinLine(k, was)}</div>${miss.length ? `<div class="miss"><p>這幾個再看一次，就記住了：</p>${miss.map(id => `<button data-film="${id}">${mini(F(id))}<span><b>${F(id).t}</b>${F(id).hook}</span></button>`).join('')}</div>` : `<p style="text-align:center;font-size:20px">店長：「我全都記住了！……咦，你是誰？」</p>`}<div class="row"><button class="go" data-exam="${set}">再考一次</button><button class="go sub" data-go="lobby">回大廳</button></div>`, 'q');
}
