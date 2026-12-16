const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const cap=async(id)=>{
    const img=page.locator(id);assert.equal(await img.isVisible(),true,'Brand must be visible: '+id);
    await img.evaluate(el=>el.decode());
    assert.match(await img.getAttribute('alt'),/WAR — Wrestling Amongst Revolution/);
    assert.match(await img.getAttribute('src'),/war-approved\.webp$/);
    const b=await img.boundingBox();assert.ok(b && b.width>90 && b.height>34 && b.x>=0 && b.x+b.width<=width+1 && b.y>=0 && b.y+b.height<=height+1);
   };
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});
    showScreen('play');updateBars();buildTimeline();setLoc('Your Own Card','Not unlocked');
   });
   assert.equal(await page.locator('#warVenueMark').isVisible(),false,'Must not reveal the promotion on an earlier chapter');
   await page.evaluate(()=>{
    s.f.promoteNext=true;s.f.showPath=true;s.scene=story.findIndex(sc=>sc.loc==='Your Own Card');s.stageSeen=story[s.scene].stage;
    show();finishTyping();
   });
   await cap('#warVenueMark');
   const proceed=await page.getByRole('button',{name:'Continue',exact:true}).boundingBox();
   assert.ok(proceed && proceed.y>=0 && proceed.y+proceed.height<=height+1);
   await page.getByRole('button',{name:'Continue',exact:true}).click();
   await page.evaluate(()=>finishTyping());
   assert.match(await page.locator('#dialogue').textContent(),/promotions are stuck in the Stone Age.*It doesn’t have to be that way anymore/s);
   await page.getByRole('button',{name:'Continue',exact:true}).click();
   await page.evaluate(()=>finishTyping());
   assert.match(await page.locator('#dialogue').textContent(),/belt’s not for me.*right bloke.*everyone gets paid.*nobody works hurt.*It’s time for us to evolve/s);
   const speech=await page.getByRole('button',{name:'Continue',exact:true}).boundingBox();
   assert.ok(speech && speech.y>=0 && speech.y+speech.height<=height+1,'Continue stays visible through the speech');
   await cap('#warVenueMark');
   if(process.env.WAR_CAPTURE)await page.screenshot({path:process.env.WAR_CAPTURE+'/war-planning-'+width+'.png'});
   await page.evaluate(()=>{ ending(); finishTyping(); });
   await cap('#endWarMark');
   assert.equal(await page.locator('#endTitle').textContent(),'Your Own Show');
   const menu=await page.locator('#againBtn').boundingBox();
   assert.ok(menu && menu.y>=0 && menu.y+menu.height<=height+1);
   if(process.env.WAR_CAPTURE)await page.screenshot({path:process.env.WAR_CAPTURE+'/war-ending-'+width+'.png'});
   await page.evaluate(()=>{s.f.cancelledShow=true;ending();finishTyping();});
   assert.equal(await page.locator('#endTitle').textContent(),'The Room Stays Dark');
   assert.equal(await page.locator('#endWarMark').isVisible(),false,'No successful promotion brand on cancelled-show ending');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': approved WAR artwork and the player’s vision render at the right story moments');
   await page.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
