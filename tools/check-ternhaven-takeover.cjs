const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const url = process.env.GAME_URL || pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const routes=[
   {route:'walk',w:1366,h:768,f:{walked:true,builtLocals:true}},
   {route:'stay',w:1024,h:576,f:{madeDrop:true,localWarning:true}},
   {route:'war',w:1366,h:768,f:{promoteNext:true,showPath:true,warEnvelopesPaid:true,coastPitchPublic:true,builtLocals:true}},
   {route:'cancel',w:390,h:844,f:{promoteNext:true,showPath:true,cancelledShow:true,walked:true}}
  ];
  for(const r of routes){
   const p=await browser.newPage({viewport:{width:r.w,height:r.h},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url+'?fast');
   await p.evaluate(({route,f})=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:7,f});
    const promoter=route==='war'||route==='cancel';
    s.scene=story.findIndex(sc=>sc.loc===(promoter?'Pack-Down':'One More Saturday'));
    s.step=story[s.scene].steps.findIndex(st=>promoter?st.beats===warPackDownNews && !!st.if(s):st.careerEcho==='localDoors');
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
   },r);
   const words=()=>p.locator('#dialogue').textContent();
   const advance=async()=>{const next=p.getByRole('button',{name:'Continue',exact:true});await next.scrollIntoViewIfNeeded(); await next.click(); await p.evaluate(()=>finishTyping());};
   const art=async(key)=>{
    assert.equal(await p.locator('#vn').getAttribute('data-scene'),key);
    const img=p.locator('#momentPanel img');
    assert.equal(await img.isVisible(),true);
    await img.evaluate(i=>i.decode());
    assert.ok((await img.boundingBox()).width>100);
   };
   if(r.route==='war'||r.route==='cancel'){
    assert.match(await words(),r.route==='war'?/another Saturday/:/last flier/);
    await advance();
   }
   assert.match(await words(),r.f.walked?/after you walked out of Ternhaven/:/after your last Ternhaven date/);
   assert.match(await words(),/promoter’s got the singles belt at last/);
   await art('ternhavenSelfCrown');
   await advance();
   assert.match(await words(),/very next card, one of the visitors has the belt.*Nobody asks him/s);
   await art('ternhavenNewRunningOrder');
   await p.reload();await p.locator('#contBtn').click();await p.evaluate(()=>finishTyping());
   assert.match(await words(),/very next card/);
   await advance();
   if(r.f.builtLocals){
    assert.match(await words(),/given both spots to their mates.*We’ll work out our next date ourselves/s);
    assert.equal(await p.evaluate(()=>s.inbox.filter(m=>m.id==='ternhaven-mara-new-card').length),1);
   }else{
    assert.match(await words(),r.f.localWarning?/old message with Kip and Mara’s names/:/local trainees have disappeared/);
    assert.equal(await p.evaluate(()=>s.inbox.some(m=>m.id==='ternhaven-mara-new-card')),false);
   }
   if(r.route==='stay') {
    const flags=await p.evaluate(()=>[!!s.f.walked,s.f.careerEcho_localDoors]);
    assert.deepEqual(flags,[false,true]);
   }
   await advance();assert.doesNotMatch((await words())||'',/promoter’s got the singles belt at last/);
   assert.deepEqual(errors,[]);
   console.log(r.w+'×'+r.h+' '+r.route+': self-crown, title lost next card, locals frozen out, save/reload');
   await p.close();
  }
  const fallback=await browser.newPage();
  await fallback.goto(url+'?fast');
  assert.deepEqual(await fallback.evaluate(()=>[careerEcho('localDoors',freshState()).length,warPackDownNews(freshState()).length]),[0,1]);
  await fallback.close();
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
