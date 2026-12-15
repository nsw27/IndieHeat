const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[1024,576]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   page.setDefaultTimeout(8000);
   const errs=[];page.on('pageerror',e=>errs.push(e.message));
   await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href));
   const status=await page.evaluate(async()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,bod:87,sk:15,mon:300});
    s.scene=story.findIndex(sc=>sc.loc==='Robby');s.stageSeen=story[s.scene].stage;
    s.step=story[s.scene].steps.findIndex(st=>st.label==='Twelve minutes');showScreen('play');updateBars();show();finishTyping();
    const paths=[
      ...Object.values(INTERSTATE_PLATES).map(c=>MOMENTS[c.bg].src),MOMENTS.declanEntrance.src,
      opponentArtwork('Cleric Declan'),opponentArtwork('Mick “The Rig” Doyle'),
      'assets/wrestlers/downed/declan.webp','assets/wrestlers/declan-boos-close.webp',
      ...['cover','slam','strike'].map(x=>'assets/wrestlers/action/declan-'+x+'.webp')
    ];
    await Promise.all(paths.map(path=>{const i=new Image();i.src=artworkURL(path);return i.decode();}));
    return {style:npcStyleForStance(paths[3]),down:opponentDownKey(paths[3]),mick:paths[4]};
   });
   assert.deepEqual(status,{style:'declan',down:'declan',mick:'assets/wrestlers/roaring-purple.png'});
   await page.getByRole('button',{name:/^Work him/}).click();
   await page.evaluate(()=>finishTyping());
   await page.getByRole('button',{name:'Continue',exact:true}).click();
   await page.evaluate(()=>finishTyping());
   await page.waitForFunction(()=>$('momentPanel').querySelector('img').src.endsWith('declan-entrance.webp') && !$('momentPanel').hidden);
   assert.match(await page.locator('#dialogue').textContent(),/checks his phone/);
   if(process.env.DECLAN_SHOTS) await page.screenshot({path:'/tmp/ih-declan-entrance-'+width+'.png'});
   await page.getByRole('button',{name:'Continue',exact:true}).click();
   await page.evaluate(()=>finishTyping());
   await page.waitForFunction(()=>$('oppGlow').getAttribute('href')?.endsWith('declan-ready.webp'));
   const bust=page.locator('#portSvgR img[data-vs-bust=declan]');
   assert.equal(await bust.count(),1);
   assert.equal(await bust.evaluate(el=>getComputedStyle(el).scale),'-1 1');
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.finish),'loss');
   const trades=await page.evaluate(()=>{
    const it=s.q[s.qi];Object.assign(it.b,{phase:1,last:null,heat:2,trust:1,wind:5});
    renderBout(it);
    const calls=['slow-ash','give-ash-finisher','show-ash-boos'];
    return calls.map(key=>{
      const scratch=structuredClone(it.b);
      const read=matchChoiceReadout(scratch,key);
      wrestleBeat(scratch,key);
      return {key,impacts:read.impacts.map(x=>[x.name,x.value]),after:[scratch.heat,scratch.trust,scratch.wind,scratch.finish]};
    });
   });
   assert.deepEqual(trades,[
    {key:'slow-ash',impacts:[['Crowd',1],['Trust',1]],after:[3,2,5,'loss']},
    {key:'give-ash-finisher',impacts:[['Stamina',-2],['Crowd',-1],['Trust',2],['Body wear',-2]],after:[1,3,3,'loss']},
    {key:'show-ash-boos',impacts:[['Crowd',2],['Trust',-1]],after:[4,0,5,'loss']}
   ]);
   const calls=page.locator('#choices button[data-move]');
   assert.equal(await calls.count(),3);
   await page.locator('button[data-move="show-ash-boos"]').click();
   await page.evaluate(()=>finishTyping());
   assert.match(await page.locator('#exchangePanel blockquote').textContent(),/your problem/);
   await page.waitForFunction(()=>$('exchangePanel').querySelector('img').complete && $('exchangePanel').querySelector('img').naturalWidth>0);
   const frame=await page.locator('#exchangePanel').evaluate(panel=>{
    const art=panel.querySelector('img'), balloon=panel.querySelector('blockquote');
    const p=panel.getBoundingClientRect(), i=art.getBoundingClientRect(), b=balloon.getBoundingClientRect();
    return {panel:p.width,art:i.width,h:p.height,ih:i.height,bubbleFits:b.left>=p.left && b.right<p.left+p.width*.56 && b.top>=p.top && b.bottom<=p.bottom,cover:getComputedStyle(art).objectFit};
   });
   assert.ok(frame.art/frame.panel>=.68 && Math.abs(frame.h-frame.ih)<4 && frame.bubbleFits && frame.cover==='cover',JSON.stringify(frame));
   if(process.env.DECLAN_SHOTS) await page.screenshot({path:'/tmp/ih-declan-reaction-'+width+'.png'});
   await page.evaluate(()=>{const it=s.q[s.qi];it.b.phase=1;it.b.last=null;it.b.heat=2;it.b.trust=3;if(!wrestleBeat(it.b,'give-ash-finisher'))throw Error('Finisher choice unavailable');renderBout(it,true);finishTyping();});
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.npcAction),'slam');
   await page.waitForFunction(()=>$('npcActionArt').getAttribute('href')?.endsWith('declan-slam.webp'));
   await page.waitForFunction(()=>$('exchangePanel').dataset.reaction==='declan-quiet' && $('exchangePanel').querySelector('img').naturalWidth>0);
   assert.equal(await page.locator('#exchangePanel figcaption').textContent(),'Front row');
   assert.equal(await page.evaluate(()=>crowdLine(s.q[s.qi].b)),'One clap. Then quiet.');
   if(process.env.DECLAN_SHOTS) await page.screenshot({path:'/tmp/ih-declan-quiet-'+width+'.png'});
   await page.evaluate(()=>{const it=s.q[s.qi];it.b.phase=3;it.b.last=null;it.b.trust=4;it.b.wind=6;it.b.position='centre';it.b.ring='standard';it.b.pinRoll=0;if(!wrestleBeat(it.b,'booked'))throw Error('Booked choice unavailable');renderBout(it,true);});
   await page.waitForFunction(()=>$('coverPressArt').getAttribute('href')?.endsWith('declan-cover.webp'));
   assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.result.won),false);
   if(process.env.DECLAN_SHOTS) await page.screenshot({path:'/tmp/ih-declan-cover-'+width+'.png'});
   assert.deepEqual(errs,[]);
   console.log(width+'×'+height+': entrance, all three tradeoffs, two reactions and booked cover');
   await page.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
