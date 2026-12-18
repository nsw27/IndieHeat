const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height}});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const ring=page.locator('.ktv-board[data-ring]');
   const setup=async(player,rival,tells=0)=>{
    await page.evaluate(({player,rival,tells})=>{
     if(!$('kayfabe').classList.contains('active'))openKayfabe();
     kayfabeRun=newKayfabe(player,1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
     kayfabeRun.active.opponent=rival;kayfabeRun.exchanges=tells;renderKayfabe();
    },{player,rival,tells});
    await ring.locator('.ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
   };
   const call=key=>page.locator('#ktvControls [data-move='+key+']').click();
   const frame=ms=>ring.evaluate((node,ms)=>{
    for(const a of node.getAnimations({subtree:true})){a.pause();a.currentTime=ms;}
    return [...node.querySelectorAll('.ktv-star')].map(figure=>{
     const active=[...figure.querySelectorAll(':scope > img,:scope > .ktv-beat-cel')].filter(n=>+getComputedStyle(n).opacity>.9);
     return {kit:figure.dataset.fighter,left:parseFloat(getComputedStyle(figure).left),frames:active.map(cel=>({
       stage:cel.dataset.beatCel||'result',path:cel.style.getPropertyValue('--ktv-cel')||cel.src,flip:cel.classList.contains('ktv-face-inward')
     }))};
    });
   },ms);
   const testKit=async(player,rival,key,art)=>{
    await setup(player,rival);
    if(key==='counter')await page.evaluate(()=>{kayfabeRun.charge=true;renderKayfabe();});
    await call(key);
    const before=await frame(165),hit=await frame(410),settled=await frame(940);
    for(const sample of [before,hit,settled])assert.deepEqual(sample.map(x=>x.frames.length),[1,1]);
    assert.deepEqual(hit.map(x=>x.kit),[player,rival]);
    assert.ok(hit[1].left-hit[0].left<before[1].left-before[0].left,'Both actors approach the contact');
    assert.equal(hit[0].frames[0].stage,'call-first');assert.ok(hit[0].frames[0].path.includes(art));
   };
   await testKit('cal','shane','strike','cal-strike-contact-drive.webp');
   await testKit('bushido','rocco','counter','bushido-chop.webp');
   await setup('merc','duke');
   assert.ok(await ring.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.id==='ktv-breathe')));
   assert.ok(await ring.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.id==='ktv-footwork')));
   await call('strike');
   assert.equal(await ring.getAttribute('data-hit-beat'),'trade');
   const first=await frame(470);
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/merc-duke-first-'+width+'x'+height+'.png'});
   const reply=await frame(760);
   assert.deepEqual(first.map(x=>x.frames.map(y=>y.stage)),[['call-first'],['call-sell-early']]);
   assert.deepEqual(reply.map(x=>x.frames.map(y=>y.stage)),[['result'],['call-reply']]);
   assert.ok(first[0].frames[0].path.includes('merc-clothesline.webp'));
   assert.ok(reply[1].frames[0].path.includes('duke-strike.webp'));
   assert.equal(reply[1].frames[0].flip,false);
   if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/merc-duke-trade-'+width+'x'+height+'.png'});
   await setup('bushido','rocco');await page.evaluate(()=>{kayfabeRun.wind=4;renderKayfabe();});await call('recover');
   const enemy=await frame(410);
   assert.equal(enemy[1].frames[0].stage,'call-first');assert.ok(enemy[1].frames[0].path.includes('rocco-strike.webp'));
   for(const [player,rival,hp] of [['tex','rocco',6],['connor','shane',8],['duke','bushido',6],['bull','merc',8],['accountant','robby',6]]){
     await setup(player,rival);
     await page.evaluate(hp=>{Object.assign(kayfabeRun,{wind:5,momentum:2,other:hp});renderKayfabe();},hp);
     await ring.locator('.ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
     const signature=page.locator('#ktvControls [data-move=signature]');
     assert.doesNotMatch(await signature.innerText(),/hit your signature/i);
     await call('signature');
     assert.equal(await ring.getAttribute('data-roster-throw'),'');
     assert.equal(await ring.getAttribute('data-mat-impact'),'solid');
     const before=await frame(290),contact=await frame(525),landing=await frame(760),final=await frame(1360);
     for(const sample of [before,contact,landing,final])assert.deepEqual(sample.map(x=>x.frames.length),[1,1]);
     assert.deepEqual(contact.map(x=>x.kit),[player,rival]);
     assert.equal(contact[0].frames[0].stage,'throw-drive');
     assert.ok(contact[0].frames[0].path.includes('/'+player+'-slam.webp'));
     assert.equal(contact[0].frames[0].flip,true);
     assert.equal(contact[1].frames[0].stage,'throw-flight');
     assert.equal(landing[1].frames[0].stage,'throw-down');
     assert.ok(await page.evaluate(()=>kayfabeRun.other)<hp,'Signature still deals damage');
     if(process.env.SHOT_DIR && player==='tex'){
       for(const [time,phase] of [[270,'load'],[380,'drive'],[520,'land']]){
         await frame(time);await page.screenshot({path:process.env.SHOT_DIR+'/tex-throw-'+phase+'-'+width+'.png'});
       }
     }
   }
   for(const [player,rival,art] of [['crimson','cal','crimson-impact.webp'],['leroy','tex','leroy-blind-spot.webp']]){
     await setup(player,rival);
     await page.evaluate(()=>{Object.assign(kayfabeRun,{wind:5,momentum:2,other:6});renderKayfabe();});
     await ring.locator('.ktv-star > img').evaluateAll(images=>Promise.all(images.map(img=>img.decode())));
     const signature=page.locator('#ktvControls [data-move=signature]');
     assert.match(await signature.innerText(),/shoulder block|low blow/i);
     await call('signature');
     const hit=await frame(player==='leroy'?510:420);
     assert.equal(hit[0].frames[0].stage,'call-first');
     assert.ok(hit[0].frames[0].path.includes('/'+art));
     assert.equal(hit[0].frames[0].flip,false);
     assert.ok(await page.evaluate(()=>kayfabeRun.other)<6);
     if(process.env.SHOT_DIR)await page.screenshot({path:process.env.SHOT_DIR+'/'+player+'-signature-'+width+'.png'});
   }
   const ropeQuotes=await page.evaluate(()=>{
     const run=newKayfabe('tex',1);
     kayfabeAngle(run,'focus');kayfabeBell(run);
     Object.assign(run,{wind:2,other:2,momentum:3,position:'centre'});
     const before=JSON.stringify(run), probe=(r,k)=>kayfabeMovePreview(r,k).effects.map(e=>e.text);
     const standard=probe(run,'recover');
     const cage=probe({...run,active:{...run.active,rule:'cage'}},'recover');
     const injured=probe({...run,theirDamage:{...run.theirDamage,legs:2}},'recover');
     const atRopes={...run,position:'ropes'};
     const move=probe(atRopes,'centre'), pin=probe(atRopes,'pin');
     return {standard,cage,injured,move,pin,untouched:before===JSON.stringify(run)};
   });
   assert.ok(ropeQuotes.standard.includes('Rival can reach a rope'));
   assert.ok(!ropeQuotes.cage.includes('Rival can reach a rope'));
   assert.ok(!ropeQuotes.injured.includes('Rival can reach a rope'));
   assert.ok(ropeQuotes.move.includes('Rival loses the rope escape'));
   assert.ok(ropeQuotes.pin.includes('Rope break'));
   assert.ok(!ropeQuotes.pin.some(x=>x.includes('Wins')));
   assert.ok(ropeQuotes.untouched);
   for(const player of ['crimson','leroy']){
     await setup(player,'shane');await call('strike');
     const contact=await frame(410);
     assert.equal(contact[0].kit,player);
     assert.equal(contact[0].frames[0].stage,'call-first');
     assert.ok(contact[0].frames[0].path.includes('/'+player+'-impact.webp'));
     assert.equal(contact[0].frames[0].flip,false);
   }
   for(const player of ['cal','lucky']){
     await setup(player,'shane');
     await page.evaluate(()=>{Object.assign(kayfabeRun,{cover:true,body:0,wind:5});renderKayfabe();});
     await call('kickout');
     const img=ring.locator('.ktv-star[data-corner=blue][data-kneeling][data-pose=rise] > img');
     await img.evaluate(img=>img.decode());
     assert.ok((await img.getAttribute('src')).includes('/'+player+'-rise.webp'));
     assert.ok((await img.getAttribute('class')).includes('ktv-face-inward'));
   }
   await page.emulateMedia({reducedMotion:'reduce'});await setup('cal','shane');await call('strike');
   assert.equal(await ring.locator('.ktv-beat-cel').count(),0);
   assert.equal(await ring.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.id.startsWith('ktv-')).length),0);
   assert.deepEqual(errors,[]);console.log('Kayfabe roster calls passed: '+width+'x'+height);await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
