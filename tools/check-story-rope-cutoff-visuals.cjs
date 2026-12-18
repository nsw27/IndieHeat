const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width,height}}),errs=[];
   p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(9500);
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href).replace(/\?.*$/,''));
   const proof=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),step:0});
    showScreen('play');buildTimeline();
    window.ropeSample=(patch={},name='Cal Mercer')=>{
     const it=makeBout({opp:name,caller:'veteran',finish:'loss',venue:'bcw',ctx:{loc:'Club night',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:1,heat:2,wind:5,trust:2,format:'feature',production:'local',bushidoGear:true,position:'centre',...patch});
     it.entranced=true;return it;
    };
    const fixture=ropeSample(), blocked=ropeSample({ring:'tight',checked:false}).b;
    const good=structuredClone(fixture.b);
    if(!wrestleBeat(good,'ropes')||!wrestleBeat(blocked,'ropes',{delivery:{kind:'rope',quality:'late'}}))throw Error('Cannot resolve rope break');
    const actual=[good.last.motion,blocked.last.motion,good.wind,good.finish];
    s.q=[fixture];s.qi=0;show();finishTyping();
    return actual;
   });
   assert.deepEqual(proof,['rope-break','bump',6,'loss']);
   const select=async key=>{
    const sel='#choices button[data-move='+key+']';
    const isPaged=await p.evaluate(sel=>{const deck=$('choices').querySelector('.match-call-pages');if(deck)deck.reveal(document.querySelector(sel));return !!deck;},sel);
    await p.locator(isPaged?'#choices .move-slide-confirm':sel).click();
   };
   await select('ropes');
   const tap=p.locator('.rope-go');
   for(let i=0;i<4;i++)await tap.press('Space');
   await p.locator('.rope-beat[data-grab=true]').waitFor({state:'attached'});
   await p.locator('.rope-beat:not([data-grab])').waitFor({state:'attached'});
   for(let i=0;i<4;i++)await tap.press('Space');
   await p.waitForFunction(()=>{
    const panel=document.querySelector('.story-rope-panel');
    return panel?.querySelector('img')?.getAttribute('src')?.endsWith('rope-hand-bushido.webp') &&
      $('boutArt').dataset.storyRope==='call' && $('boutRefArt').getAttribute('href')?.endsWith('club-break-close.webp') &&
      !!document.querySelector('#choices [data-primary=cont]:disabled');
   },null,{polling:'raf'});
   if(process.env.SHOT_DIR&&width===1366)await p.screenshot({path:process.env.SHOT_DIR+'/rope-grab-story.png'});
   await p.locator('#choices [data-primary=cont]').click();
   assert.equal(await p.locator('.story-rope-panel').count(),0);

   for(const [opponent,key,pose] of [['Cal Mercer','cal','cal-strike-contact-drive'],['Tex Wilde','tex','tex-strike-contact-forearm']]){
    await p.evaluate(({opponent,key})=>{
     const it=ropeSample({phase:6,wind:4,trust:2},opponent);
     it.b.opponentStyle=key;s.q=[it];s.qi=0;show();finishTyping();
    },{opponent,key});
    await p.waitForFunction(key=>preparedNpcStrike(key),key);
    await select('cut-stick');
    const art=p.locator('#boutArt');
    assert.equal(await art.getAttribute('data-npc-kit'),key);
    assert.equal(await art.getAttribute('data-npc-pose'),'strike');
    assert.match(await p.locator('#npcActionArt').getAttribute('href'),new RegExp(pose+'.webp$'));
    assert.equal(await p.evaluate(()=>s.q[s.qi].b.finish),'loss');
   }
   assert.deepEqual(errs,[]);
   console.log(width+'×'+height+': live rope challenge, visible referee break, blocked reach, and two wrestler-specific cutoff strikes pass.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
