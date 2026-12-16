const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576]]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   for(const caller of ['bully','veteran']) {
    const ending=await p.evaluate(caller=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
       scene:story.findIndex(row=>row.stage===4),stageSeen:4,bod:80});
     const it=makeBout({opp:'Rocco Steel',caller,finish:'loss',venue:'bcw',
       ctx:{loc:'Redgum',place:'Ring',bg:'shed'}});
     Object.assign(it.b,{phase:1,sixBeat:true,format:'feature',wind:5,heat:3,trust:4,
       liberty:true,production:'local',regional:{head:2},position:'centre'});
     s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();
     if(!wrestleBeat(it.b,'eat-stiff',{random:()=>.99}))throw Error('Missing scripted shot');
     save();show();finishTyping();
     return {result:it.b.last.result,wear:it.b.wear,forced:it.b.last.forcedSpotWear,bump:it.b.takenBumps,
       impact:matchFinishInjuryImpact(it.b,it.b.last.result,matchBodyBill(it.b,{result:it.b.last.result}))};
    },caller);
    assert.equal(ending.result.method,'medical');
    assert.equal(ending.forced,caller==='bully'?3:undefined);
    assert.equal(await p.locator('#medicalX').isVisible(),true);
    await p.locator('#medicalX img').evaluate(img=>img.decode());
    assert.match(await p.locator('#medicalX').textContent(),/Referee X.*Match stopped/s);
    assert.equal(await p.locator('#choices button[data-move]').count(),0);
    assert.equal(await p.locator('#choices [data-medical-account]').count(),caller==='bully'?2:0);
    const buttons=caller==='bully' ? p.locator('#choices [data-medical-account]') : p.locator('#choices [data-primary=cont]');
    assert.ok(await buttons.count());
    for(const button of await buttons.all()){
      const bounds=await button.boundingBox();
      assert.ok(bounds && bounds.y+bounds.height<=height+1,'stoppage actions stay in view');
    }
    if(caller==='bully'){
      assert.ok(ending.impact.shoulder>=2 && ending.impact.neck>=1);
      assert.match(await p.locator('#choices .chips').textContent(),/Forced extra exchange: −3 Body included/);
      await p.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;show();finishTyping();});
      assert.equal(await p.evaluate(()=>s.q[s.qi].b.wear),ending.wear,'reloading does not add a second hit');
      assert.equal(await p.evaluate(()=>s.q[s.qi].b.takenBumps),ending.bump);
      assert.equal(await p.locator('#medicalX').isVisible(),true);
    }
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': referee X, extra injuries for the ignored stop, no playable move after either stop');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
