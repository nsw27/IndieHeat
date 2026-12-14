const assert=require('node:assert/strict');
const {existsSync}=require('node:fs');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;
    await page.goto(url,{timeout:40000});
    {
      const keys=await page.evaluate(()=>Object.values(OPPONENT_DOWN_BY_STANCE));
      assert.equal(new Set(keys).size,keys.length);
      assert.ok(keys.length>=24);
      const contacts=await page.evaluate(keys=>keys.map(key=>OPPONENT_DOWN_CONTACT[key]),keys);
      assert.ok(contacts.every(points=>points?.length===3&&points.every(y=>y>.5&&y<=1)),'each illustration has its own shadow contact marks');
      for (const key of keys) assert.ok(existsSync(resolve(__dirname,'../assets/wrestlers/downed',key+'.webp')),key);
      const decoded=await page.evaluate(async keys=>Promise.all(keys.map(async key=>{
        const image=new Image();
        image.src=artworkURL('assets/wrestlers/downed/'+key+'.webp');
        try { await image.decode(); return [key,image.naturalWidth/image.naturalHeight]; }
        catch { return [key,0]; }
      })),keys);
      assert.ok(decoded.every(([,ratio])=>ratio>=1.6),JSON.stringify(decoded.filter(([,ratio])=>ratio<1.6)));
    }
    const seed=async ({opp='The Big Guy',phase=2,finish='loss',tag=false}={})=>page.evaluate(({opp,phase,finish,tag})=>{
      s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,
        scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,bod:93,sk:23,ca:30});
      const it=makeBout({opp,caller:'showboat',finish,venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
      Object.assign(it.b,{phase,sixBeat:false,format:'feature',production:null,ring:'standard',position:'centre',wind:6,heat:5,trust:4,pinRoll:0});
      if(tag) it.b.tag={legal:'johnny',wind:6,sync:4,lane:false};
      s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
      const stance=tag?tagTeamArt(it).oppLegal:opponentArtwork(opp,opponentFace(it.b,opp),'n');
      return OPPONENT_DOWN_BY_STANCE[stance.replace(/^assets\//,'')];
    },{opp,phase,finish,tag});
    const resolveMove=async move=>page.evaluate(move=>{
      const it=s.q[s.qi];
      if (!wrestleBeat(it.b,move) || !it.b.last) throw Error('Fixture could not play '+move);
      renderBout(it,true);return [it.b.last.motion,it.b.last.result?.won??null];
    },move);
    const art=page.locator('#boutArt');
    const down=page.locator('#opponentDownPose');
    const waitDown=()=>page.waitForFunction(()=>!!$('boutArt').dataset.opponentDown);
    const absent=()=>page.waitForFunction(()=>!$('boutArt').dataset.opponentDown);
    const big=await seed();
    assert.equal(big,'purple-mohawk');
    assert.deepEqual(await resolveMove('slam'),['slam',null]);
    assert.equal(await art.getAttribute('data-opponent-down'),null,'do not fall before canvas contact');
    await waitDown();
    assert.equal(await art.getAttribute('data-opponent-down-key'),big);
    assert.equal(await page.locator('#paintedOpponent').evaluate(el=>getComputedStyle(el).display),'none');
    assert.equal(await page.locator('#slamOpponent').evaluate(el=>getComputedStyle(el).display),'none');
    const landing=await page.evaluate(()=>{
      const svg=$('boutArt'), image=$('opponentDownArt'), shadow=$('opponentDownShadow');
      const ropes=svg.querySelector('.depth-front-ropes');
      const grab=(el,name)=>el.getAnimations().find(a=>a.animationName===name);
      const bodyA=grab(image,'down-mat-bounce'), shadowA=grab(shadow,'down-mat-contact');
      const ringA=grab(svg,'slam-ring-spring'), ropesA=grab(ropes,'slam-rope-ripple');
      if(!bodyA||!shadowA||!ringA||!ropesA) throw Error('Missing slam contact feedback');
      const dy=el=>{const t=getComputedStyle(el).transform;return t==='none'?0:new DOMMatrix(t).m42;};
      const bodySamples=[0,90,216,274,360].map(t=>{bodyA.pause();bodyA.currentTime=t;return dy(image);});
      shadowA.pause();shadowA.currentTime=90;
      const shadowLift=dy(shadow), shadowOpacity=+getComputedStyle(shadow).opacity;
      const ringDelay=ringA.effect.getTiming().delay, ropeDelay=ropesA.effect.getTiming().delay;
      ringA.pause();ringA.currentTime=ringDelay+55;const springOut=dy(svg);
      ringA.currentTime=ringDelay+134;const springBack=dy(svg);
      [bodyA,shadowA,ringA,ropesA].forEach(a=>{a.finish();});
      const mark=opponentMatMark(svg,Number(image.getAttribute('width')),'impact');
      const flare=$('boutActionFX').transform.baseVal.getItem(0).matrix;
      return {bodySamples,shadowLift,shadowOpacity,ringDelay,ropeDelay,springOut,springBack,flareX:flare.e,flareY:flare.f,mark};
    });
    assert.ok(Math.abs(landing.bodySamples[0])<.01 && landing.bodySamples[1]<-4 &&
      Math.abs(landing.bodySamples[2])<.10 && landing.bodySamples[3]<-1 &&
      Math.abs(landing.bodySamples[4])<.01,'contact, small rebound, settle');
    assert.equal(landing.shadowLift,0,'the shadow stays planted when the body bounces');
    assert.ok(landing.shadowOpacity<.5,'shadow softens during the rebound');
    assert.equal(landing.ringDelay,400);
    assert.ok(Math.abs(landing.ropeDelay-422)<.01);
    assert.ok(landing.springOut>8 && landing.springBack<-3);
    assert.deepEqual([landing.flareX,landing.flareY],[landing.mark.x,landing.mark.y]);
    for(const forceWide of [true,false]){
      await page.evaluate(forceWide=>{keepWideView=forceWide;updateBoutCamera();},forceWide);
      const p=await down.evaluate(el=>{
        const svg=el.ownerSVGElement, v=svg.viewBox.baseVal;
        const img=el.querySelector('image');
        const {x,y,width,height}=Object.fromEntries(['x','y','width','height'].map(n=>[n,Number(img.getAttribute(n))]));
        return {fits:x>=v.x && x+width<=v.x+v.width-14,bottom:y+height,shot:svg.dataset.shot};
      });
      assert.equal(p.fits,true,'the sprite has room inside the camera when the ring jolts');
      assert.ok(Math.abs(p.bottom-144)<.01,'wide and depth share the same canvas contact line');
    }
    if (process.env.DOWN_ART_SHOTS) await page.screenshot({path:'/tmp/ih-fall-ref/slam.png'});
    await absent();
    assert.notEqual(await page.locator('#paintedOpponent').evaluate(el=>getComputedStyle(el).display),'none');
    await seed({phase:3,finish:'win'});
    assert.deepEqual(await resolveMove('booked'),['pin-win',true]);
    await waitDown();
    await page.waitForFunction(()=>$('pinCount').dataset.beat==='2');
    if (process.env.DOWN_ART_SHOTS) await page.screenshot({path:'/tmp/ih-fall-ref/pin.png'});
    await page.waitForFunction(()=>$('boutArt').dataset.pinVictory==='held');
    assert.equal(await art.getAttribute('data-opponent-down'),'pin','the sell survives the three-count');
    await page.evaluate(()=>{renderBout(s.q[s.qi]);});
    assert.equal(await art.getAttribute('data-opponent-down-key'),big,'the sell survives a static re-render');
    await page.evaluate(()=>{const it=s.q[s.qi];it.b.turnDisplayed=true;renderBout(it);});
    await absent();
    await page.evaluate(()=>{const it=s.q[s.qi];it.b.turnDisplayed=false;renderBout(it);});
    await waitDown();
    await page.setViewportSize({width:1024,height:576});
    const [mode,key]=await page.evaluate(()=>[$('boutArt').dataset.opponentDown,$('boutArt').dataset.opponentDownKey]);
    assert.deepEqual([mode,key],['pin',big]);
    await seed({phase:3,finish:'win'});
    assert.deepEqual(await resolveMove('extra-finish'),['slam',true]);
    assert.equal(await page.evaluate(()=>$('pinCount').dataset.beat||null),null,'one cannot come before the slam');
    await waitDown();
    await page.waitForFunction(()=>$('pinCount').dataset.beat==='1');
    assert.equal(await art.getAttribute('data-opponent-down'),'pin');
    await page.waitForFunction(()=>$('boutArt').dataset.pinVictory==='held');
    await seed({phase:3,finish:'loss'});
    assert.deepEqual(await resolveMove('extra-finish'),['slam',false]);
    assert.equal(await page.evaluate(()=>liveOpponentDown?.item===s.q[s.qi]),false,'the eventual loser is the one under the counted pin');
    await absent();
    await page.emulateMedia({reducedMotion:'reduce'});
    await seed();
    assert.deepEqual(await resolveMove('slam'),['slam',null]);
    await waitDown();
    assert.equal(await down.isVisible(),true);
    assert.equal(await down.evaluate(el=>[...el.querySelectorAll('#opponentDownArt,#opponentDownShadow')].some(node=>node.getAnimations().some(a=>a.animationName?.startsWith('down-mat-')))),false);
    assert.equal(await art.evaluate(el=>el.getAnimations().some(a=>a.animationName==='slam-ring-spring')),false);
    assert.equal(await page.locator('.depth-front-ropes').evaluate(el=>el.getAnimations().some(a=>a.animationName==='slam-rope-ripple')),false);
    await seed({phase:3,finish:'loss'});
    assert.deepEqual(await resolveMove('booked'),['pin-loss',false]);
    await absent();
    assert.equal(await down.isVisible(),false,'a booked loss must not pin the opponent');
    {
      const tagged=await seed({opp:'Jet Palmer',phase:3,finish:'win',tag:true});
      assert.deepEqual(await resolveMove('pair-finish'),['pin-win',true]);
      await waitDown();
      assert.equal(await art.getAttribute('data-opponent-down-key'),tagged,'use legal tag opponent, not the other man');
      assert.notEqual(await page.locator('.tag-rival').evaluate(el=>getComputedStyle(el).display),'none','the apron partner stays');
      await seed({opp:'Tex Wilde',phase:2});
      assert.deepEqual(await resolveMove('slam'),['slam',null]);
      await waitDown();
      assert.equal(await art.getAttribute('data-opponent-down-key'),'tex-ready');
    }
    assert.deepEqual(errors,[]);
    console.log('Opponent art: contact timing, recovery, held pin, wrong-side prevention, reduced motion and tag identity passed.');
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
