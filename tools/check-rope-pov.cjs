const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const begin=merc=>p.evaluate(merc=>{
     s=freshState(); const scene=story.findIndex(x=>x.stage===4);
     Object.assign(s,{name:'Andrew',ringName:'Bushido',maskName:'Merc',babyfaceNamed:true,stageSeen:4,scene,mon:175,bod:75,mode:'story'});
     const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'Hall',place:'Ring',bg:'hall'}});
     Object.assign(it.b,{phase:merc?4:1,heat:3,wind:merc?2:5,trust:3,position:'centre',format:'feature',ring:'standard'});
     if(merc) Object.assign(it.b,{mask:true,heelLed:true,heelCharacter:true,sixBeat:true,heelCued:true,heelSupport:3});
     s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    },merc);
   for(const [merc, move, name] of [[false,'ropes','bushido'],[true,'heel-crawl-rope','merc']]){
    await begin(merc);
    await p.locator('[data-move="'+move+'"]').click();
    const hand=p.locator('.rope-hand'), lane=p.locator('.rope-lane'), button=p.locator('.rope-go');
    const skip=p.getByRole('button',{name:'Continue without timing'});
    assert.equal(await p.locator('.rope-beat').getAttribute('data-gimmick'),name);
    assert.match(await hand.getAttribute('src'),new RegExp('rope-hand-'+name+'\\.webp'));
    await hand.evaluate(i=>i.decode());
    await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));});
    for(const action of [button,skip])assert.ok(await action.evaluate(el=>{
      const b=el.getBoundingClientRect(), c=el.closest('#choices').getBoundingClientRect();
      return b.bottom<=innerHeight+1 && b.bottom<=c.bottom+1 && b.top>=c.top-1;
    }),name+' hidden at '+width+'×'+height);
    const left=await hand.evaluate(e=>e.offsetLeft);
    await lane.click();
    assert.ok(await hand.evaluate(e=>e.offsetLeft)>left,'Clickable panel advances hand');
    await button.focus();
    await p.keyboard.press('Enter');
    assert.match(await p.locator('.rope-clock span').textContent(),/^2 \/ /);
    if(process.env.SHOTS && width===1024) await p.screenshot({path:'/tmp/ih-rope-pov-'+name+'.png'});
    const grab=await p.evaluate(testPenalty=>{
      const r=document.querySelector('.rope-beat'), b=r.querySelector('.rope-go');
      const read=()=>+r.querySelector('.rope-clock span').textContent.match(/^([0-9]+)/)[1];
      const need=+r.querySelector('.rope-clock span').textContent.match(/\/ (\d+)/)[1];
      const mid=Math.ceil(need/2);
      for(let j=read();j<mid;j++)b.click();
      const active=r.dataset.grab==='true'&&r.querySelector('.rope-impact').textContent.includes('BOOT GRAB');
      if(testPenalty)b.click();
      return [active,mid,read()];
    },width===1366);
    assert.equal(grab[0],true);assert.equal(grab[2],grab[1]-(width===1366?1:0));
    await p.locator('.rope-impact').filter({hasText:'GO!'}).waitFor();
    const landed=await p.evaluate(()=>{
      const r=document.querySelector('.rope-beat'), b=r.querySelector('.rope-go');
      const m=r.querySelector('.rope-clock span').textContent.match(/^([0-9]+) \/ (\d+)/);
      for(let j=+m[1];j<+m[2];j++)b.click();
      return [r.dataset.result,r.querySelector('.rope-impact').textContent];
    });
    assert.deepEqual(landed,['hit','ROPE BREAK!']);
    await p.waitForFunction(()=>s.q[0].b.last);
    const result=await p.evaluate(()=>({wind:s.q[0].b.wind,move:s.q[0].b.last.move}));
    assert.equal(result.move,move);
    assert.equal(await p.locator('#boutArt').getAttribute('data-motion'),'rope-break');
    assert.ok(await p.locator('.ref-break-mark').isVisible(),'The referee signals a seen rope break');
    if(merc) {
     assert.equal(result.wind,4,'Clean crawl must give two breaths in total');
     await p.evaluate(()=>{const b=s.q[0].b;b.phase=nextBoutPhase(b);b.last=null;wrestleBeat(b,'heel-finish-booked');});
     assert.equal(await p.evaluate(()=>s.q[0].b.last.result.won),false,'Loser remains Merc');
    }
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': playable Bushido and Merc, panel and keyboard, art, respite and booked finish');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
