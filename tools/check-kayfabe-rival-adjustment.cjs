const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-gpu','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height}}),errors=[];
   page.on('pageerror',err=>errors.push(err.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href).replace(/\?.*$/,''));
   const proof=await page.evaluate(()=>{
    openKayfabe();
    window.adjustmentFixture=(opponent,rule='standard',patch={})=>{
     const run=newKayfabe('bushido',1);kayfabeAngle(run,'focus');kayfabeBell(run);
     Object.assign(run.active,{opponent,rule});
     return Object.assign(run,{other:8,wind:5,momentum:2,lastAttack:'strike',turn:0},patch);
    };
    return ['cal','tex','lucky','shane','shane-cage'].map(name=>{
     const run=adjustmentFixture(name.split('-')[0],name.endsWith('-cage')?'cage':'standard');
     const before=JSON.stringify(run);
     const preview=kayfabeMovePreview(run,'strike');
     if(JSON.stringify(run)!==before)throw Error('Preview mutated state');
     if(!kayfabeCall(run,'strike'))throw Error('Strike not playable');
     const tell=kayfabeTell(run), adjustment=run.rivalAdjustment||null, pos=run.position;
     const choices=kayfabeChoices(run);
     if(!kayfabeCall(run,'hold'))throw Error('Changing attack not playable');
     return {name,tell,adjustment,pos,choices,cleared:!run.rivalAdjustment,
      preview:preview.effects.filter(x=>x.text.startsWith('Next:')).map(x=>x.text)};
    });
   });
   assert.deepEqual(proof.slice(0,4).map(x=>[x.adjustment,x.tell]),[['power','rush'],['technical','brace'],['show','pose'],['ropes','brace']]);
   assert.deepEqual(proof.map(x=>x.preview),[[],[],[],[],[]]);
   assert.ok(proof.every(x=>x.cleared));
   assert.equal(proof[3].pos,'ropes');assert.ok(proof[3].choices.includes('suplex'));
   await page.evaluate(()=>{kayfabeRun=adjustmentFixture('shane');renderKayfabe();});
   const button=k=>page.locator('#ktvControls button[data-move='+k+']');
   assert.doesNotMatch(await button('strike').innerText(),/Next:|Back at the ropes/i);
   await button('strike').click();
   assert.match(await page.locator('#ktvContent .ktv-copy h2').first().innerText(),/In the ring/i);
   await page.waitForFunction(()=>!document.querySelector('#ktvControls').hasAttribute('data-settling'));
   assert.match(await page.locator('#ktvContent .ktv-copy h2').first().innerText(),/Back at the ropes/i);
   await page.evaluate(()=>{kayfabeRun=kayfabeRead();renderKayfabe();});
   assert.match(await page.locator('#ktvContent .ktv-copy h2').first().innerText(),/Back at the ropes/i);
   const box=await button('suplex').boundingBox();assert.ok(box&&box.y>=0&&box.y+box.height<=height);
   await button('suplex').click();
   await page.waitForFunction(()=>!document.querySelector('#ktvControls').hasAttribute('data-settling'));
   assert.deepEqual(await page.evaluate(()=>[kayfabeRun.position,kayfabeRun.lastVisual,kayfabeRun.rivalAdjustment??null]),['centre','suplex',null]);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': four distinct rival reactions, no advance warning, save/reload, and Shane’s suplex counter.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
