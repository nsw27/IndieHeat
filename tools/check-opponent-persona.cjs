const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const read=path=>fs.readFileSync(resolve(__dirname,'..',path),'utf8');
const html=read('index.html');
const part=(a,z)=>{
 const start=html.indexOf(a),end=html.indexOf(z,start+a.length);
 assert.ok(start>=0 && end>start,a);
 return html.slice(start,end);
};
let reduced=false;
const timers=[],calls=[];
const nodes={'boutArt':{dataset:{}},oppGlow:{},vn:{classList:{contains:()=>true}}};
const c=vm.createContext({
 s:null,FAST:false,matchMedia:()=>({matches:reduced}),
 $:id=>nodes[id],artworkURL:p=>p,
 Image:class {constructor(){this.complete=true;this.naturalWidth=350;}},
 setRingOpponent:p=>calls.push(p),
 delayChallenge:(_,fn,ms)=>{const job={fn,ms,cleared:false};timers.push(job);return job;},
 cancelChallengeJob:j=>{j.cleared=true;},
 validComicPanels:()=>true,
 SHOW_CARDS:{country:{},pcyc:{},johnny:{}}, VENUES:{country:{},pcyc:{},johnny:{}}, ROUTINE_LINES:{}
});
vm.runInContext(read('bout.js')+part('const RING_PERSONA_POSES','// Held outcome shots')
  +part('function ringSpriteBeat','function resultIsHeelKick')
  +part('function shaneTurnStakes','function runShaneTurn')
  +part('function validBout(','function validState(')
  +';api={startBout,wrestleBeat,boutOptions,boutCue,nextBoutPhase,validBout,ringPersonaMoment,playRingPersona,clearRingPersona,ringSpriteBeat,shaneTurnStakes,matchChoiceReadout};',c);
const E=c.api;
function setup(opp,extra){
 const b=Object.assign(E.startBout({body:80,finish:'win',caller:'showboat'}),{phase:2,sixBeat:true,format:'feature',ring:'standard',wind:5,heat:2,trust:3,position:'centre',...extra});
 const item={t:'bout',opp,b,venue:opp==='Leroy'?'johnny':opp==='Gabe Ward'?'pcyc':'country',w:0,ctx:{loc:'Hall',bg:'hall'}};
 c.s={q:[item],qi:0};return item;
}
const advance=b=>{b.phase=b.last.holdPhase?b.phase:E.nextBoutPhase(b);b.last=null;};
const shane=()=>setup('Shane Danger',{ringPersona:'shane',liveRingTactics:true});
let it=shane(),b=it.b;
assert.equal(E.ringPersonaMoment(it).tell,true);
assert.match(E.shaneTurnStakes(4),/Timed: \+2 Crowd/);
assert.match(E.shaneTurnStakes(0),/Miss: no Crowd gain/);
assert.equal(E.matchChoiceReadout(b,'shane-feed-focus').next,'shane-cue');
assert.ok(E.wrestleBeat(b,'shane-feed-focus'));
assert.equal(b.shaneCue,'offered');assert.equal(b.last.holdPhase,true);
assert.ok(E.validBout(JSON.parse(JSON.stringify(it))),'offered cue is valid after reload');
E.playRingPersona(it,'shane-idle',true);
assert.equal(timers.at(-1).ms,240);
timers.at(-1).fn();assert.match(calls.at(-1),/shane-ring-ear-cup/);
assert.equal(timers.at(-1).ms,950);
timers.at(-1).fn();assert.equal(calls.at(-1),'shane-idle');
assert.equal(nodes.boutArt.dataset.personaPose,undefined);
advance(b);assert.equal(b.phase,2);assert.match(E.boutCue(b),/finally turns in/);
assert.deepEqual(Array.from(E.boutOptions(b),row=>row[0]),['shane-take-cue','shane-bank-cue']);
const breath=JSON.parse(JSON.stringify(it));
assert.ok(E.wrestleBeat(breath.b,'shane-bank-cue'));assert.equal(breath.b.last.motion,'lock');assert.equal(breath.b.wind,b.wind+1);
assert.ok(E.wrestleBeat(b,'shane-take-cue'));assert.equal(b.last.motion,'strike');assert.equal(b.shaneCue,'spent');assert.equal(b.finish,'win');
assert.equal(b.heat,5);assert.ok(E.validBout(JSON.parse(JSON.stringify(it))));
let n=shane();assert.ok(E.wrestleBeat(n.b,'shane-steal-focus',{delivery:{kind:'shane-tell',quality:'hit'}}));
assert.equal(n.b.trust,2);assert.equal(n.b.heat,5);assert.ok(!n.b.last.holdPhase);
n=shane();assert.ok(E.wrestleBeat(n.b,'shane-steal-focus',{delivery:{kind:'shane-tell',quality:'late'}}));
assert.equal(n.b.position,'corner');assert.equal(E.ringSpriteBeat(n.b,n.b.last,{animate:true}),'walk-to-rope');
for (const quality of ['early','steady']) {
 const branch=shane();assert.ok(E.wrestleBeat(branch.b,'shane-steal-focus',{delivery:{kind:'shane-tell',quality}}));
 assert.equal(branch.b.heat,quality==='early'?1:3);assert.equal(branch.b.trust,2);
}
const gabe=()=>setup('Gabe Ward',{hallAudition:true,finish:'loss',caller:'veteran'});
for(const [key,expected] of [['gabe-catch','strike'],['gabe-wait','lock'],['gabe-reset','lock']]){
 const g=gabe();assert.equal(E.ringPersonaMoment(g).key,'gabe');assert.ok(E.wrestleBeat(g.b,key));
 assert.equal(g.b.last.motion,expected);assert.equal(g.b.finish,'loss');
}
for(const [key,motion] of [['daybreak-bait','slam'],['daybreak-reset','reset']]){
 const l=setup('Leroy',{storySpot:'daybreakLeroy',phase:1,format:'sprint'});assert.equal(E.ringPersonaMoment(l).key,'leroy');
 assert.ok(E.wrestleBeat(l.b,key));assert.equal(l.b.last.motion,motion);
 advance(l.b);assert.ok(E.wrestleBeat(l.b,'daybreak-rope'));advance(l.b);
 assert.ok(E.wrestleBeat(l.b,'daybreak-outwork'));assert.equal(l.b.last.result.won,true);
 assert.equal(E.ringPersonaMoment(l),null,'No taunt overlays a pin');
}
it=shane();E.wrestleBeat(it.b,'shane-feed-focus');
reduced=true;const jobs=timers.length;E.playRingPersona(it,'shane-idle',true);assert.equal(timers.length,jobs);
reduced=false;
E.playRingPersona(it,'shane-idle',true);const old=timers.at(-1);
setup('Gabe Ward',{hallAudition:true});const before=calls.length;old.fn();
assert.equal(calls.length,before,'An old animation callback cannot change the next opponent');
E.clearRingPersona();assert.equal(old.cleared,true);
for(const name of ['gabe-ring-cue','shane-ring-ear-cup','leroy-ring-callout'])
 assert.equal(read('assets/wrestlers/'+name+'.webp').slice(8,12),'WEBP');
for(const m of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(m[1]);
console.log('Three wrestler cues passed, including Shane hand-off saves, early/late/clean timing, return to idle, stale callback and reduced motion guards.');
