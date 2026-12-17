const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {mkdirSync}=require('node:fs'),{resolve}=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  for(const [width,height] of [[1366,768],[1024,576]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,scene:story.findIndex(r=>r.stage===5)});
    s.f.sheetLesson=true;showScreen('play');buildTimeline();updateBars();preloadMatchPoses();
    const ctx={loc:'The tag match',place:'Hot tag',bg:'show'};
    const it=makeBout({opp:'Ternhaven Challengers',caller:'veteran',finish:'loss',venue:'bcw',ctx});
    Object.assign(it.b,{phase:2,wind:5,trust:3,heat:3,sixBeat:true,bushidoGear:true});
    startTag(it.b,3,'signal');it.b.tag.legal='you';
    s.q=[it];s.qi=0;renderQ();
   });
   await page.waitForFunction(()=>['tagApronHomeArt','tagApronAwayArt','oppGlow'].every(k=>document.getElementById(k)?.dataset.ready==='true'));
   await page.waitForTimeout(920);
   const snapshot=()=>page.evaluate(()=>{
    const a=$('boutArt'),home=$('tagApronHomeArt'),away=$('tagApronAwayArt'),robby=$('robbyPartnerArt');
    const opaque=(sprite)=>{
      const [left,,span]=PORTRAIT_FRAMES[sprite.dataset.apronPath]||[0,0,1,1];
      const {x,width}=sprite.getBBox(), matrix=sprite.getScreenCTM();
      return [left,left+span].map(f=>new DOMPoint(x+width*f,0).matrixTransform(matrix).x);
    };
    return {legal:a.dataset.legal,home:home.dataset.apronPath,away:away.dataset.apronPath,other:$('oppGlow').dataset.requested,
      apron:[$('tagApronHome'),$('tagApronAway')].map(n=>getComputedStyle(n).display),
      homeHeight:home.getBBox().height*(PORTRAIT_FRAMES[home.dataset.apronPath]?.[3]||1),
      robbyHeight:robby.getBBox().height*(PORTRAIT_FRAMES[robby.dataset.requested]?.[3]||1),
      robbyVisible:getComputedStyle($('boutJohnny').closest('.tag-johnny')).display!=='none',
      homeMapped:Math.min(...opaque(home))>=a.getBoundingClientRect().left-1,
      awayMapped:Math.max(...opaque(away))<=a.getBoundingClientRect().right+1,
      tight:a.hasAttribute("data-tag-tight"),post:getComputedStyle(a.querySelector(".arena-ring > use[href=\"#arenaCorner\"]")).display,
      standin:!!a.querySelector('.tag-rival use')};
   });
   const shot=async name=>{if(process.env.TAG_STAGING_SHOTS&&width===1366){mkdirSync(process.env.TAG_STAGING_SHOTS,{recursive:true});await page.screenshot({path:resolve(process.env.TAG_STAGING_SHOTS,name+'.png')});}};
   let v=await snapshot();
   assert.equal(v.legal,'you');assert.match(v.home,/robby-ring/);assert.equal(v.robbyVisible,false);
   assert.equal(v.tight,true);assert.equal(v.post,"none");
   assert.equal(await page.locator("#tagApronDecks").evaluate(e=>getComputedStyle(e).display),"none");
   assert.notEqual(v.away,v.other);assert.equal(v.standin,false);
   assert.deepEqual(v.apron,['inline','inline']);assert.ok(v.homeMapped&&v.awayMapped);
   assert.ok(v.homeHeight>=83,'Robby should not look miniature on the apron');
   assert.match(await page.locator('#arenaDepthFrontRopes').getAttribute('d'),/M-150 62H650/);
   assert.equal(await page.locator('#boutRefArt').getAttribute('height'),'78');
   if(width===1366){
    assert.ok(await page.locator('#matchCrowdPanel[data-tag-cut]').isVisible());
    assert.ok(await page.locator('#matchCrowdPanel img').evaluate(img=>img.complete && img.naturalWidth>0));
   }
   await shot('bushido-legal-robby-apron');
   await page.evaluate(()=>{const it=s.q[s.qi];it.b.tag.legal='johnny';renderBout(it);});
   await page.waitForFunction(()=>document.getElementById('tagApronHomeArt').dataset.apronPath?.includes('bushido-ready')&&document.getElementById('tagApronHomeArt').dataset.ready==='true');
   v=await snapshot();assert.ok(v.robbyVisible&&v.legal==='johnny'&&v.homeHeight>=83);
   assert.equal(await page.locator('#boutArt #boutBushido').evaluate(e=>getComputedStyle(e).display),'none');
   assert.ok(v.robbyHeight>=105&&v.robbyHeight<=111);
   await shot('robby-legal-bushido-apron');
   await page.evaluate(()=>{
    const it=s.q[s.qi];it.b.tag.legal='you';it.b.last=null;
    if(!wrestleBeat(it.b,'pair-double',{delivery:{kind:'five-count',count:4}}))throw Error('No legal double-team');
    renderBout(it,true);
   });
   const entering=await page.evaluate(()=>{
    const home=$('tagApronHome'),a=home.getAnimations().find(x=>x.animationName==='tag-extra-enter-return');
    if(!a)return null;
    a.pause();a.currentTime=400;const inRing=new DOMMatrixReadOnly(getComputedStyle(home).transform).e;
    a.currentTime=930;const returned=new DOMMatrixReadOnly(getComputedStyle(home).transform).e;
    return [inRing,returned];
   });
   assert.ok(entering?.[0]>=60&&Math.abs(entering[1])<1,'Only the helper enters, then returns');
   assert.equal(await page.locator('#tagApronAway').evaluate(e=>getComputedStyle(e).transform),'none');
   await page.evaluate(()=>{
    const it=s.q[s.qi];it.b.phase=3;it.b.tag.save='fresh';it.b.last=null;
    beginRingCover(it,'over','near');
    ringCoverScene.tagAction='break';
    updateBoutCamera();
   });
   await page.waitForFunction(()=>$('boutArt').dataset.tagSave==='break');
   assert.equal(await page.locator('#tagApronAway').evaluate(e=>getComputedStyle(e).display),'none','No duplicate apron actor while their spare breaks the fall');
   assert.ok(await page.locator('#coverTagOpponent').getAttribute('href'));
   assert.deepEqual(errors,[]);
   await page.close();
   console.log(width+'×'+height+': painted aprons, both legal wrestlers, successful double-team return and pin-break separation');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
