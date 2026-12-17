const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=new URL(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')));
url.searchParams.set('fast','1');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url.href,{waitUntil:'domcontentloaded'});
  const trade=await p.evaluate(()=>{
   const verify=circuit=>{
    s=freshState(); Object.assign(s,{mon:150,bod:70,monthN:2,injuries:{back:7,elbow:2}});
    s.mo={n:2,stage:3,cal:[{},{show:'first'},{},{}],offers:[],played:1};
    if(circuit)s.circuit={season:12,wrestler:'cal'};
    const carried={};
    const quote=k=>circuit?circuitWeekPreview(k,0,1,carried):storyWeekPreview(k,0,1,carried);
    const physio=genGap('physio',0)[0],rest=genGap('rest',0)[0];
    const quoteText=quote('physio').d;
    return {physio:physio.e,paid:physio.injuryRecovery,rest:rest.injuryRecovery,quoteText};
   };
   const report=[verify(false),verify(true)];
   s.injuries={head:8,back:4};report.push(physioAvailable(s));
   return report;
  });
  for(const t of trade.slice(0,2)){
   assert.deepEqual(t.physio,{mon:-45,bod:3});assert.deepEqual(t.paid,{back:4});
   assert.deepEqual(t.rest,{back:1,elbow:2});assert.match(t.quoteText,/7 → 3.*Rest: 7 → 6/);
  }
  assert.equal(trade[2],false,'No paid shortcut around a head injury');
  const cast=await p.evaluate(()=>{
   const names=[];
   for(let i=0;i<12;i++){
    s=freshState();
    Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3),monthN:2,mon:185,bod:74});
    s.mo={n:2,stage:3,cal:[{show:'third'},{},{},{}],played:1,picked:['third'],
      offers:[{id:'third',v:'pcyc',w:0,name:'A kid’s birthday party',carny:'party',rematch:{opp:'Rocco Steel',plan:'plain'}}]};
    const match=genShow(0).find(beat=>beat.bout?.b.carny==='party')?.bout;
    names.push(match?.opp);
   }
   return names;
  });
  assert.ok(cast.every(x=>['Damian','Shane Danger','Lucky Lachlan'].includes(x)),JSON.stringify(cast));
  await p.evaluate(()=>{
   s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:3,scene:story.findIndex(sc=>sc.stage===3)});
   const it=makeBout({opp:'Damian',caller:'showboat',finish:'win',venue:'pcyc',ctx:{loc:'Birthday',bg:'partyLawn'}});
   Object.assign(it.b,{carny:'party',phase:0,heat:2,wind:4,trust:2,format:'sprint',ring:'tight',sixBeat:true,bushidoGear:true});
   s.q=[it];s.qi=0;show();finishTyping();
   window.testChops=[];
   playCues=(names)=>{if(names.includes('strike'))window.testChops.push(performance.now());};
   document.querySelector('.match-call-pages').reveal(document.querySelector('button[data-move=party-chop]'));
  });
  await p.locator('.move-slide-confirm').click();
  await p.waitForFunction(()=>document.querySelector('#birthdayPlayerSetup').getAttribute('href')?.includes('bushido-chop')&&
    document.querySelector('#birthdayKidChop').getAttribute('href')?.includes('kid-chop-v2'));
  await p.waitForFunction(()=>window.testChops.length===3);
  const times=await p.evaluate(()=>window.testChops);
  assert.ok(times.slice(1).every((t,i)=>t-times[i]>210 && t-times[i]<490),'Three separate impacts');
  assert.deepEqual(errors,[]);
  console.log('Story and Circuit rest/physio outcomes, family-only booking pool, staged player sprite and three impact cues passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
