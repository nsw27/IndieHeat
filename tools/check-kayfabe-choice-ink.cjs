const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480],[1024,576],[1920,1080]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const seed=async(kit,patch={})=>{
    await page.evaluate(({kit,patch})=>{
     if(!$('kayfabe').classList.contains('active'))openKayfabe();
     kayfabeRun=newKayfabe(kit,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     Object.assign(kayfabeRun,patch);
     kayfabeRun.active.opponent=kit==='rocco'?'merc':'rocco';
     if(patch.rule)kayfabeRun.active.rule=patch.rule;
     if(patch.thrall)kayfabeRun.active.thrall=true;
     renderKayfabe();
    },{kit,patch});
    await page.locator("#ktvControls .choice-silhouette img").evaluateAll(images=>Promise.all(images.map(async img=>{await img.decode();if(img.naturalWidth!==img.naturalHeight || img.naturalWidth===0)throw Error("Missing or non-square comic art "+img.src);})));
    // The match shell expands after the first paint; measure the settled layout.
    await page.waitForFunction(()=>Math.round(document.querySelector('.ktv-shell').getBoundingClientRect().height)===innerHeight);
    const fits=await page.evaluate(()=>{
     const arena=document.querySelector('.ktv-board[data-ring]').getBoundingClientRect();
     const calls=[...document.querySelectorAll('#ktvControls button[data-move]')];
     const artBox=calls[0]?.querySelector(".choice-silhouette")?.getBoundingClientRect();
     const fits=calls.length && arena.height>145 && calls.every(button=>{
      const box=button.getBoundingClientRect(), art=button.querySelector(".choice-silhouette").getBoundingClientRect();
      return box.bottom<=innerHeight && box.right<=innerWidth && box.left>=0 && box.top>=arena.bottom && Math.abs(art.width-artBox.width)<1 &&
       Math.abs(art.height-artBox.height)<1 && Math.abs(art.left-box.left)<=2 && Math.abs(art.height-box.height)<=4 &&
       [...button.querySelectorAll('.ktv-choice-title,.ktv-cost,.ktv-effects b')].every(node=>{
        const r=node.getBoundingClientRect();
        return r.bottom<=box.bottom+1 && r.right<=box.right+1 && r.left>=box.left && r.top>=box.top &&
         node.scrollWidth<=node.clientWidth+1;
       }) && button.querySelector('[aria-hidden=true] > :is(svg,img)').getBoundingClientRect().width>=24;
     });
     return fits || {arena:arena.height,cards:calls.map(b=>[b.dataset.move,b.offsetWidth,b.offsetHeight,b.getBoundingClientRect().bottom,[...b.querySelectorAll("strong,b,small")].map(x=>[x.textContent,x.clientWidth,x.scrollWidth])])};
    });
    assert.equal(fits,true,JSON.stringify({width,height,kit,patch,fits}));
   };
   const cards=async()=>Object.fromEntries(await page.locator('#ktvControls button[data-move]').evaluateAll(buttons=>buttons.map(b=>[b.dataset.move,b.querySelector('[data-pose]').dataset.pose])));
   await seed('robby',{turn:1,wind:4});
   assert.deepEqual(await cards(),{counter:'advance',hold:'hold',strike:'strike',recover:'recover',signature:'dive'});
   const card=page.locator('#ktvControls [data-move=hold]');
   await card.focus();
   await page.evaluate(()=>Promise.all([...document.querySelectorAll('.ktv-board img,.ktv-rail img')].map(i=>i.decode().catch(()=>{}))));
   if(process.env.SHOT_DIR && width===1366)await page.screenshot({path:process.env.SHOT_DIR+'/kayfabe-inked-move-cards.png'});
   await card.press('Enter');
   assert.match(await page.locator('.ktv-callout').innerText(),/hold|shoulder|arm/i);
   await seed('merc',{charge:true,wind:4,momentum:2,rule:'nodq'});
   assert.deepEqual(await cards(),{counter:'counter',hold:'hold',strike:'trade',signature:'chokeslam',shortcut:'no-dq',recover:'pressured-rest'});
   if(process.env.SHOT_DIR && width===1280){
    await page.evaluate(()=>Promise.all([...document.querySelectorAll('.ktv-board img,.ktv-rail img')].map(i=>i.decode().catch(()=>{}))));
    await page.screenshot({path:process.env.SHOT_DIR+'/kayfabe-inked-six-cards.png'});
   }
   await seed('robby',{other:2,wind:4,momentum:2,position:'ropes'});
   assert.deepEqual(await cards(),{pin:'rope-break',centre:'drag',suplex:'suplex',signature:'dive',recover:'pressured-rest'});
   await seed('robby',{other:2,wind:4,momentum:2,position:'centre',holds:2});
   assert.deepEqual(await cards(),{pin:'pin',submit:'submit',signature:'dive',recover:'pressured-rest'});
   if(process.env.SHOT_DIR && width===1366){
    await page.evaluate(()=>Promise.all([...document.querySelectorAll('.ktv-board img,.ktv-rail img')].map(i=>i.decode().catch(()=>{}))));
    await page.screenshot({path:process.env.SHOT_DIR+'/kayfabe-inked-finish-cards.png'});
   }
   await seed('robby',{other:2,wind:2,momentum:1,position:'centre',holds:1,lastVisual:'suplex'});
   assert.equal((await cards()).matHold,'submit');
   await seed('robby',{cover:true,position:'ropes',wind:4});
   assert.deepEqual(await cards(),{kickout:'kickout',rope:'rope',stay:'down'});
   await seed('bushido',{other:2,wind:5,momentum:2,thrall:true});
   assert.equal((await cards()).release,'release');
   const roster=await page.evaluate(()=>Object.keys(KAYFABE_CAST));
   const signatures=new Set();
   for(const kit of roster){
    await seed(kit,{wind:5,momentum:2,turn:1});
    assert.equal((await cards()).hold,'hold');
    const pose=(await cards()).signature;
    assert.ok(pose && !signatures.has(pose),kit+" must have its own signature art");
    signatures.add(pose);
   }
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': choice art, match canvas and stat chips fit throughout '+roster.length+' wrestlers, including six simultaneous calls, pin defence and keyboard selection.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
