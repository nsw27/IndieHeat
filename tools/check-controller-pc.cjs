/* Controller-only flow with a standard Gamepad API fixture, no real hardware required. */
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
  try{
    for(const [width,height] of [[1366,768],[1024,576]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(6500);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.addInitScript(()=>{
        const pad={index:0,id:'Test pad',connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};
        Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});
        window.fixtureButtons=pad.buttons;
      });
      if(url.startsWith('file:'))await page.context().setOffline(true);
      await page.goto(url+(url.includes('?')?'&':'?')+'fast=1');
      const set=(i,pressed)=>page.evaluate(([i,pressed])=>{fixtureButtons[i].pressed=pressed;},[i,pressed]);
      const press=async i=>{await set(i,true);await page.waitForTimeout(200);await set(i,false);await page.waitForTimeout(55);};
      await page.waitForTimeout(500);await press(0);await page.waitForSelector('#name.active');
      await press(0);const osk=page.locator('.controller-keyboard[open]');await osk.waitFor();
      const box=await osk.boundingBox();
      assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,'Keyboard clipped: '+JSON.stringify(box));
      await press(0);await press(15);await press(0);await press(2);await press(9);
      assert.equal(await page.locator('#nameIn').inputValue(),'Q');
      await press(0);await osk.waitFor();await press(0);await press(1);
      assert.equal(await page.locator('#nameIn').inputValue(),'Q');
      await page.evaluate(()=>document.querySelector('#beginBtn').focus());
      await press(0);await page.waitForSelector('#chapter.active');
      await page.evaluate(()=>IndieController.confirmAction('Replace the save?',()=>window.didReplace=true));
      await page.waitForSelector('.controller-confirm[open]');
      await press(1);assert.equal(await page.evaluate(()=>window.didReplace),undefined);
      await page.evaluate(()=>IndieController.confirmAction('Replace the save?',()=>window.didReplace=true));
      await press(15);await press(0);assert.equal(await page.evaluate(()=>window.didReplace),true);
      await page.evaluate(()=>{
        showScreen('play');window.controllerPin=null;
        runTimingBeat($('choices'),'Pin in gold',(hit,quality)=>window.controllerPin={hit,quality},{tag:'pin',speed:4});
        document.querySelector('.timing-hit').focus();
      });
      await press(0);
      assert.equal(await page.locator('.timing-beat').getAttribute('data-ready'),'true');
      await page.locator('.timing-marker').evaluate(node=>{node.style.animation='none';node.style.left='calc(50% - 4px)';});
      await page.waitForSelector('.timing-beat[data-hit-window]');
      await set(0,true);
      try{
        await page.waitForFunction(()=>window.controllerPin?.hit || /hit|perfect/.test(document.querySelector('.timing-beat')?.dataset.quality||''));
      }finally{await set(0,false);}
      await page.waitForFunction(()=>window.controllerPin?.hit);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': controller launch, text entry, cancel, confirmation, and pin press passed');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
