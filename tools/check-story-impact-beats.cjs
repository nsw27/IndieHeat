const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [w,h] of [[1366,768],[1280,480]]){
   const p=await browser.newPage({viewport:{width:w,height:h}}), errs=[];
   p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(11000);
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href).replace(/\?.*$/,''));
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),step:0});
    showScreen('play');buildTimeline();
    window.impactFixture=(name,key)=>{
     const it=makeBout({opp:name,caller:'veteran',venue:'bcw',finish:'loss',ctx:{loc:'Club night',place:'In the ring',bg:'hall'}});
     Object.assign(it.b,{phase:1,heat:2,wind:5,trust:3,format:'feature',production:'local',position:'centre',bushidoGear:true,opponentStyle:key});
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
   for(const [name,key,expected] of [['Cal Mercer','cal','0.65s'],['Nate Vale','nate','0.48s'],['Al “The Duke” Mercer','duke','0.76s']]){
    await p.evaluate(([name,key])=>impactFixture(name,key),[name,key]);
    await p.waitForFunction(key=>NPC_POSE_CACHE[key]?.slam?.aspect && warmRingPersona(BUSHIDO_AIRBORNE_BUMP).naturalWidth,key);
    await p.evaluate(()=>{
     window.impactLandingTrace=[];
     window.impactObserver?.disconnect();
     window.impactObserver=new MutationObserver(()=>{
      if($('boutArt').dataset.npcLanding==='slam')impactLandingTrace.push({
       cut:getComputedStyle($('npcLiftPlayer')).display==='none',
       held:!!document.querySelector('#choices [data-primary=cont]:disabled')
      });
     });
     impactObserver.observe($('boutArt'),{attributeFilter:['data-npc-landing']});
    });
    await select('npc-receive-slam');
    const intro=await p.evaluate(()=>{
     const art=$('boutArt'),lift=$('npcLiftPlayer');
     return [art.dataset.npcPose,art.hasAttribute('data-npc-airborne'),lift.firstElementChild.getAttribute('href'),
      getComputedStyle(lift).animationDuration,$('ringFrame').style.getPropertyValue('--move-contact')];
    });
    assert.deepEqual([intro[0],intro[1],intro[3],intro[4]],['slam',true,expected,expected]);
    assert.match(intro[2],/bushido-lifted-sell.webp$/);
    await p.waitForFunction(()=>impactLandingTrace.length>0);
    assert.deepEqual(await p.evaluate(()=>[impactLandingTrace[0],s.q[s.qi].b.finish]),[{cut:true,held:true},'loss']);
    await p.locator('#choices [data-primary=cont]').click();
   }
   await p.evaluate(()=>impactFixture('Cal Mercer','cal'));
   await p.waitForFunction(()=>preparedNpcStrike('cal'));
   await select('sell');
   await p.waitForFunction(()=>$('boutArt').getAttribute('data-npc-kit')==='cal');
   assert.match(await p.locator('#npcActionArt').getAttribute('href'),/cal-strike-contact-drive.webp$/);
   assert.equal(await p.locator('#boutArt').getAttribute('data-contact-ink'),'strike');
   assert.deepEqual(errs,[]);
   console.log(w+'×'+h+': live hip toss, scoop slam, heavyweight slam and shoulder block use synced cels and contact clocks.');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
