const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for (const [width,height] of [[1366,768],[1024,576],[390,844]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(12000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const alternatives=await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true});
    s.f.lineHeld=true;s.scene=story.findIndex(first=>first.loc==='The Line');
    s.step=story[s.scene].steps.findIndex(step=>step.label==='After Robby');
    s.stageSeen=story[s.scene].stage;
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
    return {
     daybreak:endingFor(s).art||null,
     forced:endingFor({...s,f:{forcedRetirement:true}}).art||null,
     injury:endingFor({...s,f:{injuryExit:true}}).art||null
    };
   });
   assert.deepEqual(alternatives,{daybreak:null,forced:null,injury:null});
   await page.getByRole('button',{name:/^Step away and leave the gear/}).click();
   for(let n=0;n<12 && !await page.locator('#end.active').count();n++){
    await page.evaluate(()=>finishTyping());
    const next=page.getByRole('button',{name:/^(Continue|Begin Chapter)$/});
    await next.click();
   }
   assert.equal(await page.locator('#endTitle').textContent(),'Saturday Is Yours');
   assert.match(await page.locator('#endText').textContent(),/your youngest.*your shoulders.*Your wife.*Your eldest.*champion of the world.*don’t feel a thing missing/is);
   const art=page.locator('#endHeroArt');
   await art.evaluate(img=>img.decode());
   assert.match(await art.getAttribute('src'),/saturday-family-sunset\.webp$/);
   assert.match(await art.getAttribute('alt'),/younger daughter.*wife.*older daughter/);
   for(const id of ['#endHero','#againBtn']){
    const b=await page.locator(id).boundingBox();
    assert.ok(b && b.y>=0 && b.y+b.height<=height+1 && b.height>30,id+' not fully visible at '+width+'×'+height);
   }
   if(process.env.DAYBREAK_CAPTURE)await page.screenshot({path:process.env.DAYBREAK_CAPTURE+'/family-ending-'+width+'.png'});
   assert.equal(await page.evaluate(()=>parseSave(localStorage.getItem(SAVE_KEY))?.s.completed),true);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': voluntary retirement choice reaches the family ending, artwork and menu fit');
   await page.close();
  }
 }finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
