// Read the tell: the liberty's stiff shot as an optional minigame.
// Checks the payoff is small and disclosed, the booked finish never moves,
// and the panel plays (tuck on the real tell, flinch at the fake, skip).
const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[1366,768],[390,844]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const numbers=await p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',bod:82,mon:250,monthN:4,
      stageSeen:5,scene:story.findIndex(x=>x.stage===5),mode:'month'});
    s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
    const it=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'Hall',place:'Ring',bg:'hall'},w:0});
    Object.assign(it.b,{phase:1,heat:3,wind:4,trust:2,wear:0,position:'centre',format:'feature',liberty:true,sixBeat:true,regional:{},
      careerAccess:{body:true,crowd:true,rep:true,condition:84,restricted:false}});
    const run=(delivery,extra={})=>{const b=Object.assign(structuredClone(it.b),extra);wrestleBeat(b,'eat-stiff',{delivery,random:()=>.99});
      return {wear:b.wear,heat:b.heat,wind:b.wind,finish:b.finish,load:b.last.moveStrain||null,dealt:b.libertyDealt};};
    const kind=matchTimingKind(it.b,'eat-stiff'), fire=matchTimingKind(it.b,'fire-stiff');
    const rumble=structuredClone(it.b);Object.assign(rumble,{liberty:false,format:'rumble'});
    const after=structuredClone(it.b);after.libertyDealt=true;
    s.q=[it];s.qi=0;show();finishTyping();
    return {kind,fire,rumbleKind:matchTimingKind(rumble,'eat-stiff'),afterKind:matchTimingKind(after,'eat-stiff'),
      plain:run(null),hit:run({kind:'tuck',quality:'hit'}),flinch:run({kind:'tuck',quality:'flinch'}),
      early:run({kind:'tuck',quality:'early'}),untimed:run({kind:'tuck',quality:'untimed'})};
   });
   assert.equal(numbers.kind,'tuck');
   assert.equal(numbers.fire,'');
   assert.equal(numbers.rumbleKind,'tuck');
   assert.equal(numbers.afterKind,'','Only the first stiff shot is read');
   assert.equal(numbers.hit.wear,numbers.plain.wear-2,'Clean tuck saves 2 Body wear');
   assert.equal(numbers.hit.heat,numbers.plain.heat);
   assert.equal(numbers.flinch.heat,numbers.plain.heat-1,'Flinch costs 1 Crowd');
   assert.equal(numbers.flinch.wear,numbers.plain.wear);
   for(const k of ['early','untimed']) assert.deepEqual(numbers[k],numbers.plain,k+' changes nothing');
   for(const k of ['hit','flinch','early','untimed']) assert.equal(numbers[k].finish,numbers.plain.finish);
   if(numbers.plain.load) assert.ok(!numbers.hit.load || Object.values(numbers.hit.load)[0]<Object.values(numbers.plain.load)[0]);

   // The card discloses the deal before the player commits.
   const card=p.locator('[data-move="eat-stiff"]');
   await card.waitFor();
   assert.match(await card.innerText(),/read his tell[\s\S]*2 less Body[\s\S]*−1 Crowd/i);

   const play=async action=>{
    await p.evaluate(()=>{show();finishTyping();});
    await p.locator('[data-move="eat-stiff"]').click();
    const beat=p.locator('.tuck-beat');await beat.waitFor();
    assert.match(await beat.innerText(),/Clean tuck: 2 less Body lost/);
    if(action==='skip'){await p.getByRole('button',{name:'Continue without timing'}).click();}
    else {
     await p.getByRole('button',{name:'Square up'}).click();
     await p.waitForFunction(t=>document.querySelector('.tuck-beat')?.dataset.tell===t,action==='tuck'?'drop':'fake');
     await p.getByRole('button',{name:'Tuck your chin'}).click();
     if(width===1366&&action==='tuck') await p.screenshot({path:'/tmp/tuck-hit.png'});
    }
    await p.waitForFunction(()=>s.q[s.qi].b.last);
    const r=await p.evaluate(()=>{const b=s.q[s.qi].b;const out={wear:b.wear,heat:b.heat,text:b.last.text};
      b.last=null;b.phase=1;b.libertyDealt=false;b.wear=0;b.heat=3;b.wind=4;return out;});
    return r;
   };
   const tuck=await play('tuck'), flinch=await play('flinch'), skip=await play('skip');
   assert.equal(tuck.wear,numbers.hit.wear);assert.match(tuck.text,/tucked your chin/);
   assert.equal(flinch.heat,numbers.flinch.heat);assert.match(flinch.text,/flinched/);
   assert.equal(skip.wear,numbers.plain.wear);
   const overflow=await p.evaluate(()=>{show();finishTyping();return document.documentElement.scrollWidth>innerWidth+1;});
   assert.equal(overflow,false);
   assert.deepEqual(errors,[]);
   await p.close();
  }
  console.log('tuck read ok');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1);});
