const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [w,h] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width:w,height:h}}), errors=[];
   p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href).replace(/\?.*$/,''));
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),step:0});
    showScreen('play');buildTimeline();
    window.pinVisualSeed=(name,key)=>{
     const it=makeBout({opp:name,caller:'veteran',venue:'bcw',finish:'loss',ctx:{loc:'Club night',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:4,heat:3,wind:5,trust:3,format:'feature',production:'local',bushidoGear:true,position:'centre',ropeRunEnabled:true,kickoutOpponent:key});
     it.entranced=true;s.q=[it];s.qi=0;show();finishTyping();
    };
   });
   const select=async key=>{
    const sel='#choices button[data-move='+key+']';
    const paged=await p.evaluate(sel=>{
     const deck=$('choices').querySelector('.match-call-pages');if(deck)deck.reveal(document.querySelector(sel));return !!deck;
    },sel);
    await p.locator(paged?'#choices .move-slide-confirm':sel).click();
   };
   for(const [name,key,kind,cel] of [['Shane Danger','shane','ropes','shane-rise.webp'],['Cal Mercer','cal','power','cal-rise.webp'],['Tex Wilde','tex','technical','tex-rise.webp'],['Lucky Lachlan','lucky','show','lucky.webp']]){
    await p.evaluate(([name,key])=>pinVisualSeed(name,key),[name,key]);
    await select('take-two');
    const hit=p.locator('.nearfall-hit');
    await hit.press('Space');
    await p.locator('.nearfall-beat[data-live=true][data-count="1"]').waitFor({state:'attached'});
    await hit.press('Space');
    const observed=await p.waitForFunction(({kind,cel})=>{
     const a=$('boutArt'), clip=$('coverVictimArt').getAttribute('href')||'';
     return a.dataset.kickoutStyle===kind && a.dataset.coverState==='recover' && clip.endsWith(cel) &&
       $('pinCount').hidden && document.querySelector('#choices [data-primary=cont]:disabled');
    },{kind,cel});
    assert.ok(observed);
    await p.locator('#choices [data-primary=cont]').click();
    assert.equal(await p.evaluate(()=>s.q[s.qi].b.finish),'loss');
    assert.equal(await p.locator('#boutArt[data-cover-scene]').count(),0);
   }
   await p.evaluate(()=>pinVisualSeed('Cal Mercer','cal'));
   await select('two-rope');
   await p.waitForFunction(()=>!$('ringCoverRelease').hidden && $('boutArt').dataset.coverRelease==='rope' &&
     $('coverRefArt').getAttribute('href')?.endsWith('club-break-close.webp') &&
     getComputedStyle($('coverBootRope')).display!=='none' && $('ringCoverRelease').textContent.includes('BOOT ON THE ROPE'));
   await p.locator('#choices [data-primary=cont]').click();
   assert.equal(await p.evaluate(()=>s.q[s.qi].b.finish),'loss');
   assert.deepEqual(errors,[]);
   console.log(w+'×'+h+': four typed kick-out recoveries, no repeated count, boot on the rope, and correct referee stop.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
