const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
   args:['--no-sandbox','--disable-dev-shm-usage','--mute-audio']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(()=>{
   window.audioTrace=[];
   for(const method of ['play','pause']){
    const base=HTMLMediaElement.prototype[method];
    HTMLMediaElement.prototype[method]=function(...args){
     window.audioTrace.push({method,src:this.src.split('/').at(-1),player:this,loop:this.loop});
     return base.apply(this,args);
    };
   }
  });
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.locator('#kayfabeBtn').click();
  const audible=file=>page.waitForFunction(file=>audioTrace.some(x=>x.src===file && x.method==='play' && !x.player.paused && x.player.duration>0),file,{timeout:8000});
  await audible('showdown-broadcast.ogg');
  assert.ok(await page.evaluate(()=>audioTrace.some(x=>x.src==='showdown-broadcast.ogg' && x.loop)));
  await page.evaluate(()=>toggleMusic());
  assert.ok(await page.evaluate(()=>audioTrace.filter(x=>x.src==='showdown-broadcast.ogg').every(x=>x.player.paused)));
  await page.evaluate(()=>toggleMusic());
  await audible('showdown-broadcast.ogg');
  await page.evaluate(()=>{
   kayfabeRun=newKayfabe('merc',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
   Object.assign(kayfabeRun,{wind:5,momentum:2});renderKayfabe();
  });
  await page.waitForFunction(()=>audioTrace.filter(x=>x.src==='showdown-broadcast.ogg').every(x=>x.player.paused));
  await page.locator('#ktvControls [data-move=signature]').click();
  await audible('signature-canvas.ogg');
  const cueFor=key=>page.evaluate(key=>{
   kayfabeRun=newKayfabe('merc',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
   Object.assign(kayfabeRun,{cover:true,position:'ropes',wind:4});renderKayfabe();
  },key).then(()=>page.locator('#ktvControls [data-move='+key+']').click());
  await cueFor('kickout');await audible('shoulder-escape.ogg');
  await cueFor('rope');await audible('rope-snap.ogg');
  await page.evaluate(()=>playCues(['comicChop']));await audible('comic-chop.ogg');
  await page.evaluate(()=>{
   showScreen('play');const drive=document.createElement('div');
   drive.className='drive-arcade';drive.dataset.live='true';
   $('choices').replaceChildren(drive);
  });
  await audible('road-night-run.ogg');
  await page.evaluate(()=>toggleMute());
  assert.ok(await page.evaluate(()=>audioTrace.filter(x=>x.src==='road-night-run.ogg').every(x=>x.player.paused)));
  assert.deepEqual(errors,[]);
  console.log('Both original music loops decode and respect mute; TV music clears before the match; new signature, kick-out, rope and chop cues play.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
