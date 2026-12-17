const assert = require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
try {
for(const [width,height] of [[1024,576],[1366,768]]) {
 const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
 const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto(process.env.GAME_URL||require('node:url').pathToFileURL(require('node:path').resolve(__dirname,'../index.html')).href);
 await p.evaluate(()=>{
   window.seedDesk=()=>{
    s=freshState();Object.assign(s,{name:'Alex',scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,monthN:2,mode:'month'});
    s.mo={n:2,wk:0,stage:3,offers:[],picked:[],played:0,cal:[{},{},{},{}]};
    buildTimeline();
   };
 });
 for(const scene of ['board','circuit','week','wage','bills','depart','pay']) {
   await p.evaluate((scene)=>{
    seedDesk();
    let ctx={loc:'Your Week',place:'First week',bg:'home'};
    if(scene==='board'||scene==='circuit'){
     if(scene==='circuit')startCircuitRun('Alex');
     else openMonth();
     s.mo.offers=[{id:'hall',v:'awf',w:0,name:VENUES.awf.name,flav:'An opening in the local hall.'},{id:'coast',v:'widebay',w:1,name:VENUES.widebay.name,flav:'A card on the other side of town.'}];s.mo.picked=[];s.mode='board';show();
    } else {
      const kinds={wage:{kind:'wage',amt:65},bills:{kind:'bills'},pay:{kind:'env',paySlip:{v:'widebay',promised:50,gross:30,withheld:0}}};
      const item=scene==='depart'?{t:'call',w:0,fare:20,bout:makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx}),ctx}:scene==='week'?{t:'gap',w:0,ctx}:{t:'res',ctx,w:0,head:scene==='wage'?'A shift pays':'The envelope',txt:'The booker paid you after pack-down. You put enough aside to cover fuel and headed home without waiting for the last match.',e:{mon:scene==='bills'?-65:30},...kinds[scene]};
      s.q=[item];s.qi=0;show();
    }
    finishTyping();
   },scene);
   await p.waitForTimeout(120);
   const selector=['board','circuit'].includes(scene)?'#lockBtn':scene==='week'?'#acts button:not(:disabled)':scene==='depart'?'#choices button.choice-btn':'#choices [data-primary=cont]';
   const rect=await p.locator(selector).first().boundingBox();
   assert.ok(rect && rect.y+rect.height<=height+1 && rect.x+rect.width<=width, JSON.stringify({scene,width,height,rect}));
   console.log(width+'×'+height+': '+scene+' action visible');
 }
 assert.deepEqual(errs,[]);
 await p.close();
}
} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
