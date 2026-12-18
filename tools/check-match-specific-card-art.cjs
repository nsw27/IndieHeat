const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const read=name=>fs.readFileSync(new URL('../'+name,'file://'+__filename),'utf8');
const bout=read('bout.js');
const hud=vm.runInNewContext(read('comic-hud.js')+';ComicHud');
// Match calls are authored as tuples or beat tables of key/label pairs.
// These five look similar in source but describe format/timing, not moves.
const notCalls=new Set(['feature','rumble','sprint','tag','timed']);
const keys=new Set([...bout.matchAll(/\[\s*['"]([a-z][a-z0-9-]*)['"],\s*['"](?=[A-ZÀ-Ü])/g),
  ...bout.matchAll(/(?:['"]([a-z][a-z0-9-]*)['"]|\b([a-z][a-z0-9-]*))\s*:\s*\{\s*label\s*:/g)]
  .map(m=>m[1]||m[2]).filter(k=>!notCalls.has(k)));
for(const match of bout.matchAll(/['"](ground-[a-z-]+)['"]:\s*['"](?=[A-Z])/g))keys.add(match[1]);
assert.ok(keys.size>200);
for(const key of keys)assert.ok(!hud.movePicture(key,{}).standIn,'Fallback art for '+key);
const specific=[...keys].map(k=>[k,hud.movePicture(k,{})]).filter(([,card])=>card.illustrated);
assert.equal(specific.length,16);
assert.equal(new Set(specific.map(([,card])=>card.src)).size,16);

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
   for(const [width,height,mode] of [[1366,768,'story'],[1280,480,'circuit']]){
     const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});const errors=[];
     page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6500);
     await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
     await page.evaluate(async items=>{
       for(const [k,card] of items){
         const tile=ComicHud.moveArt(k,{},false),img=tile.querySelector('img');
         await img.decode();
         if(tile.dataset.callArt!=='inked' || img.naturalWidth!==img.naturalHeight ||
           !tile.style.getPropertyValue('--call-plate').includes(card.src))throw Error(k+' has invalid art');
       }
     },specific);
     await page.evaluate(mode=>{
       if(mode==='circuit')startCircuitRun('Andrew','Card Test','cal');
       else {s=freshState();s.name='Card Test';s.ringName='Bushido';}
       showScreen('play');buildTimeline();
       const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
       Object.assign(it.b,{phase:2,shaneCue:'offered',ringPersona:'shane',liveRingTactics:true,
         wind:4,trust:3,heat:4,sixBeat:true,format:'feature',ring:'standard',position:'centre',production:'local',
         careerAccess:{condition:75,body:true,crowd:true,rep:true,restricted:false}});
       it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
     },mode);
     for(const [key,file] of [['shane-take-cue','clothesline-cue'],['shane-bank-cue','bank-the-hold']]){
       const path=await page.evaluate(async key=>{
         const box=$('choices'),button=box.querySelector('[data-move='+key+']');
         if(!button)throw Error('Missing '+key+' '+JSON.stringify(boutOptions(s.q[0].b)));
         const deck=box.querySelector('.match-call-pages');
         const card=deck?.detailsFor(button)||button;
         const img=card.querySelector('.comic-move-art img');
         await img.decode();return img.getAttribute('src');
       },key);
       assert.match(path,new RegExp('story-'+file+'\\.webp$'));
     }
     if(process.env.SHOT_DIR && mode==='story')await page.screenshot({path:process.env.SHOT_DIR+'/story-specific-move-cards.png'});
     assert.deepEqual(errors,[]);await page.close();
   }
   console.log(keys.size+' authored Story/Circuit calls mapped; all 16 new cards decode and Shane’s alternatives display different artwork in both modes.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
