const assert=require('node:assert/strict');
const { chromium }=require('playwright');
const { pathToFileURL }=require('node:url');
const { resolve }=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [mode,width,height,reduce] of [
   ['boot',1366,768,false],['shake',1024,576,true],['caught',1024,576,true],['face',1366,768,true]
  ]) {
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduce?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);
   const init=await p.evaluate(mode=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',mercName:'Merc',babyfaceNamed:true,stageSeen:3,
      scene:story.findIndex(row=>row.stage===3),bod:63,sk:4,rp:38,ca:17});
    const it=makeBout({opp:'Shane Danger',caller:'showboat',finish:'loss',venue:'pcyc',
      ctx:{loc:'Show',place:'Before the bell',bg:'show'}});
    const mask=mode!=='face';
    Object.assign(it.b,{wind:5,trust:2,heat:3,bushidoGear:true,mask,heelLed:mask&&mode!=='shake',
      heelCharacter:mask,heelSupport:1,heelCued:false,phase:mode==='boot'||mode==='face'?1:0});
    s.q=[it];s.qi=0;buildTimeline();updateBars();showScreen('play');show();finishTyping();
    return {left:getComputedStyle($('pcard')).backgroundImage,right:getComputedStyle($('rcard')).backgroundImage,
      mask:$('vn').hasAttribute('data-merc-corners')};
   },mode);
   const mask=mode!=='face';
   assert.equal(init.mask,mask);
   assert.match(init.left,mask?/222, 59, 49/:/31, 111, 176/);
   assert.match(init.right,mask?/25, 123, 208/:/194, 58, 43/);
   assert.ok((await p.locator('#pcard').boundingBox()).x < (await p.locator('#rcard').boundingBox()).x);
   if(mask) {
    await p.waitForFunction(()=>['ready','guard','reach'].every(m=>matchPoseReady['merc-'+m]?.aspect));
    const frames=await p.evaluate(()=>{
     const art=$('boutArt'), restore=art.dataset.motion, prev=keepWideView;
     const out=[];
     for(keepWideView of [false,true])for(const [motion,id,pose] of [['','bushidoStance','ready'],['bump','bushidoGuard','guard'],['lock','bushidoReach','reach']]){
      art.dataset.exchange='opening';art.dataset.position='centre';art.dataset.motion=motion;
      updateBoutCamera();
      const img=$(id), r=img.getBBox(), clip=$('arenaCameraRect').getBBox();
      out.push({src:img.getAttribute('href'),pose,inside:r.x>clip.x && r.y>clip.y && r.x+r.width<clip.x+clip.width && r.y+r.height<clip.y+clip.height,boots:r.y+r.height});
     }
     keepWideView=prev; if(restore)art.dataset.motion=restore;else delete art.dataset.motion;updateBoutCamera();
     return out;
    });
    for(const f of frames) {
     assert.ok(f.src.endsWith('merc-'+f.pose+'.webp'));
     assert.ok(f.inside,JSON.stringify(f));assert.ok(Math.abs(f.boots-144)<.02);
    }
   }
   const final=await p.evaluate(mode=>{
    const it=s.q[s.qi];
    const move={boot:'heel-heat-shortcut',shake:'heel-handshake',caught:'heel-shine-cheat',face:'sell'}[mode];
    if(!wrestleBeat(it.b,move))throw Error('Expected playable '+move);
    renderBout(it,true);finishTyping();
    return it.b.finish;
   },mode);
   assert.equal(final,'loss');
   const panel=p.locator('#exchangePanel');
   await panel.waitFor();
   await p.waitForFunction(()=>$('exchangePanel').querySelector('img').naturalWidth>0);
   const vibe=await panel.evaluate(x=>({role:x.dataset.speaker,reaction:x.dataset.reaction,
    color:getComputedStyle(x).getPropertyValue('--react-a'),src:x.querySelector('img').getAttribute('src')}));
   if(mode==='boot'||mode==='shake'){
    assert.equal(vibe.role,'you');assert.equal(vibe.color.trim(),'#dc2d2d');
    assert.equal(vibe.reaction,mode==='boot'?'merc-heat':'merc-handshake');
    assert.ok(vibe.src.endsWith(mode==='boot'?'heel-heat-close.webp':'heel-handshake-close.webp'));
    if(reduce)assert.equal(await panel.locator('img').evaluate(x=>getComputedStyle(x).animationName),'none');
   }else if(mode==='caught'){
    assert.equal(vibe.role,'other');assert.equal(vibe.color.trim(),'#177ed2');
   }
   if(mask){
    assert.match(await p.locator('#pcard').evaluate(x=>getComputedStyle(x).backgroundImage),/228, 55, 40/);
    assert.match(await p.locator('#rcard').evaluate(x=>getComputedStyle(x).backgroundImage),/22, 123, 210/);
   }
   const portrait=await panel.boundingBox(), bubble=await panel.locator('blockquote').boundingBox();
   assert.ok(bubble.height>0 && bubble.y+bubble.height<=portrait.y+portrait.height,'dialogue balloon has room');
   assert.ok(await p.locator('#choices button').first().isEnabled(),'next exchange remains usable');
   if(mode==='caught') {
    const fits=await p.evaluate(()=>$('dialogue').getBoundingClientRect().bottom<=$('dbox').getBoundingClientRect().bottom);
    assert.equal(fits,true,'the entire Shine caption must be readable without scrolling');
   }
   const cards=await p.evaluate(()=>{
    const rec={masked:true};const colors=[true,false].map(preview=>{
     const card=matchCard('Shane Danger','Test card','', '',false,'shane',maskLabel(),{...rec,preview});
     $('choices').append(card);
     const el=(side)=>card.querySelector('.recap-'+side+(preview?'':' b'));
     const out=['player','opponent'].map(side=>getComputedStyle(el(side)).backgroundImage);
     card.remove();return out;
    });return colors;
   });
   assert.ok(cards.every(([player,opp])=>player.includes('166, 41, 41')&&opp.includes('21, 94, 170')));
   if(process.env.CAPTURE_MERC && (mode==='boot'||mode==='caught')){
    if(mode==='boot')await p.locator('#crowdInsert').waitFor({state:'visible'});
    await p.waitForTimeout(mode==='boot'?150:60);
    await p.screenshot({path:process.env.CAPTURE_MERC+'-'+mode+'.png'});
   }
   assert.deepEqual(errors,[]);
   console.log(mode,width+'×'+height,'ink, identity, and booked finish verified');
   await p.close();
  }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
