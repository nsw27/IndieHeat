const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {resolve}=require('node:path');
const source=fs.readFileSync(resolve(__dirname,'../index.html'),'utf8');
class El {
 constructor(tag='div'){this.tag=tag;this.dataset={};this.attrs={};this.style={setProperty(){}};this.children=[];this.isConnected=true;this.hidden=false;this.slots=new Map();}
 append(...es){this.children.push(...es);}
 replaceChildren(...es){for(const e of this.children) e.isConnected=false;this.children=es;}
 querySelector(s){const direct=this.children.find(x=>x.tag===s);if(direct)return direct;if(!this.slots.has(s))this.slots.set(s,new El(s));return this.slots.get(s);}
 querySelectorAll(s){return this.children.filter(e=>e.tag===s);}
 focus(){} scrollIntoView(){}
 removeAttribute(k){delete this.attrs[k];} setAttribute(k,v){this.attrs[k]=v;} getAttribute(k){return k==='src'?this.src:this.attrs[k];}
 toggleAttribute(k,t){this.attrs[k]=t;}
 set textContent(t){this.t=t;} get textContent(){return (this.t||'')+this.children.map(e=>e.textContent).join(' ');}
}
let time=0, jobs=[];
const c=vm.createContext({s:{},FAST:false,document:{hidden:false,createElement:t=>new El(t)},Image:class{},
 challengePausedAt:null,$:()=>({open:false}),activeRingBilling:()=> 'Bushido',artworkURL:p=>p,
 playCues:()=>{},challengeNow:()=>time,tagTeamArt:()=>({oppLegal:'opponent.webp'}),
 delayChallenge:(el,f,ms)=>{const job={due:time+ms,f,el};jobs.push(job);return job;},
 cancelChallengeJob:job=>{if(job)job.cancel=true;}});
vm.runInContext(fs.readFileSync(resolve(__dirname,'../bout.js'),'utf8')+
 source.slice(source.indexOf('function hasBushidoMatchArt('),source.indexOf('/* Comeback clap'))+
 '\napi={startBout,startTag,runHotTag,wrestleBeat,boutOptions,nextBoutPhase,matchChoiceReadout,hotTagApproaches};',c);
