const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {chromium}=require('playwright');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[390,844],[360,640]]) {
   const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(6000);
   await p.goto((process.env.GAME_URL||'file://'+resolve('index.html'))+'?fast=1');
   const logic=await p.evaluate(()=>{
    s=freshState();s.name='Andrew';s.ringName='Bushido';s.babyfaceNamed=true;s.mon=100;
    const stage=k=>{s.scene=story.findIndex(sc=>sc.stage===k);s.stageSeen=k;s.step=0;};
    const g=id=>careerGoals(s).find(x=>x.id===id)?.status;
    stage(1);
    const noSpoilers=careerGoals(s).map(x=>x.id);
    s.f.firstPracticeWorked=true;
    const practice=[g('practice'),g('first-show')];
    stage(3);
    s.f.missedKestrelShift=true;
    const crewBefore=g('first-show');
    recordStoryVenue('pcyc','Lost the match');
    const first=g('first-show'), repeatBefore=g('repeat');
    recordStoryVenue('pcyc','Won the match');
    const repeat=g('repeat');
    stage(5);
    const roadBefore=g('road');
    recordStoryVenue('widebay','Lost the match');
    const coastOnly=g('road');
    recordStoryVenue('interstate','Lost the match');
    const road=g('road');
    const ctx={loc:'Test result',bg:'home'};
    s.q=[R({kind:'promo',speaker:'Promo',head:'Your promo',ctx,txt:'Posted.',e:{ca:2}}),
         R({kind:'media-photo',speaker:'Your wrestling page',head:'Your photo',ctx,txt:'Posted.',e:{ca:4}}),
         R({kind:'media-video',speaker:'Your wrestling page',head:'Your clip',ctx,txt:'Posted.',e:{ca:4}}),
         R({kind:'first-shirts',speaker:'Merch table',head:'The first shirts',ctx,txt:'Sold.',e:{mon:30}}),
         R({kind:'first-shirts',speaker:'Merch table',head:'Duplicate receipt',ctx,txt:'Sold.',e:{mon:30}})];
    s.qi=0;buildTimeline();show();
    const beforeReplay=s.careerNumbers.followers;
    renderQRes(s.q[0]);const afterReplay=s.careerNumbers.followers;
    s.qi=1;renderQ();const photo=[s.careerNumbers.followers,s.careerNumbers.bestVideo];
    s.qi=2;renderQ();const video=[s.careerNumbers.followers,s.careerNumbers.bestVideo];
    s.qi=3;renderQ();const merch=[s.careerNumbers.shirts,s.mon];
    s.qi=4;renderQ();const repeatMerch=[s.careerNumbers.shirts,s.mon];
    stage(6);s.f.madeDrop=true;
    const invitedOnly=g('belt');
    s.f.careerBeltWon=true;const won=g('belt');
    delete s.f.belt;const history=g('belt');
    return {noSpoilers,practice,crewBefore,first,repeatBefore,repeat,roadBefore,coastOnly,road,beforeReplay,afterReplay,photo,video,merch,repeatMerch,invitedOnly,won,history,valid:validState(s)};
   });
   assert.deepEqual(logic.noSpoilers,['practice','first-show']);
   assert.deepEqual(logic.practice,['done','open']);
   assert.equal(logic.crewBefore,'open');assert.equal(logic.first,'done');
   assert.equal(logic.repeatBefore,'open');assert.equal(logic.repeat,'done');
   assert.equal(logic.roadBefore,'open');assert.equal(logic.coastOnly,'open');assert.equal(logic.road,'done');
   assert.equal(logic.beforeReplay,logic.afterReplay);
   assert.ok(logic.photo[0]>logic.beforeReplay && logic.photo[1]<250);
   assert.ok(logic.video[0]>logic.photo[0] && logic.video[1]>=250);
   assert.deepEqual(logic.merch,[3,130]);assert.deepEqual(logic.repeatMerch,[3,130]);
   assert.equal(logic.invitedOnly,'open');assert.equal(logic.won,'done');assert.equal(logic.history,'done');assert.ok(logic.valid);
   await p.locator('#notebookBtn').click();
   const goals=p.locator('.career-goals');
   await goals.locator('summary').click();
   assert.match(await goals.locator('[data-goal="road"]').innerText(),/Done/);
   assert.match(await goals.locator('[data-goal="merch"]').innerText(),/3 \/ 3/);
   assert.ok(await goals.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
   const numbers=await p.evaluate(()=>loadSave().careerNumbers);
   assert.deepEqual(numbers,{followers:logic.video[0],bestVideo:logic.video[1],shirts:3});
   await p.reload();await p.getByRole('button',{name:'Career recap',exact:true}).click();
   await goals.locator('summary').click();
   assert.match(await goals.locator('[data-goal="belt"]').innerText(),/Done/);
   assert.deepEqual(errors,[]);
   await p.close();console.log(width+'×'+height+': worked shows, promotions, socials, shirts, title and portable save goals verified');
  }
 } finally {await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
