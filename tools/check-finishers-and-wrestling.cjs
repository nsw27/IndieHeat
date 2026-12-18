const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height,avatar] of [[1366,768,'bushido'],[1280,480,'merc'],[1024,576,'original']]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   const choose=key=>p.evaluate(key=>{
    const box=$('choices'),move=box.querySelector('[data-move='+key+']'),deck=box.querySelector('.match-call-pages');
    if(!move||move.dataset.locked!=null)throw Error('Missing playable '+key);
    if(deck){deck.reveal(move);box.querySelector('.move-slide-confirm').click();}else move.click();
   },key);
   const result=await p.evaluate(avatar=>{
    if(avatar==='bushido'){s=freshState();s.name='Test';s.ringName='Bushido';}
    else startCircuitRun('Andrew','Test',avatar);
    showScreen('play');buildTimeline();
    const fixture=window.seedFinish=(patch={})=>{
      const it=makeBout({opp:'Tex Wilde',caller:'veteran',finish:patch.finish||'loss',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'hall'}});
      Object.assign(it.b,{phase:3,wind:4,heat:3,trust:3,sixBeat:true,format:'feature',bushidoGear:true,ring:'standard',position:'centre',
      careerAccess:{condition:82,body:true,crowd:true,rep:true,restricted:false},...patch});
      it.entranced=true;
      return it;
    };
    const key=avatar==='bushido'?'bushido-kick-two':avatar==='merc'?'merc-slam-two':'roster-signature';
    const win=avatar==='bushido'?'bushido-360':avatar==='merc'?'merc-chokeslam':'roster-signature';
    const choice=(b,k)=>boutOptions(b,{includeLocked:true}).find(row=>row[0]===k);
    const it=fixture(),locked=choice(fixture({wind:0,position:'ropes'}).b,key); 
    const offered=choice(it.b,key);
    const timing=matchTimingKind(it.b,key);
    const method=timing?{kind:timing,quality:'hit'}:null;
    if(!wrestleBeat(it.b,key,{delivery:method,random:()=>.99}))throw Error('No finisher');
    const motion=matchMoveBeat(it.b.last,it.b), valid=validBout(it,s), pending=it.b.signatureTwo;
    it.b.last=null;
    const coverMenu=boutOptions(it.b).map(row=>row[0]);
    if(!wrestleBeat(it.b,'signature-cover-two',{delivery:{kind:'nearfall',quality:'hit'}}))throw Error('No cover after landing');
    const afterCover=validBout(it,s);
    it.b.last=null;
    if(!wrestleBeat(it.b,'safe-singles'))throw Error('No booked finish after the close count');
    const won=fixture({finish:'win'});
    if(!wrestleBeat(won.b,win,{delivery:method}))throw Error('Failed finisher win');
    const failed=fixture({});
    if(timing)wrestleBeat(failed.b,key,{delivery:{kind:timing,quality:'miss'}});
    const moves=patch=>boutOptions(fixture(patch).b).map(row=>row[0]);
    const hope=moves({phase:5,heat:6});
    const mat=fixture({phase:6,wind:0,heat:6,trust:4});
    const pivot=wrestleBeat(mat.b,'cut-wrist-switch');
    const legible=matchMoveBeat(fixture().b.last,fixture().b);
    s.q=[fixture({wind:0})];s.qi=0;busy=false;s.mode='month';renderQ();finishTyping();
    return {offered,locked,motion,valid,pending,coverMenu,afterCover,finish:it.b.last.result,win:won.b.last.result,winImpact:ringImpact(won.b,won.b.last,false),
      failed:timing&&[failed.b.signatureTwo,failed.b.finish],hope,pivot,mat:[mat.b.wind,mat.b.heat,mat.b.last?.motion],
      opener:moves({phase:0}),cutoff:moves({phase:6,wind:0}),legible};
   },avatar);
   assert.match(result.offered[1],/Finisher:/);
   assert.match(result.locked[2].join(' '),/Stamina 0\/2.*centre/);
   assert.equal(result.pending,'cover');assert.equal(result.valid,true);assert.equal(result.afterCover,true);
   assert.ok(['heel360','chokeslam','slam'].includes(result.motion));
   assert.deepEqual(result.coverMenu,['signature-cover-two','safe-singles']);
   assert.equal(result.finish.won,false);assert.equal(result.win.won,true);
   assert.equal(result.winImpact,avatar==='bushido'?'heel360':avatar==='merc'?'chokeslam':'slam');
   if(result.failed)assert.deepEqual(result.failed,['spent','loss']);
   assert.ok(!result.hope.includes('cut-sell'));
   assert.equal(result.pivot,true);assert.deepEqual(result.mat,[1,6,'lock']);
   assert.ok(result.opener.includes('opening-arm-drag')&&result.cutoff.includes('quick-cradle'));
   assert.match(await p.locator('#matchPrompt').textContent(),/Finisher:.*Locked:.*Stamina 0\/2/);
   await p.evaluate(()=>{s.q=[window.seedFinish({phase:6,wind:0})];s.qi=0;busy=false;s.mode='month';renderQ();finishTyping();});
   await choose('quick-cradle');
   await p.locator('.nearfall-hit').waitFor();
   await p.evaluate(()=>new Promise((resolve,reject)=>{
    const beat=document.querySelector('.nearfall-beat'),btn=beat.querySelector('.nearfall-hit');
    const time=setTimeout(()=>{obs.disconnect();reject(Error('No near-fall cue'));},4000);
    const obs=new MutationObserver(()=>{
     if(beat.dataset.live!=='true')return;
     obs.disconnect();clearTimeout(time);btn.click();resolve();
    });
    obs.observe(beat,{attributes:true});btn.click();
   }));
   await p.waitForFunction(()=>s.q[s.qi].b.last?.move==='quick-cradle');
   assert.deepEqual(await p.evaluate(()=>{const b=s.q[s.qi].b;return [b.wind,b.wear,b.heat,b.finish,b.last.result];}),[0,0,5,'loss',null]);
   await p.evaluate(()=>{
    s.q=[window.seedFinish({wind:4,finish:'win'})];s.qi=0;busy=false;renderQ();finishTyping();
   });
   await choose(avatar==='bushido'?'bushido-360':avatar==='merc'?'merc-chokeslam':'roster-signature');
   if(avatar!=='merc'){
    await p.locator('.timing-hit').waitFor();
    await p.evaluate(()=>new Promise((resolve,reject)=>{
     const beat=document.querySelector('.timing-beat'),btn=beat.querySelector('.timing-hit');
     const deadline=setTimeout(()=>{obs.disconnect();reject(Error('No finisher cue'));},4000);
     const obs=new MutationObserver(()=>{
      if(!beat.hasAttribute('data-hit-window'))return;
      obs.disconnect();clearTimeout(deadline);btn.click();resolve();
     });
     obs.observe(beat,{attributes:true});btn.click();
    }));
   }
   await p.waitForFunction(()=>s.q[s.qi].b.last?.result?.won===true);
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.result.rep),4);
   assert.deepEqual(errors,[]);
   console.log(avatar+' '+width+'x'+height+': finisher ready/locked, win and false finish, valid save, grounded choices and timed cradle');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
