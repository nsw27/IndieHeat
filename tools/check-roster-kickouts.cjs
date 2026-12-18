const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const ctx=vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname,'../bout.js'),'utf8')+
  '\nA={startBout,boutOptions,matchChoiceReadout,wrestleBeat,kickoutProfile,nextBoutPhase};',ctx);
const A=ctx.A;
const styles={
 bushido:'technical',merc:'power',cal:'power',shane:'ropes',tex:'technical',cleric:'power',robby:'show',
 damian:'ropes',crimson:'technical',nate:'technical',rocco:'power',lucky:'show',connor:'ropes',
 duke:'power',bull:'power',accountant:'technical',clean:'technical',leroy:'ropes',gabe:'technical'
};
for(const [fighter,kind] of Object.entries(styles))for(const move of ['ground-press-cover','take-two']){
 const b={...A.startBout({body:90,caller:'veteran',finish:'loss'}),phase:move==='take-two'?4:2,
  sixBeat:true,format:'feature',wind:5,trust:2,heat:1,position:'centre',kickoutOpponent:fighter,
  ring:'standard',...(move==='ground-press-cover'?{groundDrop:'open',groundDropEnabled:true}:{})};
 const forecast=A.matchChoiceReadout(b,move);
 assert.ok(forecast.next, fighter+' '+move);
 const wind=5-(move==='take-two'?3:1)-Number(kind==='power');
 const trust=2-Number(move==='ground-press-cover')+Number(kind==='technical');
 assert.equal(A.wrestleBeat(b,move,{random:()=>.99}),true);
 assert.deepEqual([b.last.kickoutStyle,b.position,b.finish,b.last.result,b.wind,b.trust,A.nextBoutPhase(b)],
  [kind,kind==='ropes'?'ropes':'centre','loss',null,wind,trust,3],fighter+' '+move);
}
const tired={...A.startBout({body:75,caller:'veteran',finish:'win'}),phase:3,
 sixBeat:true,format:'feature',wind:0,trust:3,heat:6,position:'ropes',ring:'standard'};
assert.ok(A.boutOptions(tired).some(([key])=>key==='centre-cover'));
assert.equal(A.wrestleBeat(tired,'centre-cover'),true);
assert.deepEqual([tired.wind,tired.heat,tired.wear,tired.position,tired.last.holdPhase],[0,5,0,'centre',true]);
console.log('38 named Story/Circuit kick-out rehearsals; forecast and booked winner preserved.');

if(process.env.GAME_URL)(async()=>{
 const {chromium}=require('playwright');
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const [width,height] of [[1366,768],[1280,480]]){
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
  const samples=await page.evaluate(()=>{
   const rows=[];
   for(const name of Object.keys(KAYFABE_CAST))for(const rule of ['standard','cage','injured']){
    const player=['bushido','leroy'].includes(name)?'cal':'bushido';
    const fresh=newKayfabe(player,1);kayfabeAngle(fresh,'focus');kayfabeBell(fresh);
    fresh.active.opponent=name;fresh.active.rule=rule==='cage'?'cage':'standard';
    Object.assign(fresh,{position:'centre',momentum:2,other:2,wind:4,rivalResolve:1,holds:2});
    if(rule==='injured')fresh.theirDamage.legs=2;
    const preview=kayfabeMovePreview(fresh,'pin');
    if(!kayfabeCall(fresh,'pin'))throw Error(name+' pin not playable');
    rows.push({name,rule,preview,visual:fresh.lastVisual,kind:kayfabeKickoutProfile(fresh).kind,holds:fresh.holds,
      ready:kayfabeCanCover(fresh),turn:kayfabeTell(fresh),position:fresh.position,
      moves:kayfabeChoices(fresh),phase:fresh.phase,spent:fresh.rivalResolve});
   }
   return rows;
  });
  for(const {name,rule,preview,visual,kind,holds,ready,turn,position,moves,phase,spent} of samples){
   const want=rule!=='standard'&&styles[name]==='ropes'?'neutral':styles[name];
   assert.equal(kind,want,name+' '+rule);assert.equal(visual,'kickout');assert.equal(phase,'match');assert.equal(spent,0);
   assert.ok(moves.length>=2,name+' has more than one way to respond');
   if(kind==='ropes'){assert.equal(position,'ropes');assert.ok(moves.includes('centre'));}
   if(kind==='power'){assert.equal(turn,'rush');assert.equal(ready,false);assert.ok(moves.includes('counter'));}
   if(kind==='technical'){assert.equal(ready,false);assert.equal(holds,0);assert.ok(moves.includes('hold'));if(rule!=='cage')assert.ok(preview.effects.some(e=>e.text==='Submission setup broken'));}
   if(kind==='show'){assert.equal(turn,'pose');assert.ok(moves.includes('pin'));}
  }
  for(const [opponent,style,follow] of [['damian','ropes','centre'],['merc','power','counter'],['nate','technical','hold'],['lucky','show','pin']]){
   await page.evaluate(opponent=>{
    openKayfabe();kayfabeRun=newKayfabe('cal',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    kayfabeRun.active.opponent=opponent;Object.assign(kayfabeRun,{position:'centre',momentum:2,other:2,wind:4,rivalResolve:1,holds:2});
    renderKayfabe();
   },opponent);
   await page.locator('#ktvControls [data-move=pin]').click();
   await page.locator('.ktv-board[data-rival-kickout="'+style+'"][data-hit-count="2"]').waitFor({state:'attached'});
   await page.locator('#ktvControls [data-move='+follow+']:enabled').waitFor();
   const box=await page.locator('#ktvControls [data-move='+follow+']').boundingBox();
   assert.ok(box.x>=0 && box.y>=0 && box.y+box.height<=height+1 && box.x+box.width<=width+1,JSON.stringify(box));
  }
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+'×'+height+': '+samples.length+' roster/rules predictions; four follow-ups played in the visible deck.');
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
