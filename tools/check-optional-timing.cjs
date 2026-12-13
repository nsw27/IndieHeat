const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
 for(const [width,height] of [[1366,768],[390,844],[360,640]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  const setup=()=>p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',bod:82,mon:250,monthN:4,
     stageSeen:5,scene:story.findIndex(x=>x.stage===5),mode:'month'});
   s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
  });
  const training=async k=>{
   await setup();
   const fee=await p.evaluate(()=>{
    s.mo.cal[0].gap='gym';
    s.q=genGap('gym',0);s.qi=0;show();finishTyping();save();
    if(!parseSave(readCareer(SAVE_KEY)))throw Error('Gym prompt save rejected');
    return RING_SESSION_FEE;
   });
   await p.locator('[data-training="'+k+'"]').click();
   if(k==='own') await p.getByRole('button',{name:'Continue without timing'}).click();
   await p.waitForFunction(()=>s.q[s.qi].t==='res');
   const result=await p.evaluate(()=>({e:s.q[s.qi].e,bumps:s.bumpCount,light:s.mo.cal[0].ringLight}));
   assert.equal(result.e.mon,-fee);
   return result;
  };
  const watch=await training('watch'); assert.equal(watch.bumps,0);assert.equal(watch.e.sk,1);assert.equal(watch.light,true);
  const own=await training('own');assert.equal(own.e.sk,2);assert.equal(own.e.bod,-1);assert.ok(own.bumps>=8);
  await setup();
  await p.evaluate(()=>{
   s.mo.cal[0].gap='promo';s.q=genGap('promo',0);s.qi=0;show();finishTyping();save();
   if(!parseSave(readCareer(SAVE_KEY)))throw Error('Promo prompt save rejected');
  });
  await p.getByRole('button',{name:/Keep it to one line/}).click();
  await p.getByRole('button',{name:'“Saturday. Be there.”'}).click();
  await p.getByRole('button',{name:'Continue without timing'}).click();
  await p.getByText(/Untimed delivery/).waitFor();
  await p.getByRole('button',{name:'Post the video'}).click();
  await p.waitForFunction(()=>s.q[s.qi].t==='res');
  await setup();
  const numbers=await p.evaluate(()=>{
   const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'Hall',place:'Ring',bg:'hall'},w:0});
   Object.assign(it.b,{phase:2,heat:3,wind:4,trust:3,position:'centre',format:'feature'});
   const runs=[null,{kind:'clap',quality:'perfect'}].map(delivery=>{
     const b=structuredClone(it.b);wrestleBeat(b,'flash',{delivery,random:()=>.99});
     return [b.heat,b.wind,b.trust,b.last.heatBefore,b.streak];
   });
   const finish=structuredClone(it.b);Object.assign(finish,{phase:3,heat:4});
   wrestleBeat(finish,'booked',{delivery:{kind:'timing',quality:'hit'},random:()=>.99});
   s.q=[it];s.qi=0;show();
   return {runs,finish:{won:finish.last.result.won,heat:finish.heat},breath:matchTimingKind(it.b,'breath')};
  });
  assert.equal(numbers.runs[1][0],numbers.runs[0][0]+1);
  assert.deepEqual(numbers.runs[1].slice(1),numbers.runs[0].slice(1));
  assert.deepEqual(numbers.finish,{won:false,heat:5});
  assert.equal(numbers.breath,'');
  const move=p.locator('[data-move="flash"]');await move.click();
  await p.getByRole('button',{name:'Ready',exact:true}).waitFor();
  assert.ok(await p.locator('#choices .untimed-choice').evaluate(btn=>{
    const visible=btn.closest('#choices').getBoundingClientRect(), box=btn.getBoundingClientRect();
    return box.bottom<=visible.bottom+1 && box.bottom<=innerHeight && box.top>=visible.top-1;
  }), 'Both clap responses fit without scrolling');

  await p.waitForTimeout(850);
  assert.ok(await p.getByRole('button',{name:'Ready',exact:true}).isEnabled(),'must not start before player is ready');
  await p.getByRole('button',{name:'Continue without timing'}).click();
  assert.equal(await p.evaluate(()=>s.q[s.qi].b.last.move),'flash');
  assert.deepEqual(errors,[]);
  console.log(width+'×'+height+': gym/promo save, untimed play, pause before clap and timing rewards passed');
  await p.close();
 }
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
