const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const ctx=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await ctx.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
   const readFinale=champs=>p.evaluate(champs=>{
    openKayfabe();
    const run=kayfabeRun=newKayfabe('merc',0);
    for(let round=0;round<12;round++){
     const angles=kayfabeAngleKeys(run);if(angles.length)kayfabeAngle(run,angles[0]);
     if(!kayfabeBell(run))throw Error('Cannot ring episode '+(round+1));
     if(round===5){
      run.other=0;run.position='centre';run.wind=3;run.momentum=3;
      if(!kayfabeCall(run,'release'))throw Error('No rescue on Enforcer episode');
     }else kayfabeFinish(run,round!==11 || champs);
     if(round<11 && !kayfabeNext(run))throw Error('Cannot advance after episode '+(round+1));
    }
    if(!kayfabeSave(run)||!kayfabeRead())throw Error('Finale could not be reopened');
    renderKayfabe();
    return {champion:run.champion,freed:run.saga.freed,beltRecovered:run.saga.returnedBelt};
   },champs);
   const ledger=p.getByRole('region',{name:'Season results'});
   for(const champs of [true,false]){
    const flags=await readFinale(champs);
    assert.equal(flags.champion==='merc',champs);
    assert.equal(flags.freed,true);assert.equal(flags.beltRecovered,true);
    const rows=ledger.locator('li');
    assert.equal(await rows.count(),12);
    assert.match(await rows.nth(5).innerText(),/Spell broken/);
    assert.match(await rows.nth(10).innerText(),/Belt recovered/);
    const intro=await p.locator('#ktvContent > .ktv-copy').innerText();
    if(champs){
     assert.match(intro,/Rocco Steel holds the ropes open for you, unmasked/);
     assert.match(await ledger.getByRole('heading').innerText(),/Showdown champion/i);
    }else{
     assert.match(intro,/You lost the title match.*ends the season as champion/);
     assert.doesNotMatch(await ledger.getByRole('heading').innerText(),/Showdown champion/i);
    }
    assert.equal(await p.locator('.ktv-gold').count(),0);
    const menu=p.getByRole('button',{name:'Back to the broadcast menu'});
    const box=await menu.boundingBox();
    assert.ok(box&&box.y>=0&&box.y+box.height<=height+1);
    await menu.click();
    await p.getByRole('button',{name:'View season sign-off'}).click();
    assert.match(await ledger.locator('li').nth(10).innerText(),/Belt recovered/);
   }
   assert.deepEqual(errors,[]);
   await ctx.close();
   console.log(width+'×'+height+': both title outcomes preserve the rescue and belt recovery in the reopened finale.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
