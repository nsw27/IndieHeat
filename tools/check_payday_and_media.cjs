const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[2048,1137],[1366,768],[844,390],[390,844],[360,640]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(process.env.GAME_URL);
   await page.evaluate(()=>{
    s=freshState();s.name='Ari';s.scene=story.findIndex(sc=>sc.stage===4);s.stageSeen=4;s.ringName='North';s.babyfaceNamed=true;s.mon=40;s.bod=80;s.monthN=2;s.mode='month';
    const offer={id:'coast',v:'widebay',w:2,name:'Ternhaven Saturday'};
    s.mo={n:2,stage:4,offers:[offer],picked:['coast'],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:w===2?'coast':null}))};
    const ctx=weekCtx(0,'Day Job','dayJob');
    s.q=[R({kind:'ot',speaker:'Overtime',head:'Extra on top of your weekly pay',txt:'You spend the evening driving out to the client and rewriting the quote. The next week’s follow-up means you won’t get to train in the evening. The extra fifty goes in the wallet; your normal pay doesn’t change.',e:{mon:50,bod:-2},amt:50,mood:'tired',ctx,w:0}),{t:'gap',w:1}];
    s.qi=0;buildTimeline();show();finishTyping();
   });
   const pay=page.locator('#dbox'), summary=page.locator('#resultSummary'), next=page.getByRole('button',{name:'Continue',exact:true});
   assert.equal(await summary.locator('#wageN').innerText(),'$50');
   assert.match(await summary.innerText(),/Wallet now: \$90/);
   assert.match(await summary.innerText(),/Next: Ternhaven Saturday.*upfront/);
   assert.doesNotMatch(await summary.innerText(),/MONEY/i);
   const geometry=await page.evaluate(async()=>{
    await document.fonts.ready;
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const pay=$('dbox').getBoundingClientRect(), prose=$('dialogue').getBoundingClientRect(), sum=$('resultSummary').getBoundingClientRect();
    return {close:pay.height,width:pay.width,wholeLedger:sum.bottom<=pay.bottom+1,side:sum.left>=prose.right,scroll:document.scrollingElement.scrollHeight>innerHeight+1};
   });
   assert.equal(geometry.scroll,false);
   if (process.env.CAPTURE_DIR) await page.screenshot({path:process.env.CAPTURE_DIR+"/payday-"+width+".png"});
   assert.equal(geometry.wholeLedger,true,JSON.stringify({width,height,...geometry}));
   if(width<=620)assert.ok(geometry.width>width*.86,JSON.stringify(geometry));
   if(width>=1024){assert.equal(geometry.side,true);assert.ok(geometry.close<height*.55,JSON.stringify(geometry));}
   await next.scrollIntoViewIfNeeded();
   const hit=await next.boundingBox();assert.ok(hit.y>=0&&hit.y+hit.height<=height+1,JSON.stringify(hit));
   await next.click();
   assert.equal(await page.locator('#vn').getAttribute('data-payday'),null);
   assert.deepEqual(errors,[]);
   await page.close();
  }
  const page=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  await page.goto(process.env.GAME_URL);
  for (const [venue, clean, expected] of [['widebay',true,'photo'],['av',true,'clip'],['av',false,undefined]]) {
   await page.evaluate(venue=>{
    s=freshState();s.name='Ari';s.ringName='North';s.babyfaceNamed=true;s.scene=story.findIndex(sc=>sc.stage===4);s.stageSeen=4;s.mon=165;s.bod=80;s.monthN=2;s.mode='month';
    const offer={id:'show',v:venue,w:0,name:'Saturday show'},ctx={loc:'Saturday show',place:'Before the bell',bg:'show'};
    s.mo={n:2,stage:4,offers:[offer],picked:['show'],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:w===0?'show':null}))};
    const bout=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue,w:0,ctx});
    bout.b.production=SHOW_CARDS[venue].production;
    s.q=[{t:'call',w:0,ctx,bout,fare:offerFare(offer)}];s.qi=0;buildTimeline();show();finishTyping();
   },venue);
   await page.getByRole('button',{name:/Talk to the ringside (photographer|camera operator)/}).click();
   assert.match(await page.locator('#dialogue').innerText(),/skip the extra run-through/);
   await page.locator('#choices [data-primary=cont]').click();
   const earned=await page.evaluate(({clean})=>{
    const it=s.q[s.qi];
    const persisted=parseSave(readCareer(SAVE_KEY)).s;
    if(!persisted.q[persisted.qi].b.mediaBrief)throw Error('Media choice did not survive a save');
    it.b.delivered=clean;it.b.heat=5;it.b.trust=3;
    const beats=finishBout(it,{won:false,rep:3,changedFinish:!clean});
    return {media:s.f.matchHighlights,copy:beats[0].txt};
   },{clean});
   assert.equal(earned.media,expected);
   assert.match(earned.copy,clean?(venue==='av'?/full match link/:/clean shot/):/nothing worth posting/);
   await page.evaluate(()=>{s.q=[{t:'gap',w:1}];s.qi=0;s.f.mustWork=false;show();finishTyping();});
   const post=page.locator('#acts [data-k=media]');
   assert.equal(await post.count(),clean?1:0);
   if(clean){
    const before=await page.evaluate(()=>s.ca);
    assert.match(await post.innerText(),/\+4 Crowd Appeal/);
    await post.click();
    assert.equal(await page.evaluate(()=>s.ca),before+4);
    assert.equal(await page.evaluate(()=>s.f.matchHighlights),undefined);
    assert.equal(await page.evaluate(()=>matchPrepFor(s.mo.cal,2).promo),true);
   }
  }
  console.log('Payday composition at five sizes, and photo/clip/failure routes with saved prep and social payoff.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
