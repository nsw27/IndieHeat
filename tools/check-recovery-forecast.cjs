const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   await p.goto((process.env.GAME_URL||'file://'+require('node:path').resolve('index.html'))+'?fast');
   const read=await p.evaluate(()=>{
    const seed={bod:58,injuries:{back:7}};
    return [recoveryForecast(seed,'rest',[5,7]), recoveryForecast(seed,'physio',[3]),
      recoveryForecast({bod:50,injuries:{back:5}},'rest',[5,7]),
      recoveryForecast({bod:24,injuries:{back:7}},'physio',[3])];
   });
   assert.deepEqual(read,[[],['Body ready for lifts','Short-match limit clears'],
     ['May: Body ready for lifts','Short-match limit clears'],[]]);
   await p.evaluate(()=>{
    s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.stage===3);s.stageSeen=3;s.bod=58;s.mon=165;
    s.mode='month';s.monthN=2;s.injuries={back:7};
    s.mo={n:2,stage:3,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
    s.q=[{t:'gap',w:0}];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
   });
   const card=p.locator('[data-k=physio]'), more=p.getByRole('button',{name:'More actions',exact:true});
   for(let step=0;step<3&&!await card.isVisible();step++)await more.click();
   assert.match(await card.innerText(),/Body ready for lifts/);
   assert.ok(await card.evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight+2),'physio fits');
   await card.click();
   assert.match(await p.locator('#dialogue').textContent(),/Match fitness: Body ready for lifts/);
   assert.deepEqual(await p.evaluate(()=>[s.bod,s.injuries.back,s.mon,injuryRestrictions(s).shortMatch]),[61,3,120,false]);
   console.log(width+'×'+height+': Rest vs physio, actual costs, real readiness and small-screen fit passed');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
