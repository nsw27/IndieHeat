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
   await p.addInitScript(()=>{Math.random=()=>.83;});
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast&live-match');
   const setup=(body=90)=>p.evaluate(body=>{
    $('careerNotebook').close();s=freshState();
    Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,mon:300,bod:body,sk:5,stageSeen:4,
      scene:story.findIndex(sc=>sc.stage===4),mode:'month',monthN:2,lastSinglesOpponent:'Rocco Steel'});
    s.known.bcw=true;s.backstage.seen.slot=true;
    const date={id:'redgum',v:'bcw',w:0,name:'Redgum Wrestling'};
    const ctx={loc:date.name,place:'After your match',bg:'shed'};
    s.mo={n:2,offers:[date],notices:[],picked:[date.id],cal:[{show:date.id},{},{},{}],played:1};
    s.q=[{t:'backstage',arc:'cover',v:'bcw',w:0,ctx},{t:'gap',w:1,ctx}];s.qi=0;
    busy=false;showScreen('play');buildTimeline();show();finishTyping();save();
   },body);
   const cover=()=>p.getByRole('button',{name:/Tell the booker and cover the opener/});
   const pass=()=>p.getByRole('button',{name:/Pass on the message but leave the match alone/});
   await setup(22);
   assert.equal(await cover().isDisabled(),true);
   await pass().click();
   assert.deepEqual(await p.evaluate(()=>[s.q.some(i=>i.t==='bout'),s.backstage.pending.length,s.mon,s.bod]),[false,0,300,22]);
   await setup();
   assert.match(await cover().textContent(),/Three exchanges/);
   await cover().click();
   assert.deepEqual(await p.evaluate(()=>{
    const it=s.q[s.qi];return [it.t,it.b.coverOpener,it.b.phase,it.b.finish,s.mo.played,s.mon,validState(s),s.backstage.pending.length];
   }),['bout',true,0,'loss',1,300,true,1]);
   await p.reload({waitUntil:'domcontentloaded'});
   await p.locator('#contBtn').click();
   await p.locator('#choices[data-call-deck=live]').waitFor();
   async function move(key){
    const button=p.locator('#choices[data-call-deck=live] button[data-move='+key+']:visible');
    for(let i=0;i<4&&!(await button.count());i++){
     const more=p.locator('.live-calls-more:visible').last();
     if(!(await more.count()))throw Error('No '+key+' in '+await p.locator('#choices').innerText());
     await more.click();
    }
    const r=await button.boundingBox();
    assert.ok(r&&r.y>=0&&r.y+r.height<=height+1,JSON.stringify(r));
    await button.click();
   }
   await move('lock');await p.waitForFunction(()=>s.q[s.qi].b.phase===1);
   await move('turn-counter');await p.waitForFunction(()=>s.q[s.qi].b.phase===3);
   await move('safe-singles');await p.locator('#choices [data-primary=cont]').click();
   assert.deepEqual(await p.evaluate(()=>[s.q[s.qi].head,s.f.luckyStandInWitness,s.mon,s.mo.played,validState(s)]),['You covered the opener',true,300,1,true]);
   await p.locator('#choices [data-primary=cont]').click();
   const rematch=p.getByRole('button',{name:/Offer to work the opener against him/});
   assert.match(await p.locator('#dialogue').textContent(),/late replacement/);
   assert.match(await rematch.textContent(),/at least 2 Trust/);
   await rematch.click();
   assert.equal(await p.evaluate(()=>s.bookingReplies.bcw),'cover-rematch');
   assert.equal(await p.evaluate(()=>s.backstage.pending.length),0);
   await p.evaluate(()=>{s.q=null;s.qi=0;s.mode=null;openMonth();show();save();});
   const offer=p.locator('#offers .offer').filter({hasText:/Lucky Lachlan/});
   await offer.click();await p.locator('#lockBtn').click();
   await p.evaluate(()=>{
    const w=s.mo.offers.find(o=>o.reply==='cover-rematch').w;
    s.qi=s.q.findIndex(i=>i.t==='show'&&i.w===w);busy=false;show();finishTyping();
   });
   const next=await p.evaluate(()=>{
    const call=s.q.slice(s.qi).find(it=>it.t==='call');
    return [call.bout.opp,call.bout.b.trust,validState(s)];
   });
   assert.deepEqual(next,['Lucky Lachlan',2,true]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': unsafe cover blocked, three real exchanges, no second purse, saved opener, evidence for the dispute, and actual Lucky return at Trust 2.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
