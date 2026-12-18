const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const html=fs.readFileSync(resolve(__dirname,'../index.html'),'utf8');
const part=(a,z)=>html.slice(html.indexOf(a),html.indexOf(z,html.indexOf(a)+a.length));
const c=vm.createContext({
  s:{f:{},bod:75,mon:220,rp:10,sk:0},
  save(){},renderQ(){return 'ring'},
  curStage:()=>1,storyBaseStamina:()=>5,R:o=>o,
  it:null,st:null,validComicPanels:v=>v==null,SHOW_CARDS:{},VENUES:{},ROUTINE_LINES:{}
});
vm.runInContext(fs.readFileSync(resolve(__dirname,'../bout.js'),'utf8')+
  part('function makeEarlyYardBout(','const ADULT_RINGSIDE')+
  part('function matchTimingKind(','const COMIC_SIGNATURE_PLATES')+
  part('function validBout(','function valid')+
  '\nfunction hasCoaching(s){return !!s.f.paidFirstBlock;}\n'+
  'api={makeEarlyYardBout,matchTimingKind,boutOptions,wrestleBeat,nextBoutPhase,boutPhaseOrder,validBout,matchChoiceReadout,yardDrillTip};',c);
const a=c.api;
const raw=part("  if(st.yardLesson","  if (st.favourBeat");
vm.runInContext('hook=()=>{'+raw+'}',c);
const json=x=>JSON.parse(JSON.stringify(x));
for (const paid of [false,true]){
 c.s.f=paid?{paidFirstBlock:true}:{};
 for(const [lesson,phase,choice] of [['opening',0,'lock'],['pressure',1,'ropes']]){
  c.st={yardLesson:lesson};
  assert.equal(c.hook(),'ring');
  assert.equal(c.hook(),undefined,'an injected lesson plays once without advancing the story index');
  const item=c.s.q[0],b=item.b;
  assert.equal(item.ctx.place.includes('open practice'),!paid);
  assert.ok(a.validBout(json(item)),'a queued lesson must validate');
  assert.deepEqual(json(a.boutPhaseOrder(b)),[phase,3]);
  const options=json(a.boutOptions(b)).map(x=>x[0]);
  assert.equal(options.length,2);
  assert.equal(a.matchTimingKind(b,choice),lesson==='pressure'?'rope':'');
  const before=json(c.s);
  const readout=a.matchChoiceReadout(b,choice);
  assert.deepEqual(json(c.s),before,'preview should not affect the career or lesson');
  if(lesson==='opening')assert.ok(readout.impacts.some(x=>x.name==='Trust'&&x.value===1));
  assert.equal(a.wrestleBeat(b,choice,{delivery:{kind:'rope',quality:'hit'}}),true);
  assert.ok(a.validBout(json(item)),'resolved beat validates after a save/reload');
  if(lesson==='pressure')assert.equal(b.last.motion,'rope-break');
  b.phase=a.nextBoutPhase(b);b.last=null;
  assert.equal(b.phase,3);
  assert.equal(a.matchTimingKind(b,'booked'),'timing');
  const beforePin=b.heat;
  assert.equal(a.wrestleBeat(b,'booked',{delivery:{kind:'timing',quality:'hit'}}),true);
  assert.equal(b.heat,beforePin+1,'both lessons award Crowd on a timed hit');
  assert.equal(b.last.result.won,false);
  assert.ok(a.validBout(json(item)),'resolved pin validates after a save/reload');
 }
}
for(const quality of ['hit','late','untimed']){
 const {b}=a.makeEarlyYardBout('pressure');
 assert.ok(a.wrestleBeat(b,'ropes',{delivery:{kind:'rope',quality}}));
 assert.equal(b.last.motion,quality==='late'?'bump':'rope-break');
 assert.equal(a.nextBoutPhase(b),3,'a miss advances rather than restarting');
 b.phase=3;b.last=null;
 assert.ok(a.wrestleBeat(b,'booked',{delivery:{kind:'timing',quality:'miss'}}));
 assert.equal(b.last.result.won,false);
 assert.equal(b.last.motion,'pin-loss');
}
assert.match(html,/if\(earlyYardDrill\(it\.b\)\)return \[[\s\S]*?R\(\{speaker:'Crimson Star',head:'Practice complete'.*e:\{\}/);
assert.match(html,/b\.yardLesson==='opening'\?\{speed:2\.4,zone:\[\.27,\.73\]\}:earlyYardDrill\(b\)\?\{speed:1\.8,zone:\[\.33,\.67\]\}/);
assert.match(html,/earlyYardDrill\(b\)\?5:b\.wind/);
assert.equal([...html.matchAll(/yardLesson:"(?:opening|pressure)"/g)].length,2);
assert.ok(html.indexOf('yardLesson:"pressure"')<html.indexOf("bout:'tutorial'"));
console.log('Early yard lessons passed: open and paid routes, save/reload, truthful stat previews, rope hit/miss, easier pin input, and no career penalty.');
