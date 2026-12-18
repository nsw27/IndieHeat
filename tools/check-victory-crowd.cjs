const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const story=async (hero,flags={})=>page.evaluate(({hero,flags})=>{
    if(hero==='circuit-heel')startCircuitRun('Andrew','Merc','merc');
    else {
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,known:{bcw:true}});
    }
    showScreen('play');resetPlayUI();buildTimeline();
    const it=makeBout({opp:flags.opponent||'Rocco Steel',caller:'veteran',finish:'win',venue:'bcw',ctx:{loc:'Match night',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase:3,wind:5,trust:4,heat:6,sixBeat:true,format:'feature',ring:'standard',position:'centre'},flags);
    it.entranced=true;s.mode='month';s.q=[it];s.qi=0;busy=false;show();finishTyping();
    if(!window.winCues){window.winCues=[];const original=playCues;playCues=(names,delay)=>{winCues.push(...names);return original(names,delay);};}
    window.winCues.length=0;
  },{hero,flags});
  const pick=key=>page.evaluate(key=>{
   const box=$('choices'),cards=box.querySelector('.match-call-pages');
   const card=box.querySelector('[data-move='+key+']');if(!card||card.disabled)throw Error('Missing '+key);
   if(cards){cards.reveal(card);box.querySelector('.move-slide-confirm').click();}else card.click();
  },key);
  await story('face');
  await pick('safe-singles');
  await page.locator('#pinCount[data-beat="2"]').waitFor({state:'visible'});
  assert.equal(await page.locator('#ringFrame[data-winner-crowd]').count(),0);
  assert.match(await page.locator('#dialogue').textContent(),/holds its breath/);
  assert.ok(!(await page.evaluate(()=>winCues)).some(x=>x==='ringRoar'||x==='boo'));
  await page.locator('#ringFrame[data-winner-crowd="face-win"]').waitFor();
  assert.equal(await page.locator('#ringFrame .comic-confetti').count(),1);
  assert.equal(await page.locator('#ringFrame .ring-litter').count(),0);
  assert.match(await page.locator('#crowdInsert figcaption').textContent(),/ROOF/);
  assert.ok((await page.evaluate(()=>winCues)).includes('ringRoar'));
  await story('circuit-heel');
  await pick('safe-singles');
  await page.locator('#ringFrame[data-winner-crowd="heel-win"]').waitFor();
  assert.equal(await page.locator('#ringFrame .comic-confetti').count(),0);
  assert.equal(await page.locator('#boutArt .ring-litter path').count(),5);
  assert.ok(await page.evaluate(()=>!!$('boutArt').querySelector('.ring-litter + .depth-front-ropes')));
  assert.ok((await page.evaluate(()=>winCues)).includes('boo'));
  assert.ok(!(await page.evaluate(()=>winCues)).includes('ringRoar'));
  const setupTV=(player,opponent,extra={})=>page.evaluate(([player,opponent,extra])=>{
    openKayfabe();kayfabeRun=newKayfabe(player,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    Object.assign(kayfabeRun,{position:'centre',momentum:3,signature:true,other:0,wind:4,rivalResolve:0},extra);
    kayfabeRun.active.opponent=opponent;renderKayfabe();winCues.length=0;
  },[player,opponent,extra]);
  const pin=()=>page.locator('#ktvControls [data-move=pin]').click();
  for(const [player,heel] of [['bushido',false],['merc',true]]){
    await setupTV(player,'tex');await pin();
    await page.locator('.ktv-copy h2').getByText('The cover',{exact:true}).waitFor();
    assert.equal(await page.locator('.ktv-win-reaction').count(),0);
    await page.locator('.ktv-win-reaction[data-reaction="'+(heel?'heel-win':'face-win')+'"]').waitFor();
    assert.equal(await page.locator('.ktv-board .ring-litter path').count(),heel?5:0);
    assert.equal(await page.locator('.ktv-board .comic-confetti').count(),heel?0:1);
    assert.ok((await page.evaluate(()=>winCues)).includes(heel?'boo':'ringRoar'));
    const continueBtn=await page.locator('#ktvControls button:enabled').first().boundingBox();
    assert.ok(continueBtn && continueBtn.y+continueBtn.height<=height+1);
  }
  await setupTV('bushido','shane',{other:2,momentum:2,signature:false,rivalResolve:1});await pin();
  await page.waitForFunction(()=>!$('ktvControls').hasAttribute('data-settling'));
  assert.equal(await page.evaluate(()=>kayfabeRun.position),'ropes');
  assert.match(await page.locator('#ktvControls [data-move=pin]').innerText(),/Reset off the ropes/i);
  assert.equal(await page.locator('#ktvControls [data-move=centre]:enabled').count(),1);
  for(const [opponent,style,place] of [['Shane Danger','shane','ropes'],['Rocco Steel','rocco','centre']]){
   await story('face',{opponent,opponentStyle:style,phase:2,groundDrop:'open',groundDropEnabled:true,heat:2});
   await pick('ground-press-cover');
   await page.locator('#pinCount[data-beat="2"]').waitFor();
   const read=await page.evaluate(()=>{const b=s.q[0].b;return [b.last.motion,b.last.result,b.position,b.finish,nextBoutPhase(b)];});
   assert.deepEqual(read,['near-opp',null,place,'win',3]);
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'×'+height+': victory cheer vs heel boos and mat litter; two-count tension, Shane’s rope retreat, and Rocco’s centre-ring kick-out.');
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
