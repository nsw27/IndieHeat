const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
   for(const pub of [true,false]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
    page.setDefaultTimeout(8000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
    await page.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:70,rp:10,ca:10,mon:300});
     s.scene=story.findIndex(sc=>sc.loc==='Ternhaven');s.stageSeen=story[s.scene].stage;
     s.f.careerEcho_entrance=true;
     showScreen('play');updateBars();show();finishTyping();
    });
    assert.equal(await page.evaluate(()=>inboxItems().filter(m=>m.id==='ternhaven-comeback-offer').length),0);
    const choice=page.getByRole('button',{name:pub?/^Post the tag clip/:/^Send the full match privately/});
    await page.waitForFunction(()=>{const el=$('momentPanel'),i=el.querySelector('img');return !el.hidden && i.src.endsWith('ternhaven-tape-pitch.webp') && i.complete && i.naturalWidth>1100});
    await choice.scrollIntoViewIfNeeded();
    const art=await page.locator('#momentPanel').boundingBox(),btn=await choice.boundingBox();
    assert.ok(art.height>=110 && art.y+art.height<=height+1,JSON.stringify(art));
    assert.ok(btn.y>=0 && btn.y+btn.height<=height+1,JSON.stringify(btn));
    if(width>=1024)assert.ok(art.x+art.width<btn.x,'Illustration and pitch options sit side by side.');
    assert.match(await choice.textContent(),pub?/\+2 Crowd Appeal/:/\+2 Rep/);
    if(process.env.COAST_SHOTS && pub)await page.screenshot({path:'/tmp/ih-coast-pitch-'+width+'.png'});
    await choice.click();await page.evaluate(()=>finishTyping());
    assert.equal(await page.evaluate(()=>inboxItems().filter(m=>m.id==='ternhaven-comeback-offer').length),0,'Booker has not replied when the player first sends the tape.');
    const next=page.getByRole('button',{name:'Continue',exact:true});
    for(let i=0;i<(pub?2:1);i++){await next.click();await page.evaluate(()=>finishTyping());}
    assert.match(await page.locator('#dialogue').textContent(),/You and Robby are on the comeback card/);
    const offer=await page.evaluate(()=>inboxItems().filter(m=>m.id==='ternhaven-comeback-offer'));
    assert.equal(offer.length,1);assert.match(offer[0].body,/Fifty each.*Four hours each way/);
    await page.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;show();finishTyping();});
    assert.equal(await page.evaluate(()=>inboxItems().filter(m=>m.id==='ternhaven-comeback-offer').length),1);
    await next.click();await page.evaluate(()=>finishTyping());
    assert.match(await page.locator('#dialogue').textContent(),/\$80 for the return tank/);
    assert.deepEqual(await page.evaluate(()=>[s.rp,s.ca,s.mon]),[pub?10:12,pub?12:10,300]);
    await page.evaluate(()=>{s=parseSave(localStorage.getItem(SAVE_KEY)).s;show();finishTyping();});
    assert.deepEqual(await page.evaluate(()=>[s.rp,s.ca,s.mon]),[pub?10:12,pub?12:10,300]);
    await next.click();await page.evaluate(()=>finishTyping());
    assert.match(await page.locator('#dialogue').textContent(),/video of the new setup/);
    const tag=await page.evaluate(()=>{
     const sc=story[s.scene],q=genPost(sc.steps.find(st=>st.post?.foundingTagTitle).post,sc);
     return q.map(it=>({debit:it.e?.mon,tag:it.b?.tag!=null,finish:it.b?.finish}));
    });
    assert.equal(tag.filter(x=>x.debit===-80).length,1);
    assert.ok(tag.some(x=>x.tag && x.finish==='win'));
    await page.evaluate(()=>{s.q=null;s.qi=0;s.res=null;delete s.f.coastPitchPublic;delete s.f.coastPitchPrivate;s.step=1;show();finishTyping();});
    assert.match(await page.locator('#dialogue').textContent(),/Their ring is a metre shorter/); // Older save has already reached the hall.
    assert.deepEqual(errors,[]);
    await page.close();
   }
   console.log(width+'×'+height+': both pitches, follow-up, inbox, reload, unchanged travel and booked tag');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