const api=c.api, arr=[];
function run(outcome){
 time=0;jobs=[];
 const b=api.startBout({body:80,finish:'win',caller:'veteran'});Object.assign(b,{phase:2,wind:4,heat:2,trust:3,pinRoll:60,sixBeat:true});
 api.startTag(b,3,outcome==='averted'?'none':'signal');
 if(outcome==='capped')b.heat=5;
 const box=new El();
 function tick(to){while(true){jobs.sort((a,b)=>a.due-b.due);if(!jobs[0]||jobs[0].due>to)break;const j=jobs.shift();time=j.due;if(!j.cancel&&j.el.isConnected)j.f();}time=to;}
 let n=0;function report(route){assert.equal(++n,1);assert.ok(api.wrestleBeat(b,'pair-hot',{delivery:{kind:'hot-tag',route}}));arr.push({outcome,stage:'result',heat:b.heat,wind:b.wind,wear:b.wear,sync:b.tag.sync,legal:b.tag.legal,text:b.last.text});}
 api.runHotTag(box,{b},report,()=>{});
 const panel=box.children[0], options=panel.querySelector('.hot-tag-options');
 function read(){arr.push({outcome,stage:panel.dataset.stage,palm:panel.dataset.palm,heat:b.heat,wind:b.wind,text:panel.querySelector('.hot-tag-read p').textContent,opts:options.children.filter(e=>e.tag==='button').map(btn=>({label:btn.children[0].textContent,all:btn.textContent})),signal:panel.querySelector('.hot-tag-sign').textContent});}
 read();
 assert.deepEqual(options.children.map(e=>e.children[0].textContent),['Plain tag','Timed tag','Back to match choices']);
 if(outcome==='capped'){
   assert.equal(options.children[1].disabled,true);
   assert.match(panel.querySelector('.hot-tag-read p').textContent,/Timed tag unavailable/);
   assert.doesNotMatch(panel.querySelector('.hot-tag-read p').textContent,/bigger cheer/);
   return;
 }
 if(outcome==='direct'||outcome==='averted'){
   options.children[0].onclick();read();tick(610);
   assert.equal(b.heat,outcome==='direct'?4:2);assert.equal(b.wind,4);
 }else{
   assert.match(options.children[1].textContent,/Miss: 0 Crowd · −1 Your Stamina · −2 Body/);
   options.children[1].onclick();read();
   const tag=options.children[0];
   assert.equal(tag.children[0].textContent,'Tag (wait for palm up)');
   assert.equal(panel.dataset.palm,'down');
   if(outcome==='early'){
     tick(500);tag.onclick();tag.onclick();read();
     assert.equal(panel.dataset.stage,'blocked');
     assert.match(panel.querySelector('.hot-tag-sign').textContent,/TOO EARLY/);
     tick(1500);
     assert.equal(b.heat,2);assert.equal(b.wind,3);assert.equal(b.wear,2);
   }else{
     tick(950);read();
     assert.equal(panel.dataset.palm,'up');assert.equal(tag.children[0].textContent,'TAG NOW!');
     assert.equal(options.children.filter(b=>b.tag==='button').length,1);
     if(outcome==='lunge'){
       tick(3200);tag.onclick();tag.onclick();read();tick(3780);
       assert.equal(b.heat,5);assert.equal(b.wind,3);assert.equal(b.wear,1);
     }else{
       tick(3751);read();tick(4705);
       assert.equal(b.heat,2);assert.equal(b.wind,3);assert.equal(b.wear,2);
       assert.match(arr.at(-2).text,/Robby still gets in/);
       assert.match(arr.at(-2).signal,/TOO LATE/);
     }
   }
 }
 assert.equal(b.tag.legal,'johnny');assert.equal(b.tag.sync,4);assert.equal(n,1);
}
for(const s of ['direct','early','lunge','miss','averted','capped'])run(s);
function incoming(route,move,opts={}){
 const b=api.startBout({body:80,finish:'loss',caller:'veteran'});
 Object.assign(b,{phase:2,wind:4,heat:2,trust:3,pinRoll:60,sixBeat:true,...opts});
 api.startTag(b,3,'signal'); b.tag.legal='johnny';
 assert.ok(api.wrestleBeat(b,'pair-hot',{delivery:{kind:'hot-tag',route}}));
 assert.equal(b.tag.legal,'you');
 if(route==='blocked'||b.careerAccess?.restricted){
   assert.equal(b.tag.hotRun,undefined);
   assert.equal(api.nextBoutPhase(b),3);
   return;
 }
 assert.equal(b.tag.hotRun,'ready');assert.equal(api.nextBoutPhase(b),2);
 assert.match(b.last.text,/clothesline/);assert.equal(b.last.result,null);
 assert.equal(api.wrestleBeat(b,move),false,'Cannot spend the comeback before advancing');
 b.last=null;
 assert.deepEqual(Array.from(api.boutOptions(b),x=>x[0]),['pair-hot-kick','pair-hot-drag','pair-hot-screen']);
 const read=api.matchChoiceReadout(b,move);
 assert.equal(read.body.max,move==='pair-hot-kick'?1:0);
 assert.ok(api.wrestleBeat(b,move));assert.equal(b.last.result,null);
 assert.equal(b.heat,move==='pair-hot-screen'?3:6);
 assert.equal(b.wind,move==='pair-hot-kick'?2:move==='pair-hot-screen'?5:4);
 if(move==='pair-hot-screen'){assert.equal(b.tag.wind,4);assert.equal(b.tag.lane,true);assert.equal(b.tag.legal,'you');}
 assert.equal(b.wear,move==='pair-hot-kick'?1:0);
 assert.equal(b.tag.hotRun,undefined);
 assert.equal(api.nextBoutPhase(b),3);
 b.last=null;b.phase=3;assert.ok(api.wrestleBeat(b,'pair-simple'));
 assert.equal(b.last.result.won,false,'The booked loss is unchanged');
}
incoming('direct','pair-hot-kick');
incoming('lunge','pair-hot-drag');
incoming('direct','pair-hot-screen');
incoming('blocked','pair-hot-kick');
incoming('direct','pair-hot-kick',{careerAccess:{restricted:true}});
for(const [legal,mask,gear,expected,circuit] of [
  ['you',false,true,'hot-tag-bushido-out'],['johnny',false,true,'hot-tag-bushido-in'],
  ['you',false,false,'hot-tag'],['johnny',true,true,'hot-tag'],
  ['you',false,true,'hot-tag',true]
]){
  time=0;jobs=[];
  c.s={babyfaceNamed:true,circuit};
  const b=api.startBout({body:80,finish:'win',caller:'veteran'});
  Object.assign(b,{phase:2,wind:4,heat:2,trust:3,mask,bushidoGear:gear});
  api.startTag(b,3,'signal');b.tag.legal=legal;
  const box=new El();api.runHotTag(box,{b},()=>{},()=>{});
  const panel=box.children[0], art=panel.querySelector('.hot-tag-comic'), options=panel.querySelector('.hot-tag-options');
  assert.ok(art.src.endsWith('/'+expected+'-wait.webp'));
  options.children[1].onclick();
  const cue=jobs.find(job=>job.due===950);
  assert.ok(cue);time=950;cue.f();
  assert.ok(art.src.endsWith('/'+expected+'.webp'));
}
const route=api.startBout({body:80,finish:'loss',caller:'veteran'});
Object.assign(route,{phase:0,wind:4,heat:2,trust:3,sixBeat:true});
api.startTag(route,3,'signal');
assert.ok(api.wrestleBeat(route,'pair-johnny'));
route.phase=api.nextBoutPhase(route);route.last=null;
assert.match(api.boutOptions(route).find(row=>row[0]==='pair-wait')[1],/your hot tag/);
assert.ok(api.wrestleBeat(route,'pair-wait'));assert.equal(route.tag.legal,'johnny');
route.phase=api.nextBoutPhase(route);route.last=null;
for(const [phase,move] of [[5,'pair-hope-signal'],[6,'pair-cutoff-ground']]){
  assert.equal(route.phase,phase);assert.ok(api.wrestleBeat(route,move));
  route.phase=api.nextBoutPhase(route);route.last=null;
}
assert.equal(route.phase,2);
assert.match(api.boutOptions(route).find(row=>row[0]==='pair-hot')[1],/Take the hot tag from Robby/);
const weak=api.startBout({body:80,finish:'win',caller:'veteran'});
Object.assign(weak,{phase:2,wind:1,heat:3,sixBeat:true});
api.startTag(weak,3,'signal');
weak.tag.hotRun='ready';
assert.deepEqual(Array.from(api.boutOptions(weak),x=>x[0]),['pair-hot-drag','pair-hot-screen']);
weak.tag.wind=0;assert.deepEqual(Array.from(api.boutOptions(weak),x=>x[0]),['pair-hot-drag']);
assert.match(source,/pair-hot' && b\?\.tag\?\.hotRun==='ready' && motion==='tag'\) return 'clothesline'/);
assert.match(source,/pair-hot-kick'\) return 'dropkick'/);
if(process.argv.includes('--trace'))process.stdout.write(JSON.stringify(arr,null,2));
else console.log('Plain tag, ref looking away, early input, one-press timed tag, miss, full-Crowd lock and the incoming Bushido comeback passed.');
