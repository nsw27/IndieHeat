const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
async function seed(page,kind){
 await page.evaluate(kind=>{
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  s=freshState();
  const scene=story.findIndex(sc=>sc.stage===5);
  Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene,stageSeen:5,
    mode:'month',monthN:4,mon:185,bod:74,sk:9,rp:34,ca:14});
  s.f.sheetLesson=true;s.f.publicMatchWorked=true;s.f.paidInRing=true;s.known={tnt:true,awf:true,bcw:true};
  s.owed={widebay:10};
  const ctx={loc:'Redgum',place:'Before the bell',bg:'show'};
  const home={loc:'Your Week',place:'First week',bg:'home'};
  const offers=[{id:'first',v:'pcyc',name:'Showground Carnival Cup',carny:'carnival',w:0},{id:'second',v:'bcw',name:'Redgum Hall',w:1},
   {id:'third',v:'widebay',name:'Ternhaven weekend card',w:2}];
  s.mo={n:4,wk:0,stage:5,offers,picked:['first'],played:1,cal:[{show:'first'},{},{},{}]};
  busy=false;stopTyping();showScreen('play');resetPlayUI();buildTimeline();updateBars();
  const queue=(...items)=>{s.q=items;s.qi=0;renderQ();finishTyping();};
  const bout=(tag=false)=>{
   const it=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',w:0,ctx});
   Object.assign(it.b,{format:'feature',position:'centre',wind:4,heat:3,trust:3});
   if(tag){startTag(it.b,3,'steady');it.b.phase=2;it.b.tag.wind=4;}
   return it;
  };
  switch(kind){
   case 'gap':queue({t:'gap',w:0,ctx:home});return;
   case 'call':queue({t:'call',w:0,ctx,bout:bout(),fare:0});return;
   case 'bout':queue(bout());return;
   case 'tag':queue(bout(true));return;
   case 'kay-match':openKayfabe();kayfabeRun=newKayfabe('bushido',1);
    kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);renderKayfabe();return;
  }
 },kind);
}
(async()=>{
 const sizes=process.env.ISSUE_SIZE?[process.env.ISSUE_SIZE.split('x').map(Number)]:[[1366,768],[1280,720],[1024,576],[1280,480],[390,844]];
 const url=(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast';
 for(const [width,height] of sizes){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 // Test HUD geometry and values without decoding unrelated venue artwork.
 await p.route(/\/assets\//,r=>r.abort());
 await p.goto(url);
 const on=async selector=>{const loc=p.locator(selector);assert(await loc.isVisible(),selector); const b=await loc.boundingBox();assert(b.y+b.height<=height+1,JSON.stringify({selector,b}));return loc};
 await seed(p,'gap');
 assert.equal(await (await on('.week-brief-body meter')).evaluate(el=>el.value),5);
 await p.evaluate(()=>{
  s.circuit={wrestler:'bushido',path:'craft',seed:1,worked:[],season:CIRCUIT_MONTHS};buildTimeline();
  renderQ();finishTyping();
 });
 assert.equal(await (await on('.week-stamina-heading meter')).evaluate(el=>el.value),5);
 await seed(p,'call');
 assert.equal(await (await on('.running-order-stats .match-stamina-readout meter')).evaluate(el=>el.value),4);
 const match=await p.evaluate(()=>{
   const it=s.q[s.qi];it.bout.venue='country';it.bout.b.wind=6;it.bout.b.rideFuelRoll=50;
   const b={...it.bout.b,wind:showCallArrivalStamina(it)};
   const card=showCallChoiceRead(it,'check');
   applyShowCallPrep(b,'check');
   return {arrival:showCallArrivalStamina(it),card,bell:b.wind};
 });
 assert.equal(match.arrival,5); assert.equal(match.bell,6);
 assert(match.card.includes('+1 Starting Stamina'));
 await seed(p,'call');
 await p.evaluate(()=>{s.q[s.qi].fare=999;renderQ();finishTyping();}); 
 assert.equal(await (await on('.match-card-line .match-stamina-readout meter')).evaluate(el=>el.value),4);
 await seed(p,'bout');
 assert.match(await (await on('#boutWindLabel')).textContent(),/4\/6/);
 await seed(p,'tag');await on('#boutWindTitle');
 await seed(p,'kay-match');await on('.ktv-meter[data-meter=wind]');
 console.log(width,height,'Story and Circuit planner, running order, arrival preview, crew ride, singles, tag, Kayfabe pass');
 }finally{await browser.close()}
 }
})().catch(e=>{console.error(e);process.exit(1)});
