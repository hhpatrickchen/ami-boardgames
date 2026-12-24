// 真的一個鍵一個鍵打字（不能用 fill：fill 直接塞值，會漏掉「按鍵被擋掉」的問題）
const L=require('./lib'),assert=require('assert');(async()=>{const s=await L.serve(),B=await L.broker(),b=await L.browser();const bad=[];
const key=async(p,sel,t,want=t)=>{const e=p.locator(sel);await e.tap();await p.keyboard.press('ControlOrMeta+a');await p.keyboard.press('Backspace');await p.keyboard.type(t,{delay:8});const v=await e.inputValue(),us=await e.evaluate(x=>getComputedStyle(x).userSelect),ok=v===want&&us!=='none';if(!ok)bad.push(sel);console.log(ok?'可以打':'打不進去',sel,JSON.stringify(v))};
const mk=()=>L.page(b,{touch:true,isMobile:true,hasTouch:true,viewport:{width:390,height:664}}),quiet=p=>p.evaluate(()=>{Snd.voxOn=Snd.sfxOn=false});
// 房主：取名字、改家庭密碼、開房
const h=await mk();await h.goto('http://localhost:8099/');await quiet(h);await h.locator('[data-a=host]').tap();await key(h,'#pname','Papa1');await h.keyboard.press('Enter');await h.waitForSelector('#fkey');await key(h,'#fkey',L.FAM);await h.locator('#fok').tap();await h.waitForSelector('.code');const code=(await h.textContent('.code')).trim();
// 全新的手機，從首頁按「輸入房號加入」，全部用打的，最後按 Enter
const j=await mk();await j.goto('http://localhost:8099/');await quiet(j);await j.locator('[data-a=join]').tap();await key(j,'#pname','Nana 2');await j.locator('#pok').tap();await key(j,'#jcode','12ab34567','12ab34');await key(j,'#jcode',code);await key(j,'#jfam',L.FAM);await j.keyboard.press('Enter');
const inn=await j.waitForFunction(()=>S.R?.seats.length===2,null,{timeout:8000}).then(()=>1,()=>0);console.log('手動輸入後進房',!!inn);if(!inn)bad.push('join');
// 開過房號視窗之後，其他輸入框也要能打
const k=await mk();await k.goto('http://localhost:8099/');await k.evaluate(()=>{S.profs[0].name='小寶';saveProfs();vHome()});await quiet(k);await k.locator('[data-a=join]').tap();await k.locator('#dlg [data-a=close]').tap();await k.locator('[data-a=voices]').tap();await k.locator('[data-q]').first().tap();await key(k,'#q_c1','OK 123');await k.evaluate(()=>closeDlg());
// 狗血劇場自己寫台詞
await k.evaluate(()=>{S.game='dr';local('solo');startGame();const R=clone(S.R);R.g=DR.init(4,{dr:0});R.g.ep=SCRIPTS[0].eps.findIndex(e=>e.g==='line');R.g.ph='ep';R.g.at=Date.now();R.t0=Date.now()+1;S.A={};commit(R)});
for(let i=0;i<80&&!await k.$('#dtx');i++){await k.evaluate(()=>{D.skip=true;D.tap?.();document.querySelector('.dd button')?.click();document.querySelector('#dok')?.click()});await k.waitForTimeout(100)}await key(k,'#dtx','Go go 88');
console.log('errs',[h,j,k].flatMap(x=>x.errs));assert.deepEqual(bad,[],'打不進去的欄位');await b.close();process.exit()})().catch(e=>{console.log(e.message);process.exit(1)})
