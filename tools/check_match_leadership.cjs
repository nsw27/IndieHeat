// Play both new leadership paths in the browser, including save/resume during a hold.
const assert = require('node:assert/strict');
const {chromium} = require('playwright');
const url = process.env.GAME_URL || 'http://127.0.0.1:8768/';
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try {
    for(const viewport of [{width:390,height:844},{width:1366,height:768}]){
      const page=await browser.newPage({viewport,reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto(url);
      const read=async()=>{await page.evaluate(()=>finishTyping());return page.locator('#dialogue').textContent();};
      const press=name=>page.getByRole('button',{name,exact:typeof name==='string'}).click();
      const bits=()=>page.evaluate(()=>{
        const {b}=s.q[s.qi];
        return {phase:b.phase,cued:!!b.heelCued,support:b.heelSupport,heat:b.heat,lost:b.rookieReset,
          held:b.last?.holdPhase,result:b.last?.result,mentor:!!b.faceCoach};
      });
      async function seed(kind) {
        await page.evaluate(kind=>{
          s=freshState();s.name='Logan West';s.ringName='High Tide';s.babyfaceNamed=true;s.mon=240;s.rp=35;s.f.heelCurious=true;
          s.scene=story.findIndex(sc=>sc.stage===4);s.stageSeen=4;s.step=0;
          const rookie=kind==='rookie';
          const venue=rookie?'widebay':'av';
          const offer={id:'local',v:venue,name:rookie?'Coastal League Wrestling':'Framehouse',w:0,
            ...(rookie ? {reply:'rookie-live'}:{})};
          s.monthN=1;s.mode='month';
          s.mo={n:1,stage:4,offers:[offer],picked:['local'],cal:[{gap:null,show:'local'},{gap:null,show:null},{gap:null,show:null},{gap:null,show:null}],wk:0,played:0};
          const ctx={loc:offer.name,place:'Saturday',bg:'backstage'};
          if(kind==='return') {s.mercName='Night Shift';s.f.heelRegular=true;}
          s.q=[rookie ? {t:'show',w:0} : {t:'duty',v:venue,opp:'Tex Wilde',vague:false,w:0,ctx}];
          s.qi=0;updateBars(null);buildTimeline();show();
        },kind);
      }
      const next=async(label='Next exchange')=>{await read();await press(label);};
      const move=async(label,nextLabel='Next exchange')=>{await read();await press(label);await next(nextLabel);};

      await seed('character');
      await read();await press(/Work the crowd as a heel/);
      assert.equal(await page.locator('#nameIn').inputValue(),'');
      await page.locator('#nameIn').fill('Night Shift');
      await page.locator('#beginBtn').click();
      await next('Continue');
      assert.equal(await page.locator('#boutSteps .bout-step').count(),6);
      assert.match(await read(),/calling the match/);
      await move(/Pull the handshake/);assert.equal((await bits()).phase,1);
      await move(/Take a cheap shot where/);assert.equal((await bits()).phase,5);
      await move(/Leave them a gap/);assert.equal((await bits()).phase,6);
      await move(/buy a breath/);assert.equal((await bits()).phase,2);
      await read();await press(/Hold for one beat/);
      const before=await bits();
      assert.deepEqual([before.phase,before.held,before.cued,before.support],[2,true,false,3]);
      await page.reload();await press('Continue');
      assert.equal((await bits()).held,true);
      await next('Make the comeback call');
      assert.equal((await bits()).phase,2);
      assert.equal(await page.getByRole('button',{name:/Hold for one beat/}).count(),0);
      await move(/Call a simple comeback/);
      assert.deepEqual([(await bits()).phase,(await bits()).cued],[3,true]);
      await read();await press(/Set up their finishing move and let them pin you|Call a simple cover/);
      assert.equal((await bits()).result.won,false);
      await next('Through the curtain');
      assert.match(await read(),/booker asks if you’ll bring the hood/);

      await seed('return');await read();await press(/Bring back the heel act/);await next('Continue');
      assert.equal(await page.locator('#boutSteps .bout-step').count(),7);
      await move(/Call a clean escape/);await move(/Take the wrist and slow/);
      await move(/Let them get close/);await move(/Cut them off where/);
      assert.equal((await bits()).support,4);
      const loud=(await bits()).heat;
      await move(/Hold for one beat/,'Make the comeback call');
      assert.deepEqual([(await bits()).support,(await bits()).heat],[3,loud-1]);
      await move(/Call the running comeback/);
      assert.equal((await bits()).phase,4);
      assert.equal(await page.getByRole('button',{name:/take the near fall for yourself/i}).count(),0);
      await move(/Tell the referee you’re ready/);
      assert.equal((await bits()).phase,3);

      await seed('rookie');await read();
      assert.equal(await page.getByRole('button',{name:/Walk the rookie through/}).count(),1);
      await press(/Check the ring and watch/);await next('Continue');
      assert.equal((await bits()).mentor,true);
      await move(/Lock up and work the hold/);
      await read();await press(/Call the full sequence/);
      assert.deepEqual([(await bits()).phase,(await bits()).lost,(await bits()).held],[1,'lost',true]);
      await page.reload();await press('Continue');await next('Get him back on track');
      await move(/Go back to the hold and give/);
      assert.deepEqual([(await bits()).phase,(await bits()).lost],[5,'recovered']);
      await move(/Reach for the ropes and quietly/);await move(/Take their cutoff/);
      await move(/Call a simple comeback the rookie can follow/);
      assert.equal((await bits()).phase,4);
      await seed('rookie');await read();await press(/Walk the rookie through/);
      assert.match(await read(),/three calls/);
      await next('Continue');await move(/Lock up and work the hold/);
      await move(/Call the full sequence/);
      assert.deepEqual([(await bits()).phase,(await bits()).lost],[5,undefined]);
      assert.deepEqual(errors,[]);
      console.log(viewport.width+'×'+viewport.height+': heel pacing, saved waits, crowd timing, booked finish, and babyface rookie resets passed.');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
