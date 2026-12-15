const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [out,width,height,reduce,route,mask] of [
    ['you',1366,768,false,'dive',false],
    ['johnny',1024,576,true,'dive',false],
    ['you',1024,576,true,'plain',false],
    ['you',1024,576,true,'dive',true]
  ]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:reduce?'reduce':'no-preference'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href);
   await p.evaluate(({out,mask,route})=>{
    s=freshState();const scene=story.findIndex(y=>y.stage===6);
    Object.assign(s,{name:'Andrew',ringName:'Bushido',mercName:'Merc',babyfaceNamed:true,stageSeen:6,scene,mon:175,bod:75,mode:'story'});
    const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'Hall',place:'Ring',bg:'hall'}});
    startTag(it.b,3,'steady');Object.assign(it.b,{phase:2,heat:1,wind:4,trust:3,pinRoll:out==='you'?0:1,position:'centre',mask,bushidoGear:true});
    Object.assign(it.b.tag,{legal:out,wind:4,lane:route==='dive'});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },{out,mask,route});
   const panel=p.locator('#exchangePanel'), game=p.locator('.hot-tag-beat');
   const portraitSelector=out==='you'?'#pcard .vs-apron[data-robby] img':'#portSvg img[data-vs-bust=robby]';
   assert.match(await p.locator(portraitSelector).getAttribute('src'),/robby-ring.webp/);
   assert.equal(await panel.isVisible(),false);
   await p.locator('[data-move="pair-hot"]').click();
   await game.waitFor();
   assert.equal(await panel.isVisible(),false,'do not interrupt a tag the player has not made');
   if(route==='dive'){
    await game.getByRole('button',{name:/Fake the reach/}).click();
    await game.getByRole('button',{name:/Fake by the ropes/}).click();
    await game.getByRole('button',{name:/Dive inside/}).click();
   }else{
    await game.getByRole('button',{name:/Call the ref/}).click();
    await game.getByRole('button',{name:/Slap hands/}).click();
   }
   await p.waitForFunction(()=>s.q[0].b.last?.move==='pair-hot');
   const [{legal},finish]=await p.evaluate(()=>[s.q[0].b.tag,s.q[0].b.finish]);
   assert.equal(legal,out==='you'?'johnny':'you');assert.equal(finish,'loss');
   if(legal==='you') {
    await p.waitForFunction(()=>$('boutArt').dataset.bushidoPose==='stance');
    assert.equal(await p.locator('#bushidoStance').isVisible(),true,'use the painted wrestler, not the outline');
   }
   assert.match(await p.locator('#tagStatus').textContent(),/Ref saw the tag/);
   if(route==='dive'&&!mask){
    const name=legal==='you'?'Bushido':'Robby';
    await p.waitForFunction(()=>$('exchangePanel').querySelector('img').naturalWidth>0);
    assert.equal(await panel.locator('figcaption').textContent(),name+' is legal');
    assert.equal(await panel.locator('blockquote').textContent(),'HOT TAG!');
    assert.match(await panel.locator('img').getAttribute('src'),new RegExp(name==='Robby'?'robby/hot-tag-close':'bushido-hot-tag-close'));
    assert.equal(await p.locator('#tagStatus').isVisible(),true,'legal tag HUD stays readable');
    const next=p.locator('#choices button[data-primary=cont]');
    assert.equal(await next.isEnabled(),true,'no delay on choosing to move on');
    const bounding=await next.boundingBox();assert.ok(bounding.y+bounding.height<=height+1);
    const motion=await panel.evaluate(el=>({
     body:getComputedStyle(el.querySelector('img')).animationName,
     title:getComputedStyle(el.querySelector('blockquote')).animationName,
     speed:getComputedStyle(el,'::before').animationName,
     ring:getComputedStyle(el,'::after').animationName
    }));
    assert.deepEqual(motion,reduce?{body:'none',title:'none',speed:'none',ring:'none'}:
      {body:'tag-fresh-rush',title:'tag-title-pulse',speed:'tag-speed-pass',ring:'tag-ink-ring'});
    const robby=p.locator(legal==='johnny'?'#portSvg img[data-vs-bust=robby]':'#pcard .vs-apron[data-robby] img');
    await robby.evaluate(img=>img.decode());
    if(!reduce)await p.waitForTimeout(470);
    const framed=await robby.evaluate(img=>{
      const image=img.getBoundingClientRect(), frame=img.parentElement.getBoundingClientRect();
      // Face landmarks from the canonical ring cutout. Keep the entire
      // quiff, eye line and beard inside both slots.
      return image.left+image.width*.50>frame.left && image.left+image.width*.70<frame.right
        && image.top+image.height*.034>=frame.top-1 && image.top+image.height*.233<frame.bottom-1;
    });
    assert.equal(framed,true,'Robby’s complete head fits the top bar');
    const caption=await p.evaluate(()=>{
     const line=document.createRange();line.selectNodeContents($('dialogue'));
     return {line:line.getBoundingClientRect().bottom,box:$('dbox').getBoundingClientRect().bottom};
    });
    assert.ok(caption.line<=caption.box,'the whole call fits in the dialogue box: '+JSON.stringify(caption));
    if(process.env.CAPTURE_TAG) {
     await p.screenshot({path:process.env.CAPTURE_TAG+'-'+name.toLowerCase()+'.png'});
     if(!reduce && process.env.TAG_FRAMES){
      const clip=await panel.boundingBox();
      for(let j=0;j<17;j++){
       await panel.evaluate((el,t)=>{
        for(const anim of el.getAnimations({subtree:true})){anim.pause();anim.currentTime=t;}
       },j*85);
       await p.screenshot({clip,path:process.env.TAG_FRAMES+'/frame-'+String(j).padStart(2,'0')+'.png'});
      }
      await panel.evaluate(el=>el.getAnimations({subtree:true}).forEach(a=>a.play()));
     }
    }
    await next.click();
    assert.equal(await panel.isVisible(),false,'no repeated splash after continuing');
   }else assert.equal(await panel.isVisible(),false,'plain tags and masked gear use the normal ring view');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height,out+' out / '+legal+' in',mask?'masked':route,'verified');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
