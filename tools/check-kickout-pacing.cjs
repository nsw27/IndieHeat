const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height,mode,avatar,opponent,style] of [
   [1366,768,'story','bushido','Rocco Steel','power'],[1280,480,'circuit','original','Shane Danger','ropes'],
   [1366,768,'tv','cal','lucky','show'],[1280,480,'tv','cal','nate','technical']]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.evaluate(({mode,avatar,opponent})=>{
     if(mode==='tv'){
       openKayfabe();kayfabeRun=newKayfabe(avatar,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
       kayfabeRun.active.opponent=opponent;
       Object.assign(kayfabeRun,{other:2,momentum:2,wind:4,position:'centre',rivalResolve:1});
       renderKayfabe();return;
     }
     if(mode==='circuit')startCircuitRun('Andrew','Paper Tiger',avatar);
     else{s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});}
     showScreen('play');resetPlayUI();buildTimeline();
     const it=makeBout({opp:opponent,caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
     Object.assign(it.b,{phase:2,sixBeat:true,format:'feature',position:'centre',wind:4,trust:3,heat:3,groundDrop:'open',groundDropEnabled:true});
     it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
   },{mode,avatar,opponent});
   await page.evaluate(mode=>{
     const tv=mode==='tv', start=performance.now(), times={}, seen=(key,value)=>{if(value && !(key in times))times[key]=performance.now()-start;};
     window.pacing=times;
     const read=()=>{
       if(tv){
         const board=document.querySelector('.ktv-board[data-rival-kickout]');
         if(board?.dataset.kickoutBeat==='escape' && times.escape==null){
           times.escapeLabel=board.querySelector('.ktv-impact')?.textContent;
           times.escapeLocked=document.getElementById('ktvControls').hasAttribute('data-settling');
           times.style=board.dataset.rivalKickout;
         }
         seen('escape',board?.dataset.kickoutBeat==='escape');
         seen('read',board?.dataset.kickoutBeat==='recovery');
         seen('ready',board && !document.getElementById('ktvControls').hasAttribute('data-settling'));
       } else {
         const art=document.getElementById('boutArt'), pin=document.getElementById('pinCount');
         seen('one',!pin.hidden&&pin.dataset.beat==='1');
         seen('two',!pin.hidden&&pin.dataset.beat==='2');
         seen('escape',!document.getElementById('ringCoverRelease').hidden);
         seen('read',art.dataset.coverState==='recover');
         seen('ready',times.escape!=null&&document.querySelector('#choices [data-primary=cont]:enabled'));
       }
       if(times.ready!=null)observer.disconnect();
     };
     const observer=new MutationObserver(read);
     observer.observe(document.getElementById(tv?'kayfabe':'play'),{attributes:true,childList:true,subtree:true});
     if(tv){
       document.querySelector('#ktvControls [data-move=pin]').click();
     }else{
       const box=document.getElementById('choices');box.querySelector('.match-call-pages').reveal(box.querySelector('[data-move=ground-press-cover]'));
       box.querySelector('.move-slide-confirm').click();
     }
     read();
   },mode);
   if(mode==='tv'){
     assert.equal(await page.locator('.ktv-copy h2').textContent(),'The cover');

   }else{
     await page.locator('#pinCount[data-beat="1"]').waitFor({state:'attached'});
     assert.equal(await page.locator('#ringCue').textContent(),'THE COVER');
     const view=await page.locator('#boutArt[data-pin-close]').getAttribute('viewBox');
     await page.locator('#boutArt[data-kickout-style='+style+'][data-cover-state=recover]').waitFor({state:'attached'});
     assert.match(await page.locator('#ringCue').textContent(),/SHOULDER UP/);
     assert.equal(await page.locator('#boutArt').getAttribute('viewBox'),view,'Stay tight through the recovery; do not recut the ring between beats');
     assert.equal(await page.locator('#choices [data-primary=cont]:disabled').count(),1);
     const placement=await page.locator('#ringCoverRelease').evaluate(badge=>{
       const box=badge.getBoundingClientRect(),ring=badge.parentElement.getBoundingClientRect();
       return {right:(box.right-ring.left)/ring.width,bottom:box.bottom<=ring.bottom};
     });
     assert.ok(placement.right<.53 && placement.bottom,JSON.stringify(placement));
   }
   await page.waitForFunction(()=>window.pacing.ready!=null);
   const times=await page.evaluate(()=>window.pacing);
   assert.ok(times.escape>1300 && times.read-times.escape>=230 && times.ready-times.read>=550,JSON.stringify(times));
   if(mode!=='tv') assert.ok(times.two-times.one>=600,JSON.stringify(times));
   else {
     assert.equal(times.style,style);
     assert.match(times.escapeLabel,/SHOULDER UP/);
     assert.equal(times.escapeLocked,true);
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+' '+mode+' '+style+': '+JSON.stringify(times));
   await page.close();
 }
 const reduced=await browser.newPage({viewport:{width:1280,height:480},reducedMotion:'reduce'});
 await reduced.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
 await reduced.evaluate(()=>{
   openKayfabe();kayfabeRun=newKayfabe('cal',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
   Object.assign(kayfabeRun,{other:2,momentum:2,wind:4,position:'centre',rivalResolve:1});kayfabeRun.active.opponent='nate';
   renderKayfabe();document.querySelector('#ktvControls [data-move=pin]').click();
 });
 assert.equal(await reduced.locator('#ktvControls[data-settling]').count(),0);
 assert.equal(await reduced.locator('#ktvControls [data-move=hold]:enabled').count(),1);
 await reduced.close();
 console.log('Reduced motion keeps the result and immediately unlocks the next move.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
