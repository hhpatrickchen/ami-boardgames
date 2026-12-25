const L=require('./lib');(async()=>{const s=await L.serve(),b=await L.browser();
// --- Claude 內建資料庫的替身 ---
const store={},pages=[];const fire=path=>{for(const p of pages)p.evaluate(([path,d])=>window.__chg?.(path,d),[path,store[path]??null]).catch(()=>{})};
const mk=async()=>{const p=await L.page(b);await p.exposeFunction('__db',async(op,path,data)=>{if(op==='get')return store[path]??null;if(op==='set'){store[path]=data;fire(path)}if(op==='del'){delete store[path];fire(path)}if(op==='list')return Object.keys(store).filter(k=>k.startsWith(path+'/')&&k.split('/').length===path.split('/').length+1).map(k=>[k.split('/').pop(),store[k]])});
await p.addInitScript(()=>{const subs=[];window.__chg=(p,d)=>subs.forEach(f=>f(p,d));const fz=d=>({exists:d!=null,data:()=>d==null?undefined:Object.freeze(d),metadata:{fromCache:false}});
const doc=path=>({id:path.split('/').pop(),path,get:async()=>fz(await __db('get',path)),set:d=>__db('set',path,JSON.parse(JSON.stringify(d))),delete:()=>__db('del',path),collection:c=>col(path+'/'+c),onSnapshot(f){__db('get',path).then(d=>f(fz(d)));const g=(p,d)=>p===path&&f(fz(d));subs.push(g);return()=>subs.splice(subs.indexOf(g),1)}});
const col=path=>{const q={doc:i=>doc(path+'/'+i),where:()=>q,limit:()=>q,get:async()=>({docs:[]}),onSnapshot(f){const ch=(id,d)=>({docChanges:()=>[{type:'modified',doc:{id,data:()=>d}}]});__db('list',path).then(l=>l.forEach(([i,d])=>f(ch(i,d))));const g=(p,d)=>p.startsWith(path+'/')&&d&&f(ch(p.split('/').pop(),d));subs.push(g);return()=>subs.splice(subs.indexOf(g),1)}};return q};
window.claude={use:async n=>n==='db'?{doc,collection:col}:n==='user'?{can:async()=>true}:null}});pages.push(p);return p};
const h=await mk(),j=await mk();for(const [p,n,a] of [[h,'媽媽',3],[j,'爺爺',5]]){await p.goto('http://localhost:8099/');await p.evaluate(([n,a])=>{S.profs[0].name=n;S.profs[0].av=a;saveProfs();Snd.voxOn=false;vHome()},[n,a])}
await h.click('[data-a=host]');await h.waitForSelector('.code');const code=await h.textContent('.code');await j.click('[data-a=join]');await j.fill('#jcode',code);await j.click('#jok');await j.waitForTimeout(1000);
for(const p of [h,j])await p.evaluate(()=>{window.AU=setInterval(()=>{if(myTurn())play(GAMES[S.R.game].ai(S.R.g,S.R.g.turn,1))},120)});
await h.click('[data-a=game][data-v=b2]');await h.click('[data-a=start]');for(let t=0;t<400;t++){await h.waitForTimeout(150);if(await h.evaluate(()=>S.R.g?.over))break}await j.waitForTimeout(400);
console.log('Claude 版連線同步',await h.evaluate(()=>S.R.seats.map(s=>s.name)+S.R.seq+S.R.g.over),await j.evaluate(()=>S.R.seats.map(s=>s.name)+S.R.seq+S.R.g.over),Object.keys(store));
// --- 同機輪流 + 實際點按 ---
const p=await L.page(b);await p.goto('http://localhost:8099/');await p.click('[data-a=pick][data-v=rk]');await p.click('[data-a=hot]');await p.fill('#pname','阿明');await p.click('#pok');await p.waitForTimeout(200);await p.evaluate(()=>Snd.voxOn=false);await p.click('[data-a=start]');await p.waitForTimeout(200);
await p.screenshot({path:'h1.png'});await p.click('[data-a=reveal]');
await p.evaluate(()=>{const R=clone(S.R),g=R.g,s=g.turn;const all=[...g.hands.flat(),...g.pool];const take=[9,10,11,12,35,61,0,1,2,40,41,70,80,104];g.hands[s]=take;const rest=all.filter(x=>!take.includes(x));g.hands[1-s]=rest.splice(0,14);g.pool=rest;commit(R)});await p.waitForTimeout(100);
const tap=async id=>p.click(`.rack [data-id="${id}"]`);for(const i of [9,10,11])await tap(i);await p.screenshot({path:'h2.png'});await p.click('[data-a=put][data-v=new]');await p.waitForTimeout(250);
// 拖曳 13 接上去
const from=await (await p.$('.rack [data-id="12"]')).boundingBox(),to=await (await p.$('#board .set')).boundingBox();await p.mouse.move(from.x+15,from.y+20);await p.mouse.down();await p.mouse.move(from.x,from.y-60,{steps:4});await p.mouse.move(to.x+30,to.y+20,{steps:6});await p.mouse.up();await p.waitForTimeout(120);
console.log('點按＋拖曳後桌面',await p.evaluate(()=>JSON.stringify(draft().sets)),await p.textContent('.say'));await p.click('[data-a=done]');await p.waitForTimeout(1900);console.log('換人遮幕',await p.textContent('#dlg h2'));
await p.click('[data-a=reveal]');await p.click('[data-a=draw]');await p.waitForTimeout(700);await p.click('[data-a=reveal]');
await p.click('#board [data-id="12"]');await p.click('[data-a=put][data-v=new]');console.log('拆出單張→完成?');await p.click('[data-a=done]');console.log(' ',await p.textContent('#toast'),'紅框',await p.$$eval('.set.bad',x=>x.length));await p.screenshot({path:'h3.png'});await p.click('[data-a=undo]');
// 跳棋點擊
await p.evaluate(()=>{leave();S.game='cc'});await p.evaluate(()=>local('solo'));await p.click('[data-a=start]');await p.evaluate(()=>{const R=clone(S.R);R.g.turn=0;commit(R)});
const xy=c=>p.evaluate(c=>{const [x,y]=XY(c,S.ccView),q=new DOMPoint(x,y).matrixTransform($('#cc').getScreenCTM());return [q.x,q.y]},c);
const mv=await p.evaluate(()=>{const g=S.R.g;for(const c of g.p[0]){const m=CC.moves(g,0,c);if(m.size)return [c,[...m.keys()][0]]}});await p.mouse.click(...await xy(mv[0]));await p.mouse.click(...await xy(mv[1]));await p.waitForTimeout(400);console.log('跳棋點擊移動',await p.evaluate(m=>S.R.g.p[0].includes(m[1]),mv));
// 桌機、窄機
const w=await L.page(b,{viewport:{width:1280,height:800},deviceScaleFactor:1});await w.goto('http://localhost:8099/');await w.screenshot({path:'w1.png'});await w.evaluate(()=>{S.profs[0].name='a';Snd.voxOn=false;S.game='b2';local('solo');startGame()});await w.evaluate(()=>{let g;do{g=B2.init();for(let i=0;i<5&&!g.over;i++)g=B2.act(g,g.turn,B2.ai(g,g.turn,1))}while(g.turn!==0||!g.top);const R=clone(S.R);R.g=g;commit(R)});await w.waitForTimeout(400);await w.screenshot({path:'w2.png'});
const n=await L.page(b,{viewport:{width:340,height:600}});await n.goto('http://localhost:8099/');console.log('窄機橫向',await n.evaluate(()=>document.documentElement.scrollWidth));await n.evaluate(()=>{S.profs[0].name='a';Snd.voxOn=false;S.game='cc';local('solo');lob(R=>{while(R.seats.length<6)R.seats.push(bot(R))});startGame()});await n.waitForTimeout(300);await n.screenshot({path:'n1.png'});
console.log('errs',[h,j,p,w,n].flatMap(x=>x.errs));await b.close();process.exit()})().catch(e=>{console.log(e);process.exit(1)})
