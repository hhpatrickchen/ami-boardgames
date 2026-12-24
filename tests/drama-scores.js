// 關卡分數：用不同手速的模擬玩家實際玩
const L=require('./lib');(async()=>{const s=await L.serve(),b=await L.browser();const p=await L.page(b);await p.goto('http://localhost:8099/');await p.evaluate(()=>{S.profs[0].name='小寶';S.profs[0].av=1;Snd.voxOn=Snd.sfxOn=false;S.game='dr';local('solo');startGame()});
const run=async(k,sc,ep,big,react,miss)=>p.evaluate(async([k,sc,ep,big,react,miss])=>{
 D.id++;const id=D.id;D.key=drKey();S.big=big;ov('<div class="mg"><div class="tb"><i></i></div><div class="hud"></div><div class="mf"></div></div>','full');const mf=$('.mf'),E=SCRIPTS[sc].eps[ep],ev=(el,x={})=>el&&el.onpointerdown?.({preventDefault(){},target:el,...x}),W=ms=>new Promise(r=>setTimeout(r,ms));let on=true;const rt=()=>react*(.8+Math.random()*.5),slip=()=>Math.random()<miss;
 const bot=async()=>{const seen=new Set();while(on){await W(16);
  if(k==='slap')mf.querySelectorAll('.holes button.up:not(.hit)').forEach(b=>{if(b.q)return;b.q=1;const pal=b.classList.contains('pal');setTimeout(()=>{b.q=0;if((pal&&slip()&&slip())||(!pal&&!slip()))if(b.classList.contains('up'))ev(b)},rt())});
  if(k==='cash'){const F=mf.firstChild,g=[...F.querySelectorAll('.it')].map(e=>({e,r:e.getBoundingClientRect(),g:e.classList.contains('g')})),R=F.getBoundingClientRect(),t=g.filter(x=>x.g&&x.r.top<R.top+R.height*.85).sort((a,b)=>b.r.top-a.r.top)[0];if(t&&!slip()){F.onpointermove({clientX:t.r.left+t.r.width/2});await W(react*.6)}}
  if(k==='find'){await W(rt()*2.6);const b=slip()?mf.querySelector('button'):mf.querySelector('[data-k="1"]');mf.onpointerdown?.({target:b})}
  if(k==='sign'){const B=mf.querySelector('button'),nu=mf.querySelector('.nu'),tg=mf.querySelector('.tg');if(B&&nu&&!nu.className.match(/ok|no/)){const v=parseInt(nu.textContent),g=parseInt(tg.textContent);if(Math.abs(v-g)/g<.09){await W(Math.random()*react*.35);ev(B);await W(950)}}}
  if(k==='flip'){const B=mf.querySelector('button'),w=mf.querySelector('b');if(w?.className==='go'&&w.textContent==='反轉！'){await W(rt());ev(B);await W(600)}}
  if(k==='safe'){await W(rt()*1.3);const n=[...mf.querySelectorAll('button:not(.ok)')].sort((a,b)=>a.dataset.n-b.dataset.n)[0];if(n)mf.onpointerdown({target:n})}
  if(k==='rage'){await W(react*.36);ev(mf.querySelector('button'))}
 }};bot();const hold=k==='echo'?(()=>{const L=[];const o=new MutationObserver(ms=>ms.forEach(m=>{if(m.target.classList?.contains('lit')&&!mf.onpointerdown)L.push(m.target)}));return {o,L}})():0;
 if(hold){hold.o.observe(mf,{subtree:true,attributes:true,attributeFilter:['class']});(async()=>{while(on){await W(30);if(mf.onpointerdown&&hold.L.length){const seq=hold.L.splice(0);const u=[];seq.forEach(x=>u.push(x));for(const x of u){await W(react*.6);if(!mf.onpointerdown)break;mf.onpointerdown({target:slip()&&slip()?mf.querySelector('button'):x})}}}})()}
 const v=await MG[k](mf,{ep:E,i:0,big,id,foe:0});on=false;hold?.o?.disconnect();return Math.round(Math.max(0,Math.min(100,v)))},[k,sc,ep,big,react,miss]);
const J=[['slap',0,0],['cash',1,3],['find',0,4],['sign',0,1],['flip',1,0],['safe',0,3],['rage',1,4],['echo',1,1]];for(const [k,sc,ep] of J){const r=[];for(const [big,re,mi] of [[false,300,.03],[false,480,.12],[true,850,.12]])r.push(await run(k,sc,ep,big,re,mi));console.log(k.padEnd(5),'手快',r[0],' 普通',r[1],' 長輩模式',r[2])}
console.log('errs',p.errs);await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
