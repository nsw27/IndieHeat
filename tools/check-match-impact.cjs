const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height,reduced] of [[1366,768,false],[1024,576,false],[390,844,false],[360,640,false],[1024,576,true],[390,844,true],[360,640,true]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduced?'reduce':'no-preference'});
   p.setDefaultTimeout(6000);
   const errs=[];p.on('pageerror',e=>errs.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
   const init=(move,bad=false,mask=false)=>p.evaluate(({move,bad,mask})=>{
    s=freshState();const scene=story.findIndex(x=>x.stage===4);
    Object.assign(s,{name:'Andrew',ringName:'Bushido',mercName:'Merc',babyfaceNamed:true,stageSeen:4,scene,mon:175,bod:75,ca:23});
    const it=makeBout({opp:'Rocco Steel',caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Redgum',place:'Ring',bg:'shed'}});
    Object.assign(it.b,{phase:move==='rush'?0:2,heat:4,wind:6,trust:3,position:'centre',format:'feature',ring:bad?'soft':'standard',mask,sixBeat:true});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    if(!window.originalMatchCues)window.originalMatchCues=playCues;
    window.matchCues=[];
    playCues=(names,delay=0)=>{window.matchCues.push({names,delay});window.originalMatchCues(names,delay);};
   },{move,bad,mask});
   async function hit(move,fx,expectMotion,opts={}){
    await init(move,!!opts.bad,!!opts.mask);
    await p.waitForFunction(()=>matchPoseReady.dropkick&&matchPoseReady.slam&&matchPoseReady["merc-dropkick"]);
    await p.locator('[data-move="'+move+'"]').click();
    if(move==='slam'||move==='flash')await p.getByRole('button',{name:'Continue without timing'}).click();
    await p.waitForFunction(()=>s.q[0].b.last);
    const result=await p.evaluate(()=>({
     move:s.q[0].b.last.move,motion:s.q[0].b.last.motion,outcome:s.q[0].b.last.result,
     kick:$("boutActionDropkick").getAttribute("href"),
     fx:$('ringFrame').dataset.impact,pose:$('boutArt').dataset.actionPose||null,
     photo:getComputedStyle($('boutActionFigure')).display,
     readable:$('ringCue').textContent,
     cues:window.matchCues.find(q=>q.names.some(n=>['dropkick','clothesline','slam','blockedLift'].includes(n))),
     clipped:document.documentElement.scrollHeight>innerHeight+1
    }));
    assert.equal(result.move,move);assert.equal(result.motion,expectMotion);assert.equal(result.outcome,null);
    assert.equal(result.fx,fx);assert.equal(result.pose,(fx==='dropkick'||!opts.mask&&fx==='slam')?fx:null);
    assert.equal(result.clipped,false);
    if(fx==='dropkick') assert.match(result.kick,opts.mask?/merc-dropkick\.webp$/:/action-dropkick\.webp$/);
    if(['slam','dropkick'].includes(fx) && !reduced){
     const sample=await p.evaluate(({fx})=>{
      const a=$('boutArt'), actor=$('boutBushido'), cut=$('boutActionFigure');
      const parts=[actor,cut]; const clips=parts.map(el=>el.getAnimations().find(anim=>/^(move-trade-stance|bushido-(body-slam|dropkick)-key)$/.test(anim.animationName)));
      if(clips.some(c=>!c))throw Error('Missing stance transition');
      const result=[]; const duration=clips[1].effect.getTiming().duration;
      for(let t=0;t<=duration;t+=5){
       clips.forEach(c=>{c.pause(); c.currentTime=t;});
       result.push(parts.map(el=>Number(getComputedStyle(el).opacity)));
      }
      const fan=$('boutArt').querySelector('.arena-front-row .arena-fan:nth-child(2n+1)');
      const reaction=parseFloat(getComputedStyle(fan).animationDelay);
      return {double:result.some(x=>x[0]>.01&&x[1]>.01),reaction};
     },{fx});
     assert.equal(sample.double,false,'only one player pose may be visible');
     assert.ok(sample.reaction>result.cues.delay,'front row must react after contact');
    }
    assert.match(result.readable,/Dropkick lands|Slam hits the canvas|Quick clothesline|The lift breaks down/);
    assert.deepEqual(result.cues?.names.slice(0,1),[fx==='blocked-lift'?'blockedLift':fx]);
    assert.equal(result.cues.delay,reduced?0:{dropkick:.2,slam:.4,clothesline:.13,'blocked-lift':.24}[fx]);
    const svg=p.locator('#boutActionFX');
    assert.match(await svg.getAttribute('transform'),/^translate\(\d+ \d+\)$/);
    if(reduced) {
     assert.equal(result.photo,'none');
     assert.equal(await svg.evaluate(el=>getComputedStyle(el).display),'none');
    }else{
     assert.equal(await svg.locator('.fx-'+fx).evaluate(el=>getComputedStyle(el).display),'inline');
     assert.equal(await p.locator('.ring-sfx').getAttribute('data-impact'),fx);
    }
    if(process.env.SHOTS && width===1024 && !opts.mask && fx!=='blocked-lift'){
     await p.evaluate((fx)=>{
      for(const anim of $('ringFrame').getAnimations({subtree:true})){
       anim.pause();
       const name=anim.animationName || '';
       const t=fx==='slam'?435:fx==='dropkick'?245:210;
       anim.currentTime=name==='sfx-pop'?t+95:t;
      }
     },fx);
     await p.screenshot({path:'/tmp/ih-impact-'+fx+'.png'});
    }
    await p.evaluate(()=>{const b=s.q[0].b;b.phase=3;b.last=null;b.position='centre';b.wind=5;wrestleBeat(b,'booked');});
    if(!opts.mask)assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),false);
   }
   await hit('rush','dropkick','strike');
   await hit('slam','slam','slam');
   await hit('flash','clothesline','strike');
   await hit('rush','dropkick','strike',{mask:true});
   if(width===1024){await hit('slam','blocked-lift','bump',{bad:true});}
   assert.deepEqual(errs,[]);
   console.log(width+'×'+height+': move-specific contact, art, audio and booked result'+(reduced?', reduced motion':''));
   await p.close();
  }
 } finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
