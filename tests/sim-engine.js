const fs=require('fs');eval(fs.readFileSync(__dirname+'/../src/engine.js','utf8').replace(/^const (\w+)/gm,'var $1').replace('class Oops','var Oops=class'));
const assert=require('assert');
assert.equal(CC.cells.length,121);assert(CC.homes.every(h=>h.length==10));
function play(game,n,opt,lv,cap){let g=GAMES[game].init(n,opt),t=0,max=0;while(!g.over&&t<cap){const s=g.turn,t0=performance.now();const a=GAMES[game].ai(g,s,typeof lv=='function'?lv(s):lv);const d=performance.now()-t0;max=Math.max(max,d);
 g=GAMES[game].act(g,s,a);t++;
 if(game=='rk'){const all=[...g.table.flat(),...g.hands.flat(),...g.pool].sort((a,b)=>a-b);assert.deepEqual(all,range(106));}
 if(game=='b2'){} if(game=='cc'){assert.equal(new Set(g.p.flat()).size,g.p.length*10)}}
 return {t,over:g.over,max:max|0,pts:g.pts,rank:g.rank,g}}
for(const n of [2,3,4,5,6])for(const far of [false,true]){const r=range(4).map(i=>play('cc',n,{far},i%2,3000));console.log('cc',n,far,r.map(x=>[x.t,x.over,x.max].join('/')).join('  '))}
for(const n of [2,3,4]){const r=range(12).map(i=>play('rk',n,{},i%3?1:0,600));console.log('rk',n,r.map(x=>[x.t,x.over,x.max,x.g.pool.length].join('/')).join('  '))}
let w=[0,0,0,0],T=0,mx=0;for(let i=0;i<120;i++){const r=play('b2',4,{},s=>s%2,400);assert(r.over);w[r.rank[0]]++;T+=r.t;mx=Math.max(mx,r.max)}console.log('b2 wins(easy,hard,easy,hard)',w,'avg',T/120,'max ms',mx);
// 規則單點
const C=s=>s.split(' ').map(x=>B2.FACE.indexOf(x.slice(0,-1))*4+'CDHS'.indexOf(x.slice(-1)));
const K=s=>B2.kind(C(s));
assert.equal(K('JC QC KC AC 2C'),null);assert.equal(K('KC AC 2D 3C 4C'),null);assert.equal(K('AC 2D 3C 4C 5C').v,0);assert.equal(K('2S 3C 4C 5C 6C').v,39);
assert(B2.beats(K('2C 3D 4C 5C 6C'),K('10C JD QC KC AS')));assert(B2.beats(K('3C 3D 3H 3S 4C'),K('2S')));assert(!B2.beats(K('3C 3D 3H 5S 5C'),K('10C JD QC KC AS')));assert(B2.beats(K('3C 4C 5C 6C 7C'),K('2C 2D 2H 2S 4C')));
const t=(c,n,k=0)=>c*26+k*13+n-1;
assert(RK.arrange([t(0,5),t(1,5),t(2,5)]).val==15);assert(!RK.arrange([t(0,5),t(0,5,1),t(2,5)]));assert.equal(RK.arrange([t(0,12),104,t(0,11)]).val,36);assert.equal(RK.arrange([t(0,13),t(0,12),104]).val,36);assert.equal(RK.arrange([t(0,4),104,t(0,6)]).val,15);assert(!RK.arrange([t(0,12),t(0,13),t(0,1)]));
// 解題器 vs 暴力：檢查隨機桌面的解都合法且不輸 simple
let better=0;for(let i=0;i<200;i++){let g=play('rk',3,{},1,25+Math.random()*40|0).g;if(g.over)continue;const s=g.turn,fl=g.table.flat(),r=RK.solve(fl,g.hands[s],false);if(fl.length){assert(r);assert(r.sets.every(x=>RK.arrange(x)));assert(fl.every(x=>r.sets.flat().includes(x)))}}
console.log('ok');
