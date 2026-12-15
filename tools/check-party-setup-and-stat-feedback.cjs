const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[2048,1152],[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(url);
   await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:222,bod:22,
      rp:41,ca:9,sk:1,monthN:2,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3),mode:'month'});
    const offer={id:'party',v:'pcyc',name:CARNY.party.name,carny:'party',w:0};
    s.mo={n:2,wk:0,offers:[offer],picked:[offer.id],cal:[{show:offer.id},{},{},{}],played:0};
    const beat=genShow(0).find(row=>row.ctx?.bg==='partySetup');
    if(!beat)throw Error('Birthday setup result missing');
    s.q=[beat,R({head:'The next beat',txt:'The night carries on.',ctx:{loc:'Ringside',bg:'partyLawn'}})];
    s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
   });
   const artwork=p.locator('#momentPanel img'), copy=p.locator('#dbox'), button=p.getByRole('button',{name:'Continue',exact:true});
   assert.ok(await artwork.evaluate(async i=>{await i.decode(); return i.naturalWidth>=1400 && getComputedStyle(i).objectFit==='contain';}));
   await p.evaluate(async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
   const [art,r,cta,main]=await Promise.all([artwork.boundingBox(),copy.boundingBox(),button.boundingBox(),p.locator('#vn .main').boundingBox()]);
   console.log(width+'×'+height, {picture:Math.round(art.width)+'×'+Math.round(art.height),text:Math.round(r.width),right:Math.round(main.x+main.width)});
   assert.ok(cta && cta.y>=0 && cta.y+cta.height<=height+1,'Continue must be visible');
   assert.ok(art.x>=0&&art.x+art.width<=width+1&&art.y>=0&&art.y+art.height<=height+1,'Visible artwork');
   assert.ok(Math.abs(art.width/art.height-1672/941)<.12,'Artwork stays in proportion');
   if(width>=900){
    assert.ok(art.x+art.width<r.x,'Text has its own column, not over the picture');
    assert.ok(art.width>main.width*.53,'Artwork gets most of the usable width');
    assert.ok(main.x+main.width>width*.95,'Avoid the dead right-hand column');
   }else assert.ok(art.width>width*.55,'Compact illustration is still a real panel');
   assert.equal(await p.locator('[data-reward-stat=mon] .reward-amount').textContent(),'−$18');
   assert.equal(await p.locator('[data-reward-stat=bod] .reward-amount').textContent(),'−2');
   assert.equal(await p.locator('[data-reward-stat=mon] .reward-amount').evaluate(el=>getComputedStyle(el).animationName),'none');
   const first=await p.evaluate(()=>[s.mon,s.bod]); assert.deepEqual(first,[204,20]);
   if(width===2048&&process.env.PARTY_SHOT)await p.screenshot({path:'/tmp/ih-party-setup-final.png'});
   await button.click();
   assert.equal(await artwork.isVisible(),false,'Feature art must not leak into the next beat');
   assert.deepEqual(await p.evaluate(()=>[s.mon,s.bod]),first);
   assert.deepEqual(errors,[]);
   await p.close();
  }
  const p=await browser.newPage({viewport:{width:1366,height:768}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:196,bod:20,
      rp:41,ca:9,sk:1,monthN:2,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3)});
   const ctx={loc:CARNY.party.name,place:'Front lawn · After the bell',bg:'partyLawn'};
   s.q=[R({kind:'match',head:'Win by pinfall',speaker:'After the bell',txt:'The parent gives you a thumbs-up. You made it to cake time.',ctx,
     matchCard:{opp:'The Big Fella',tone:'win',line:'Won as agreed',tag:false,stars:1.5,best:true,streak:2},
     e:{bod:-3,rp:4,ca:1,sk:1}})];
   s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
  });
  const reward=p.locator('.recap-rewards'), signs={'bod':'−3','rp':'+4','ca':'+1','sk':'+1'};
  assert.equal(await reward.locator('[data-reward-stat]').count(),4);
  for(const [key,sign] of Object.entries(signs)){
   const chip=reward.locator('[data-reward-stat='+key+']');
   assert.equal(await chip.locator('.reward-amount').textContent(),sign);
   assert.equal(await chip.locator('.reward-amount').evaluate(el=>getComputedStyle(el).animationName),'stat-number-pop');
   assert.equal(await chip.locator('.recap-stat-icon').evaluate(el=>getComputedStyle(el).animationName),'stat-icon-hop');
  }
  await p.waitForFunction(()=>$('bodL').textContent==='17');
  assert.deepEqual(await p.evaluate(()=>[s.bod,s.rp,s.ca,s.sk]),[17,45,10,2]);
  await p.reload();await p.locator('#contBtn').click();
  assert.equal(await reward.locator('.reward-amount').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.deepEqual(await p.evaluate(()=>[s.bod,s.rp,s.ca,s.sk]),[17,45,10,2]);
  await p.evaluate(()=>{s.sk=30; const {old,real}=applyEffects({sk:1});updateBars(old);
    if(real.sk!==0||$('row-sk').dataset.trend)throw Error('A capped change animated');});
  await p.evaluate(()=>{
   drawMatchMeter('boutWind',2,6,'Fading',true,-2);
   drawMatchMeter('boutTrust',4,4,'Strong',true,1);
  });
  assert.equal(await p.locator('#boutWind + .stat-blocks + .match-stat-delta').textContent(),'−2');
  assert.equal(await p.locator('#boutTrust + .stat-blocks + .match-stat-delta').textContent(),'+1');
  assert.deepEqual(errors,[]);
  console.log('Real signed rewards, icon and number animation, no replay/double-award, reduced motion and match HUD feedback passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
