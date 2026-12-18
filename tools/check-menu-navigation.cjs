const assert=require('node:assert/strict'),{chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height,native] of [[1366,768,true],[1280,720,true],[1024,576,true],[1280,480,true],[390,700,false]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   if(native)await page.addInitScript(()=>{
    window.__nativeQuits=0;
    window.indieHeatDesktop={quit:()=>window.__nativeQuits++,getFullscreen:()=>Promise.resolve(false),onFullscreenChanged:()=>{},toggleFullscreen:()=>{}};
   });
   if(width===1366)await page.addInitScript(()=>{
    const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
    Object.defineProperty(navigator,'getGamepads',{value:()=>[{index:0,connected:true,mapping:'standard',buttons,axes:[0,0,0,0]}]});
    window.__pressPad=idx=>new Promise(resolve=>{
     buttons[idx].pressed=true;
     requestAnimationFrame(()=>requestAnimationFrame(()=>{
      buttons[idx].pressed=false;
      requestAnimationFrame(()=>requestAnimationFrame(resolve));
     }));
    });
   });
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const button=id=>page.locator('#'+id);
   const active=id=>page.locator('#'+id+'.active').waitFor({state:'visible'});
   const fit=async selector=>{
    const boxes=await page.locator(selector).evaluateAll(nodes=>nodes.filter(n=>n.getClientRects().length).map(n=>({text:n.textContent,rect:n.getBoundingClientRect().toJSON()})));
    assert.ok(boxes.length && boxes.every(({rect:r})=>r.x>=-1&&r.y>=-1&&r.right<=width+1&&r.bottom<=height+1&&r.width>0&&r.height>0),JSON.stringify(boxes));
   };
   const sameFocus=id=>page.evaluate(id=>document.activeElement?.id===id,id);
   await fit('#title button');await button('startBtn').click();await active('name');await page.keyboard.press('Escape');await active('title');
   assert.equal(await sameFocus('startBtn'),true);
   await button('startBtn').click();await button('nameIn').fill('Andrew');await button('beginBtn').click();
   await active('chapter');await button('pauseFromChapter').click();
   await page.locator('#careerNotebook[open]').waitFor();await fit('#careerNotebook .notebook-exits button');
   const styles=await page.locator('#careerNotebook .notebook-exits button').evaluateAll(nodes=>nodes.map(n=>[getComputedStyle(n).backgroundColor,getComputedStyle(n,'::before').content]));
   assert.equal(new Set(styles.map(r=>r[0])).size,3);assert.equal(new Set(styles.map(r=>r[1])).size,3);
   assert.equal(await sameFocus('notebookClose'),true);
   await button('quitFromPause').click();
   await page.locator('#quitConfirm[open]').waitFor();assert.equal(await sameFocus('keepPlaying'),true);
   await page.keyboard.press('Escape');assert.equal(await page.locator('#careerNotebook[open]').count(),1);
   await button('returnToTitle').click();await active('title');assert.equal(await sameFocus('contBtn'),true);
   assert.equal(await button('contLabel').textContent(),'Resume Story');await fit('#title button');
   await button('contBtn').click();await active('chapter');await button('chBtn').click();await active('play');
   await page.keyboard.press('Escape');await page.locator('#careerNotebook[open]').waitFor();await button('notebookClose').click();await active('play');
   await page.keyboard.press('Escape');await button('returnToTitle').click();
   await active('title');await button('circuitBtn').click();await active('circuitMenu');
   await button('showCircuitRoster').click();assert.equal(await button('circuitBack').textContent(),'Back to Circuit');
   await page.keyboard.press('Escape');assert.equal(await button('circuitBack').textContent(),'Main menu');
   await page.keyboard.press('Escape');await active('title');assert.equal(await sameFocus('circuitBtn'),true);
   await button('kayfabeBtn').click();await active('kayfabe');
   await page.evaluate(()=>{
    const run=kayfabeRun=newKayfabe('bushido',2);kayfabeAngle(run,'focus');kayfabeBell(run);run.body=6;renderKayfabe();
   });
   await fit('#kayfabe .ktv-footer button');
   await button('quitFromKayfabe').click();await page.locator('#quitConfirm[open]').waitFor();
   await button('keepPlaying').click();await active('kayfabe');assert.equal(await sameFocus('quitFromKayfabe'),true);
   await page.keyboard.press('Escape');await active('title');assert.equal(await sameFocus('kayfabeBtn'),true);
   await button('kayfabeBtn').click();
   await page.getByRole('button',{name:/Resume · Bushido/}).click();
   assert.equal(await page.evaluate(()=>kayfabeRun.body),6);
   if(width===1366){
    await page.evaluate(()=>window.__pressPad(1));await active('title');
    assert.equal(await sameFocus('kayfabeBtn'),true);
    await page.evaluate(()=>window.__pressPad(0));await active('kayfabe');
    await page.getByRole('button',{name:/Resume · Bushido/}).click();
    await button('quitFromKayfabe').focus();await page.evaluate(()=>window.__pressPad(0));
    await page.locator('#quitConfirm[open]').waitFor();
    assert.equal(await sameFocus('keepPlaying'),true);
    await page.evaluate(()=>window.__pressPad(1));assert.equal(await page.locator('#quitConfirm[open]').count(),0);
   }
   if(process.env.SHOT_DIR && width===1366)await page.screenshot({path:process.env.SHOT_DIR+'/kayfabe-menu-exits.png'});
   await button('quitFromKayfabe').click();await button('confirmQuit').click();
   if(native)assert.equal(await page.evaluate(()=>window.__nativeQuits),1);
   else{
    await active('title');assert.match(await button('saveNote').textContent(),/Close this browser tab/);
   }
   assert.equal(await page.evaluate(()=>kayfabeRead().body),6);
   assert.deepEqual(errors,[]);await page.close();
   console.log(width+'×'+height+': Story and Circuit back paths, Story and Kayfabe resume, safe quit and distinct controls.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
