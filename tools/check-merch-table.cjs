const assert = require('node:assert/strict');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for (const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(4500);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const init=({legacy=false,photo=false,printed=true}={})=>p.evaluate(({legacy,photo,printed})=>{
    s=freshState();const scene=story.findIndex(sc=>sc.loc==='The Kitchen');
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene,step:story[scene].steps.findIndex(st=>st.bout==='redgumFans'),mon:150,ca:4});
    if(printed)s.f.merchPrinted=true;
    if(photo)s.f.photoTan=true;
    if(legacy)s.careerNumbers={followers:0,bestVideo:0,shirts:3};
    showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },{legacy,photo,printed});
   const game=p.locator('.merch-game'), active=game.locator('[data-order][aria-pressed="true"]');
   const snapshot=()=>p.evaluate(()=>[s.mon,s.ca,s.careerNumbers?.shirts||0,merchStock(),validState(s)]);
   const orderNames={Kids:'kids','Adult M':'medium','Adult L':'large'};
   async function serveCurrent(){
    const line=await active.locator('span').textContent();
    for(const entry of line.split(' + ')) {
     const [n,name]=entry.split(' × ');
     const shirt=game.locator('[data-size="'+orderNames[name]+'"]');
     for(let j=0;j<+n;j++)await shirt.click();
    }
    await game.locator('.merch-serve').click();
   }
   async function checkFit(){
    const hidden=await game.locator('button').evaluateAll(els=>els.filter(el=>{
     const r=el.getBoundingClientRect(), c=el.closest('#choices').getBoundingClientRect();
     return r.bottom>Math.min(c.bottom,innerHeight)+1 || r.top<c.top-1 || r.width<10;
    }).map(el=>el.innerText));
    assert.deepEqual(hidden,[],'Merch controls off-screen at '+width+'×'+height);
   }
   await init({photo:width===390});
   const base=[150,4,0,{kids:2,medium:2,large:2},true];
   assert.deepEqual(await snapshot(),base);
   await game.getByRole('button',{name:/Open the table/}).click();await checkFit();
   await active.focus();await p.keyboard.press('m');
   await p.keyboard.press('s');
   assert.match(await game.locator('[role="status"]').textContent(),/Wrong size/);
   assert.match(await game.locator('.merch-till').textContent(),/0 sold/);
   await game.getByRole('button',{name:'Clear tray'}).click();
   await serveCurrent();
   assert.match(await game.locator('.merch-till').textContent(),/1 sold/);
   if(process.env.SHOTS&&width===1024) await p.screenshot({path:'/tmp/ih-merch-orders.png'});
   if(width===1024){
    await p.evaluate(()=>{showScreen('title');s=parseSave(localStorage.getItem(SAVE_KEY)).s;renderQ();});
    assert.deepEqual(await snapshot(),base);
    await game.getByRole('button',{name:/Open the table/}).click();
    await serveCurrent();
   }
   await serveCurrent();await serveCurrent();
   await game.getByRole('button',{name:'Close table'}).click();
   await p.waitForFunction(()=>s.q[s.qi].done);
   assert.deepEqual(await snapshot(),[180,7,3,{kids:1,medium:1,large:1},true]);
   await p.evaluate(()=>renderQ());
   assert.deepEqual(await snapshot(),[180,7,3,{kids:1,medium:1,large:1},true]);
   if(width===1024){
    await init({legacy:true});
    assert.deepEqual(await snapshot(),[150,4,3,{kids:1,medium:1,large:1},true]);
    await game.getByRole('button',{name:/Start the rush/}).click();
    const before=await active.locator('.merch-patience').textContent();
    await p.keyboard.press('Escape');await p.waitForFunction(()=>$('careerNotebook').open);
    await p.waitForTimeout(850);
    assert.equal(await active.locator('.merch-patience').textContent(),before);
    await p.evaluate(()=>$('careerNotebook').close());
    await p.waitForFunction(()=>document.querySelectorAll('.merch-fan').length>1);
    assert.equal(await game.locator('.merch-fan').count(),2);
    await game.locator('[data-order="2"]').click();await serveCurrent();
    await game.locator('[data-order="1"]').click();await serveCurrent();
    await serveCurrent();
    await game.getByRole('button',{name:'Close table'}).click();
    assert.deepEqual(await snapshot(),[180,8,6,{kids:0,medium:0,large:0},true]);
    await init({printed:false});assert.equal(await game.count(),0);
    await init();
    await game.getByRole('button',{name:/Start the rush/}).click();
    await p.evaluate(()=>{window.realMerchClock=challengeNow;challengeNow=()=>window.realMerchClock()+25000;});
    await p.waitForFunction(()=>!document.querySelector('[data-order="1"]'));
    assert.match(await game.locator('.merch-till').textContent(),/0 sold/);
    await p.evaluate(()=>{challengeNow=window.realMerchClock;});
    await game.getByRole('button',{name:'Close table'}).click();
    assert.deepEqual(await snapshot(),base);
    const later=await p.evaluate(()=>{
     s=freshState(); Object.assign(s,{name:"Andrew",ringName:"Bushido",babyfaceNamed:true,stageSeen:5,scene:story.findIndex(sc=>sc.loc==="The Kitchen"),mon:150});
     s.f.merchPrinted=true; s.careerNumbers={followers:12,bestVideo:0,shirts:4};s.merchStock={kids:0,medium:1,large:1};
     s.monthN=3;s.mode='month';
     s.mo={n:3,wk:0,stage:5,offers:[],picked:[],played:0,cal:Array.from({length:4},()=>({gap:null,show:null}))};
     const x=makeBout({opp:'Shane Danger',caller:'veteran',finish:'win',venue:'av',w:0,ctx:{loc:'Framehouse',place:'Hall',bg:'show'}});
     Object.assign(x.b,{phase:3,heat:3,wind:5,trust:3,position:'centre'});
     wrestleBeat(x.b,'booked');
     s.q=finishBout(x,x.b.last.result);s.qi=s.q.findIndex(i=>i.t==='merch-table');renderQ();
     return [s.q[s.qi].first,validState(s)];
    });
    assert.deepEqual(later,[false,true]);
   }
   if(width===1366||width===360){
    await p.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene:story.findIndex(sc=>sc.stage===5),mon:150,ca:4});
     s.f.merchPrinted=true;s.merchStock={kids:2,medium:0,large:1};s.careerNumbers={followers:0,bestVideo:0,shirts:3};
     s.q=[merchVisit('bcw',4,null,true)];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();save();
    });
    await game.getByRole('button',{name:/Open the table/}).click();
    await serveCurrent();
    await game.getByText('Size sold out',{exact:true}).first().waitFor();
    assert.equal(await game.locator('.merch-serve').isDisabled(),true);
    await game.getByRole('button',{name:'Let this fan go'}).click();
    await serveCurrent();
    const partial=game.getByRole('button',{name:/Offer 1 × Kids · \$10/});
    await partial.waitFor();await checkFit();
    if(width===1366){
     await partial.click();assert.match(await game.locator('[role="status"]').textContent(),/take what fits/);
    }else await game.getByRole('button',{name:'Let this fan go'}).click();
    await game.getByRole('button',{name:'Close table'}).click();
    const sold=width===1366?3:2;
    assert.deepEqual(await snapshot(),[150+sold*10,4+sold,3+sold,{kids:3-sold,medium:0,large:0},true]);
    if(width===1366)assert.match(await p.evaluate(()=>s.q[0].txt),/1 fan took part/);
    await p.evaluate(()=>renderQ());
    assert.equal((await snapshot())[0],150+sold*10,'no repeat charge or payout');
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': true orders, wrong sizes don’t sell, stock and cash persist, no double payout');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
