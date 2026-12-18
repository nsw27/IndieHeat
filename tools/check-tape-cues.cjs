const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480],[390,740]]){
   const p=await b.newPage({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(7500);
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const quit=p.locator('#quitConfirm');
   async function centered(sel){
    const el=p.locator(sel);await el.waitFor();
    const r=await el.boundingBox();
    assert.ok(Math.abs(r.x+r.width/2-width/2)<2&&Math.abs(r.y+r.height/2-height/2)<2,JSON.stringify(r));
   }
   await p.locator('#quitBtn').click();await centered('#quitConfirm');
   assert.equal(await p.evaluate(()=>document.activeElement.id),'keepPlaying');
   await p.keyboard.press('Escape');assert.equal(await quit.isVisible(),false);
   const seed=(picks,sk=3)=>p.evaluate(([picks,sk])=>{
     s=freshState();Object.assign(s,{name:'Sam',sk,monthN:4});
     const t={t:'tape-study',ctx:{loc:'Match Tape',place:'Home',bg:'home'},w:0,e:{sk:1},txt:'Study the match.',tapePick:picks};
     s.q=[t];s.qi=0;showScreen('play');renderQ();finishTyping();
   },[picks,sk]);
   const panels=p.locator('.tape-cue-card');
   for(const pair of [[0,1],[2,3],[4,5]]){
    await seed(pair);
    for(let clip=0;clip<2;clip++){
     assert.equal(await panels.count(),3);
     for(const panel of await panels.all()){
      const r=await panel.boundingBox();
      assert.ok(r&&r.y>=0&&r.y+r.height<=height+1&&r.x>=0&&r.x+r.width<=width+1,JSON.stringify(r));
      await p.waitForFunction(e=>e.complete&&e.naturalWidth>0,await panel.locator('img').elementHandle());
     }
     // Keyboard input on the frame resolves once and focuses Next.
     const answer=panels.filter({has:p.locator('.tape-cue-caption')}).locator('xpath=self::*[@data-read="cue"]');
     await answer.focus();await p.keyboard.press('Enter');
     assert.equal(await p.locator('.tape-cue-card[data-answer=correct]').count(),1);
     const next=p.locator('.tape-round [data-primary=cont]');
     assert.ok(await next.evaluate(e=>e===document.activeElement));
     const r=await next.boundingBox();assert.ok(r.y+r.height<=height+1,JSON.stringify(r));
     await p.keyboard.press('Enter');
    }
    assert.equal(await p.evaluate(()=>s.sk),5);
   }
   await seed([0,1]);
   await p.keyboard.press('Escape');await p.locator('#careerNotebook[open]').waitFor();
   await p.locator('#quitFromPause').click();await centered('#quitConfirm');
   await p.getByRole('button',{name:'Keep playing'}).click();
   assert.equal(await p.locator('#careerNotebook').evaluate(el=>el.open),true);
   await p.keyboard.press('Escape');
   await panels.locator('xpath=self::*[@data-read="detail"]').first().click();
   assert.match(await p.locator('.tape-feedback').innerText(),/Watch panel 2/);
   await p.getByRole('button',{name:'Next clip'}).click();
   await p.locator('.tape-cue-card[data-read=cue]').click();await p.getByRole('button',{name:'Finish tape study'}).click();
   assert.equal(await p.evaluate(()=>s.sk),4);
   await p.evaluate(()=>{openKayfabe();kayfabeRun=newKayfabe('merc',0);renderKayfabe();openKayfabePause();});
   await centered('#kayfabePause');await p.locator('#kayfabePauseQuit').click();await centered('#quitConfirm');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': six visual tape clips, correct/missed scoring and centred quit from title, Story and Kayfabe.');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
