const assert = require('node:assert/strict');
const { chromium } = require('playwright');
(async () => {
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for (const mode of ['story','circuit']) {
   const page=await browser.newPage({viewport:{width:1366,height:768}});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.addInitScript(()=>{
    window.indieHeatDesktop={
     onFullscreenChanged:()=>{},getFullscreen:async()=>false,
     readCareerFile:key=>({ok:true,raw:sessionStorage.getItem('disk:'+key)}),
     writeCareerFile:(key,raw)=>{
      if(sessionStorage.getItem('blocked'))return {ok:false};
      sessionStorage.setItem('disk:'+key,raw);return{ok:true};
     },
     quit:()=>sessionStorage.setItem('quit','yes')
    };
   });
   await page.goto(process.env.GAME_URL);
   if(mode==='circuit')await page.locator('#circuitBtn').click();
   await page.locator(mode==='story'?'#startBtn':'#startCircuit').click();
   await page.locator('#nameIn').fill('Shelby');
   await page.locator('#beginBtn').click();
   if(await page.locator('#chBtn').isVisible())await page.locator('#chBtn').click();
   assert.equal(await page.locator('#play').evaluate(x=>x.classList.contains('active')),true);
   const oldCash=await page.evaluate(()=>{
    save();return JSON.parse(sessionStorage.getItem('disk:'+saveKey())).s.mon;
   });
   await page.evaluate(()=>{sessionStorage.setItem('blocked','yes');s.mon+=37;save();});
   assert.match(await page.locator('#saveWarning').innerText(),/Progress not saved/);
   await page.locator('#notebookBtn').click();
   assert.match(await page.locator('#pauseLead').innerText(),/Progress isn’t saved/);
   let confirmations=0;page.on('dialog',async d=>{confirmations++;await d.dismiss();});
   await page.locator('#returnToTitle').click();
   await page.locator('#quitFromPause').click();
   assert.equal(confirmations,2);
   assert.equal(await page.locator('#careerNotebook').evaluate(d=>d.open),true);
   assert.equal(await page.evaluate(()=>sessionStorage.getItem('quit')),null);
   const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#downloadCareer').click()]);
   assert.equal(download.suggestedFilename(),mode==='story'?'IndieHeat.save.json':'IndieHeat.Circuit.save.json');
   const backup=JSON.parse(require('node:fs').readFileSync(await download.path(),'utf8'));
   assert.equal(backup.s.name,'Shelby');
   assert.equal(backup.s.mon,oldCash+37);
   assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('disk:'+saveKey())).s.mon),oldCash);
   await page.evaluate(()=>sessionStorage.removeItem('blocked'));
   await page.locator('#returnToTitle').click();
   assert.equal(await page.locator('#saveWarning').evaluate(x=>x.hidden),true);
   assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem('disk:'+saveKey())).s.mon),oldCash+37);
   assert.deepEqual(errors,[]);
   console.log(mode+': simulated disk failure is visible; quit guarded; exact current save downloaded; retry restored saves');
   await page.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
