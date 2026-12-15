const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
 const browser = await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const native of [false,true]){
   const page=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   if(native)await page.addInitScript(()=>{
    window.indieHeatDesktop={
     onFullscreenChanged(){}, getFullscreen:async()=>false,
     readCareerFile:key=>localStorage.getItem('unavailable:'+key)?{ok:false}:{ok:true,raw:localStorage.getItem('disk:'+key)},
     writeCareerFile:(key,raw)=>{localStorage.setItem('disk:'+key,raw);return {ok:true};}
    };
   });
   await page.goto(process.env.GAME_URL);
   const names=await page.evaluate(native=>[SAVE_KEY,CIRCUIT_SAVE_KEY].map(key=>(native?'disk:':'')+key),native);
   const raw=['{"v":123,"s":{"name":"Older Story"}}','{"v":']; 
   await page.evaluate(({names,raw})=>names.forEach((key,i)=>localStorage.setItem(key,raw[i])),{names,raw});
   await page.reload();
   assert.match(await page.locator('#saveNote').innerText(),/couldn’t be read/);
   await page.locator('#circuitBtn').click();
   assert.match(await page.locator('#circuitSaveNote').innerText(),/couldn’t be read/);
   let confirmations=0, replace=false; page.on('dialog',async d=>{confirmations++;if(replace)await d.accept();else await d.dismiss();});
   await page.locator('#startCircuit').click();
   assert.equal(confirmations,0); // Opening name setup does not touch the existing save.
   await page.locator('#nameIn').fill('Taylor');
   await page.locator('#beginBtn').click();
   assert.equal(confirmations,1);
   assert.equal(await page.locator('#name').evaluate(el=>el.classList.contains('active')),true);
   await page.locator('#nameBack').click();
   await page.locator('#circuitMenu button.ghostbtn').first().click();
   await page.locator('#startBtn').click();
   assert.equal(confirmations,2);
   assert.equal(await page.locator('#title').evaluate(el=>el.classList.contains('active')),true);
   await page.locator('#saveFilesBtn').click();
   for(const [i,id] of ['exportCareer','exportCircuit'].entries()){
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#'+id).click()]);
    assert.match(download.suggestedFilename(),/\.recovery\.json$/);
    assert.equal(require('node:fs').readFileSync(await download.path(),'utf8'),raw[i]);
   }
   const replacement=await page.evaluate(()=>JSON.stringify({v:SAVE_V,at:0,s:{...freshState(),name:'Taylor'}}));
   await page.locator('#saveFileInput').setInputFiles({name:'career.json',mimeType:'application/json',buffer:Buffer.from(replacement)});
   await page.locator('#importCareer').click();
   assert.equal(confirmations,3);
   assert.equal(await page.evaluate(names=>names.map(key=>localStorage.getItem(key)),names).then(s=>JSON.stringify(s)),JSON.stringify(raw));
   if(native){
    await page.keyboard.press('Escape');
    await page.evaluate(()=>localStorage.setItem('unavailable:'+SAVE_KEY,'yes'));
    await page.reload();
    assert.match(await page.locator('#saveNote').innerText(),/couldn’t be opened/);
    await page.locator('#startBtn').click();
    assert.match(await page.locator('#saveNote').innerText(),/try again/);
    assert.equal(confirmations,3);
   }
   if(native){
    await page.evaluate(()=>localStorage.removeItem('unavailable:'+SAVE_KEY));
    await page.locator('#saveFilesBtn').click();
    await page.locator('#saveFileInput').setInputFiles({name:'career.json',mimeType:'application/json',buffer:Buffer.from(replacement)});
   }
   replace=true;
   await page.locator('#importCareer').click();
   assert.equal(confirmations,4);
   assert.match(await page.locator('#saveNote').innerText(),/Saved: Taylor/);
   assert.equal(await page.evaluate(key=>localStorage.getItem(key),names[1]),raw[1]);
   assert.deepEqual(errors,[]);
   await page.close();
   console.log((native?'Windows bridge simulation':'Browser storage')+': preserved and exported both unreadable saves; rejected unwanted replacements');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
