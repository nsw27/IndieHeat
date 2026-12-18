const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
try{
 for(const [width,height,avatar,opponent,file,drive,down] of [
  [1366,768,'original','Rocco Steel','circuit-original/suplex-grip.webp','circuit-original/suplex-drive.webp','bcw-brace'],
  [1280,480,'original','Cal Mercer','circuit-original/suplex-grip.webp','circuit-original/suplex-drive.webp','cal-ready'],
  [1280,480,'damian','Cal Mercer','damian-grip.webp','venom-slam.webp','cal-ready'],
  [1366,768,'original','Gabe Ward','circuit-original/suplex-grip.webp','circuit-original/suplex-drive.webp','gabe']]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  await page.evaluate(({avatar,opponent})=>{
    startCircuitRun('Andrew','Paper Tiger',avatar);
    showScreen('play');resetPlayUI();buildTimeline();
    const it=makeBout({opp:opponent,caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase:2,wind:5,trust:4,heat:3,sixBeat:true,format:'feature',ring:'standard',position:'centre'});
    it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
   },{avatar,opponent});
   const choose=key=>page.evaluate(key=>{
    const box=$('choices'),button=box.querySelector('[data-move='+key+']'),deck=box.querySelector('.match-call-pages');
    if(!button||button.disabled)throw Error('Unavailable '+key);
    deck.reveal(button);box.querySelector('.move-slide-confirm').click();
   },key);
   await choose('suplex');
   await page.locator('#boutArt[data-snap-rig]').waitFor({state:'attached'});
   const sequence=await page.evaluate(()=>{
    const id=(id)=>$(id).getAttribute('href');
    const art=$('boutArt');
    const valid=[...art.querySelectorAll('#snapSuplexRig image')].every(el=>['x','y','width','height'].every(k=>Number.isFinite(+el.getAttribute(k))));
    return [id('snapPlayerGrip'),id('snapPlayerDrive'),id('snapRivalGrip'),valid,getComputedStyle($('snapSuplexRig')).display];
   });
   assert.ok(sequence[0].endsWith(file)&&sequence[1].endsWith(drive),sequence.join(' '));
   assert.match(sequence[2],opponent==='Rocco Steel'?/rocco-caught-wrist/:opponent==='Cal Mercer'?/cal-grip/:/gabe-ready/);
   assert.equal(sequence[3],true);assert.notEqual(sequence[4],'none');
   await page.waitForFunction(()=>['impact','ground'].includes($('boutArt').dataset.opponentDown));
   assert.ok((await page.locator('#opponentDownArt').getAttribute('href')).endsWith('/'+down+'.webp'));
   await page.waitForFunction(()=>$('boutArt').dataset.opponentDown==='rise');
   const rise=await page.locator('#opponentDownArt').getAttribute('href');
   assert.match(rise,opponent==='Rocco Steel'?/rocco-rise/:opponent==='Cal Mercer'?/cal-rise/:/gabe-.*(?:rise|get-up)/);
   await page.waitForFunction(()=>$('choices').querySelector('[data-primary=cont]:enabled'));
   assert.deepEqual(await page.evaluate(()=>[s.q[0].b.wind,s.q[0].b.wear,s.q[0].b.finish]),[3,1,'win']);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': '+avatar+' vs '+opponent+' used their own art through grip, throw, landing and recovery.');
 }
}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
