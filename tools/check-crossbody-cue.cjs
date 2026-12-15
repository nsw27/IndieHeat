const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const source=html.slice(html.indexOf('function crossbodyJudgment('),html.indexOf('function runHotTag('));
assert.match(html,/const CHALLENGE_PANEL = '\.crossbody-beat/);
const create=new Function(`
class Element {
  constructor(tag){ this.tag=tag; this.isConnected=true; this.dataset={}; this.nodes=new Map(); this.children=[];
    this.style={setProperty(){}}; }
  setAttribute(){}
  querySelector(k){ if(!this.nodes.has(k))this.nodes.set(k,new Element(k)); return this.nodes.get(k); }
  append(...items){this.children.push(...items);}
  replaceChildren(...items){this.children=items;}
  scrollIntoView(){}
  focus(){}
}
let now=0, challengePausedAt=null;
const document={hidden:false,createElement:tag=>new Element(tag)};
const jobs=[], $=()=>({open:false}), FAST=true;
const matchMedia=()=>({matches:false});
const artworkURL=x=>x, arenaRoomImage=x=>x, opponentArtwork=x=>x;
const challengeNow=()=>now;
const playCues=()=>{};
const delayChallenge=(el,fn,ms)=>{const job={due:now+ms,fn};jobs.push(job);return job;};
const cancelChallengeJob=job=>{if(job)job.off=true;};
function at(t){
  jobs.sort((a,b)=>a.due-b.due);
  for(const j of jobs) { if(!j.off&&j.due<=t){now=j.due;j.off=true;j.fn();} }
  now=t;
}
`+source+`
return {
  start(){
    const box=new Element('box'), result=[], cancel=[];
    runCrossbodyCue(box,{opp:'Damian'},q=>result.push(q),()=>cancel.push(true));
    const panel=box.children[0], [hit,back]=panel.children[0].children;
    return {at,panel,hit,back,result,cancel,pause(on){challengePausedAt=on?0:null;}};
  },crossbodyJudgment
};
`);
const setup=()=>create().start();
const ready=setup();
ready.hit.onclick();
assert.equal(ready.panel.dataset.pose,'waiting');
assert.equal(ready.back.hidden,true);
ready.at(460);
assert.equal(ready.panel.dataset.pose,'turn');
assert.equal(ready.panel.querySelector('.crossbody-pop').textContent,'NOW!');
ready.pause(true);ready.hit.onclick();assert.equal(ready.panel.dataset.pose,'turn','Paused input must do nothing');
ready.pause(false);ready.hit.onclick();ready.at(535);assert.deepEqual(ready.result,['hit']);
ready.at(2200);assert.equal(ready.result.length,1);
const early=setup();early.hit.onclick();early.at(250);early.hit.onclick();early.at(1800);
assert.deepEqual(early.result,['early']);
const late=setup();late.hit.onclick();late.at(1535);assert.deepEqual(late.result,['late']);
const returned=setup();returned.back.onclick();assert.deepEqual(returned.cancel,[true]);assert.deepEqual(returned.result,[]);
assert.equal(create().crossbodyJudgment(460,1000,1459),'hit');
assert.equal(create().crossbodyJudgment(460,1000,1460),'late');
console.log('Crossbody: in-ring turn cue, go-back, pause, early press, clean leap, exact deadline and timeout passed.');
