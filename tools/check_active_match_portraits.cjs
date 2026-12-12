// Serve source or point GAME_URL at a built HTML file; requires Playwright.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const url=process.env.GAME_URL||'http://127.0.0.1:8884/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,headless:true,args:['--no-sandbox']});
  try {
    const page=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.evaluate(()=>{
      s=freshState();s.name='Alex';s.ringName='Blue Comet';s.babyfaceNamed=true;buildTimeline();
      const it=makeBout({opp:'Training Partner',caller:'veteran',finish:'loss',drill:true,tutorial:true,w:0,venue:'widebay',
        ctx:{loc:'Practice match',bg:'trainingYard'}});
      it.b.last={move:'flash',motion:'strike',text:'You fight back.',heatBefore:1,trustBefore:3};
      it.b.phase=2;s.q=[it];s.qi=0;show();
    });
    const practice=()=>page.evaluate(()=>{
      const pose=$('boutArt').dataset.trainee;
      const image=$(pose==='ready'?'traineeReady':'traineeScared');
      return {pose,matches:$('portSvgR').querySelector('img').getAttribute('src')===image.getAttribute('href')};
    });
    assert.deepEqual(await practice(),{pose:'ready',matches:true},'A restored stance resets both trainee depictions');
    await page.evaluate(()=>renderBout(s.q[s.qi],true));
    assert.deepEqual(await practice(),{pose:'scared',matches:true},'A live strike reacts in both trainee depictions');
    await page.evaluate(()=>{
      const it=makeBout({opp:'Rocco Steel',caller:'bully',finish:'loss',w:0,venue:'bcw',
        ctx:{loc:'Tag match',bg:'show'}});
      startTag(it.b,3);it.b.tag.legal='johnny';it.b.phase=3;
      it.b.last={move:'booked',motion:'pin-loss',text:'Robby can’t make the kickout.',heatBefore:1,trustBefore:3,
        result:{won:false,draw:false,method:null}};
      s.q=[it];s.qi=0;show();
    });
    await page.waitForFunction(()=>$('robbyPartnerArt').dataset.ready==='true' &&
      $('robbyPartnerArt').getAttribute('href')===artworkURL('assets/robby/worried.png'));
    assert.equal(await page.evaluate(()=>$('robbyPartnerArt').getAttribute('href')),
      await page.evaluate(()=>$('portSvg').querySelector('img').getAttribute('src')));
    assert.deepEqual(errors,[]);
    console.log('ACTIVE MATCH PORTRAITS PASS: restored practice, live strike and legal tag finish');
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
