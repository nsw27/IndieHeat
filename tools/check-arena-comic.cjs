const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const draw=(venue,more={})=>page.evaluate(({venue,more})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4,scene:story.findIndex(x=>x.stage===4)});
    s.f.sheetLesson=true;
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'win',venue,ctx:{loc:'Show night',place:'In the ring',bg:'hall'}});
    Object.assign(it.b,{heat:5,wind:4,trust:3},more);
    s.q=[it];s.qi=0;buildTimeline();updateBars();show();finishTyping();
   },{venue,more});
   for(const c of [
    {venue:'awf',key:'hall',file:'wal-crowd'},
    {venue:'bcw',key:'shed',file:'redgum-crowd'},
    {venue:'widebay',more:{carny:'party'},key:'party',file:'birthday-crowd'},
    {venue:'tntInter',key:'convention',file:'expo-crowd'}
   ]){
    await draw(c.venue,c.more);
    await page.waitForFunction(key=>document.getElementById('boutArt').dataset.illustrated===key,c.key);
    assert.match(await page.locator('#arenaBackdrop').getAttribute('href'),new RegExp(c.file+'\\.webp'));
    assert.equal(await page.locator('#arenaPainted').isVisible(),true);
    assert.equal(await page.locator('#boutCrowd').evaluate(e=>getComputedStyle(e).display),'none');
    assert.equal(await page.locator('.arena-ring .canvas-foreground').isVisible(),true);
    assert.ok(await page.locator('#arenaPainted').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('.arena-ring'))&Node.DOCUMENT_POSITION_FOLLOWING)));
    assert.equal(await page.locator('.arena-ring .arena-ropes').count(),1);
    await page.locator('#boutCamera').click();
    assert.equal(await page.locator('#arenaPainted').isVisible(),true);
    assert.ok(await page.evaluate(()=>document.scrollingElement.scrollHeight<=innerHeight+1));
    if(width===1024) assert.ok(await page.evaluate(()=>{
      const choices=$('choices'), bottom=choices.getBoundingClientRect().bottom;
      return [...choices.querySelectorAll('.choice-btn')].every(btn=>btn.getBoundingClientRect().bottom<=Math.min(bottom,innerHeight)+1);
    }), c.key+' hides a standard opening move at 1024×576');
    if(process.env.SHOTS && width === 1024){
      await page.evaluate(()=>document.fonts.ready);
      await page.screenshot({path:process.env.SHOTS+'-'+c.key+'.png'});
    }
    await page.locator('#boutCamera').click();
   }
   await draw('widebay');
   assert.equal(await page.locator('#arenaPainted').evaluate(e=>getComputedStyle(e).display),'none');
   assert.equal(await page.locator('.arena-front-row .arena-fan use').first().isVisible(),true);
   await draw('bcw',{drill:true,interruptions:'shed'});
   assert.equal(await page.locator('#arenaPainted').evaluate(e=>getComputedStyle(e).display),'none');
   assert.equal(await page.locator('#boutArt').getAttribute('data-plate'),'on');
   assert.equal(await page.locator('#ringPlate').isVisible(),true);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': four distinct arena plates, wide camera, fallback and practice art passed');
   await page.close();
  }
 } finally {await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
