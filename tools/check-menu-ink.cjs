const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480],[390,740]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:width===390?'reduce':'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const fit=async selector=>assert.equal(await page.locator(selector).evaluateAll(els=>els.every(el=>{
    if(el.hidden)return true;
    const r=el.getBoundingClientRect();
    return r.width>0&&r.height>=29&&r.left>=0&&r.top>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1;
   })),true,selector+' must fit');
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Sam',ringName:'Bushido',babyfaceNamed:true,bod:82,stageSeen:4,scene:story.findIndex(sc=>sc.stage===4),step:0});
    const it=makeBout({opp:'Cal Mercer',caller:'veteran',venue:'bcw',finish:'loss',ctx:{loc:'Club show',place:'In the ring',bg:'hall'}});
    Object.assign(it.b,{phase:0,format:'feature',wind:5,heat:2,trust:2,bushidoGear:true,production:'local'});it.entranced=true;
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();show();finishTyping();
   });
   if(width>=980){
    const bar=page.locator('.match-call-position'),next=page.locator('.move-slide-next'),choose=page.locator('.move-slide-confirm');
    const initial=await bar.evaluate(el=>el.style.getPropertyValue('--call-progress'));
    await next.click();
    assert.notEqual(await bar.evaluate(el=>el.style.getPropertyValue('--call-progress')),initial);
    assert.notEqual(await choose.evaluate(el=>getComputedStyle(el).backgroundColor),await next.evaluate(el=>getComputedStyle(el).backgroundColor));
    await fit('#choices button.move-slide-confirm,#choices button.move-slide-arrow:not([hidden])');
   }
   const career=page.locator('#careerNotebook');
   await page.keyboard.press('Escape');
   assert.ok(await career.evaluate(el=>el.open));
   assert.match(await career.locator('#pauseIssue').innerText(),/Story · Match on hold/i);
   assert.match(await career.locator('#pauseLead').innerText(),/Saved on this device/);
   assert.equal(await page.evaluate(()=>document.activeElement.id),'notebookClose');
   const colors=await career.locator('.notebook-exits button:not([hidden])').evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).backgroundColor));
   assert.equal(new Set(colors).size,3);
   await fit('#careerNotebook .notebook-exits button:not([hidden])');
   if(process.env.SHOT_DIR && width===1280)await page.screenshot({path:process.env.SHOT_DIR+'/pause-menu-sheet.png'});
   await career.locator('#quitFromPause').click();
   const quit=page.locator('#quitConfirm');
   assert.ok(await quit.evaluate(el=>el.open));
   await fit('#quitConfirm button');
   await quit.getByRole('button',{name:'Keep playing'}).click();
   assert.ok(await career.evaluate(el=>el.open));
   await page.keyboard.press('Escape');
   assert.equal(await career.evaluate(el=>el.open),false);
   await page.evaluate(()=>{openKayfabe();kayfabeRun=newKayfabe('bushido',1);renderKayfabe();openKayfabePause();});
   await fit('#kayfabePause button');
   assert.equal(await page.locator('#kayfabePause button:focus').textContent(),'Resume');
   assert.notEqual(await page.locator('#kayfabePause #kayfabePauseQuit').evaluate(el=>getComputedStyle(el).backgroundColor),colors[0]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': pause actions and quit confirmation fit; keyboard resume and distinct match controls pass.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
