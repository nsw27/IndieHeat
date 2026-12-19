const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(8500);
   await p.addInitScript(()=>{Math.random=()=>.78;});
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast&live-match');
   const fixture=async()=>p.evaluate(()=>{
    startCircuitRun('Sam','Bushido','original');
    const date=Array.from({length:8},(_,i)=>circuitHeadline(i+1,s)).find(o=>o.format==='standard'&&SHOW_CARDS[o.v].production==='local');
    Object.assign(s,{monthN:date.headline,mode:'month',mon:400,bod:90,sk:10});
    const w=date.w, ctx={loc:date.name,place:'In the ring',bg:'hall'};
    s.mo={n:s.monthN,offers:[date],notices:[],picked:[date.id],cal:[{},{},{},{}],played:1};s.mo.cal[w].show=date.id;
    const it=makeBout({opp:'Dazza Blaze',caller:'showboat',finish:'loss',venue:date.v,w,ctx});
    Object.assign(it.b,{format:date.format,circuitHeadline:date.headline,production:'local',phase:2,matchThread:'crowd',payoffLoop:true,ringTrade:'shared',position:'centre',wind:4,trust:3,heat:4});
    it.entranced=true;
    s.q=[it,{t:'monthEnd',ctx}];s.qi=0;busy=false;showScreen('play');buildTimeline();show();finishTyping();save();
    return {date,booked:it.b.finish,saved:validState(s)};
   });
   const info=await fixture();assert.equal(info.saved,true,'Standard headline state must be reloadable before the finish');
   const check=await p.evaluate(()=>{
    const state=JSON.parse(JSON.stringify(s)),it=JSON.parse(JSON.stringify(s.q[0]));
    const run=(over,result)=>earnCircuitPick(JSON.parse(JSON.stringify(state)),{...it,b:{...it.b,heat:5,delivered:true,...over}},result);
    return [run({heat:4},{won:false}),run({delivered:false},{won:false}),run({},{won:true,changedFinish:true}),
     run({},{won:false,method:'medical'}),run({},{won:false})];
   });
   assert.deepEqual(check,[false,false,false,false,true]);
   async function move(key){
    const card=p.locator('#choices[data-call-deck=live] button[data-move='+key+']:visible');
    for(let i=0;i<4&&!(await card.count());i++)await p.locator('.live-calls-more:visible').last().click();
    await card.click();
   }
   await move('payoff-share-rail'); // cooperate and land a real comeback to reach Crowd 5
   await p.waitForFunction(()=>s.q[s.qi]?.b?.phase!==2);
   const interim=await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.phase,b.heat,b.delivered];});
   assert.deepEqual(interim.slice(1),[6,true]);
   if(interim[0]===4){
    await move('go-home');await p.waitForFunction(()=>s.q[s.qi].b.phase===3);
   }
   assert.equal(info.booked,'loss');
   await move('safe-singles');
   await p.locator('#choices [data-primary=cont]').click();
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].head,s.mon,validState(s)]),['Loss by pinfall',400+info.date.pay,true]);
   await p.reload({waitUntil:'domcontentloaded'});
   try{await p.locator('#circuitBtn').click();await p.locator('#resumeCircuit').click();}
   catch(e){throw Error(e.message+' '+JSON.stringify({where:p.url(),errors,snapshot:(await p.locator('body').innerText().catch(()=>'' )).slice(0,330)}));}
   assert.equal(await p.evaluate(()=>s.mon),400+info.date.pay,'Reload never pays a second purse');
   await p.locator('#choices [data-primary=cont]').click();
   const choices=p.locator('[data-headline-pick]');
   assert.equal(await choices.count(),3);
   for(const button of await choices.all()){
    const r=await button.boundingBox();assert.ok(r&&r.y>=0&&r.y+r.height<=height+1,JSON.stringify(r));
   }
   await p.reload({waitUntil:'domcontentloaded'});
   try{await p.locator('#circuitBtn').click();await p.locator('#resumeCircuit').click();}
   catch(e){throw Error(e.message+' '+JSON.stringify({where:p.url(),errors,snapshot:(await p.locator('body').innerText().catch(()=>'' )).slice(0,330)}));}
   await choices.first().waitFor();
   const selected=choices.nth(width===1366?0:1);
   const opponent=await selected.getAttribute('data-headline-pick');
   assert.ok(opponent);
   await selected.click();
   assert.deepEqual(await p.evaluate(()=>[s.circuit.nextOpponentPick.pick,validState(s)]),[opponent,true]);
   // Open the actual next board with the earned pick and take the headline.
   await p.evaluate(()=>{
    s.q=null;s.qi=0;s.mode=null;openMonth();show();save();
   });
   assert.match(await p.locator('.circuit-mic-notice').first().textContent(),new RegExp(opponent));
   await p.locator('#offers .offer').first().click();
   await p.locator('#lockBtn').click();
   await p.evaluate(()=>{
    const w=s.mo.offers[0].w;
    s.qi=s.q.findIndex(x=>x.t==='show'&&x.w===w);busy=false;show();finishTyping();
   });
   const result=await p.evaluate(()=>{
    const call=s.q.slice(s.qi).find(x=>x.t==='call');
    return {opp:call.bout.opp,headline:call.bout.b.circuitHeadline,valid:validState(s),...(validState(s)?{}:{detail:{bout:validBout(call.bout,s),offer:s.mo.offers[0],call,queue:s.q.map(q=>[q.t,q.w]),qi:s.qi,pick:s.circuit.nextOpponentPick}})};
   });
   assert.deepEqual(result,{opp:opponent,headline:info.date.headline+1,valid:true});
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': real comeback, agreed loss, one purse across reload, chosen '+opponent+' booked for the following card.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
