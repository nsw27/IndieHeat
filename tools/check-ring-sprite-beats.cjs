const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const source=fs.readFileSync(resolve(__dirname,'../index.html'),'utf8');
const section=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)+1));
const art={dataset:{},isConnected:true},stance={aspect:2,key:'nate'};
let now=0,seq=0;
const jobs=new Map(),cancelled=new Set(),style={aspects:[]};
const c=vm.createContext({
  FAST:false,reduced:false, s:{}, document:{hidden:false,body:{toggleAttribute(){}}},
  $:id=>id==='boutArt'?art:{classList:{contains:()=>true}},
  performance:{now:()=>now},
  matchMedia:()=>({matches:c.reduced}),
  preloadOpponentDown:()=>stance,layoutOpponentDown:(el,asset,mode)=>style.aspects.push([asset.key,mode]),
  setTimeout:(fn,ms)=>{jobs.set(++seq,{at:now+ms,fn});return seq;},
  clearTimeout:id=>{cancelled.add(id);jobs.delete(id);},
});
vm.runInContext(section('const challengeJobs =','new MutationObserver(syncChallengePause)')+
  section('const MOVE_BEATS =','const matchPoseReady')+
  section('let liveOpponentDown =','function opponentDownKey')+
  section('function syncOpponentDown()','const NPC_POSE_CACHE')+
  ';api={ringSpriteBeat,matchMoveBeat,renderOpponentDown,clearOpponentDown,syncOpponentDown,syncChallengePause};',c);
const {ringSpriteBeat:beat,matchMoveBeat:move}=c.api;
vm.runInContext(fs.readFileSync(resolve(__dirname,'../bout.js'),'utf8')+
  ';engine={startBout,wrestleBeat,boutOptions};',c);
const {engine}=c;
for (const [phase,settings,key,expected] of [
  [0,{},'lock','tie-up'],
  [0,{drill:true},'lock','tie-up'],
  [0,{storySpot:'kickIncident'},'kick-settle','tie-up'],
  [1,{},'ropes','break']
]){
  const b=engine.startBout({body:80,finish:'win',caller:'veteran'});
  Object.assign(b,{wind:4,heat:2,trust:3,phase,position:phase===1?'ropes':'centre',...settings});
  assert.ok(engine.boutOptions(b).some(([id])=>id===key),key+' should be playable');
  assert.ok(engine.wrestleBeat(b,key,key==='ropes'?{delivery:{kind:'rope',quality:'hit'}}:{}),key+' should resolve');
  const before=JSON.stringify(b);
  assert.equal(beat(b,b.last,{animate:true}),expected);
  assert.equal(JSON.stringify(b),before,'Animations do not change the bout');
}
const animate={animate:true};
const last=(motion,move='test',extra={})=>({motion,move,...extra});
for(const [bout,exchange,expected] of [
  [{},last('lock','lock'),'tie-up'],
  [{drill:true},last('lock','lock'),'tie-up'],
  [{mask:true},last('lock','heel-lock'),'tie-up'],
  [{},last('rope-break','ropes'),'break'],
  [{tag:{legal:'johnny'}},last('tag','pair-reach'),'tag-to-robby'],
  [{tag:{legal:'you'}},last('tag','pair-hot'),'tag-to-you'],
  [{tag:{legal:'you'}},last('lock','pair-hot-drag'),'arm-drag'],
  [{tag:{legal:'you'}},last('lock','pair-hot'),''],
  [{},last('near-opp','take-two'),''],
  [{},last('lock','lock',{result:{won:false,draw:true}}),''],
  [{},last('lock','lock',{injuryAlert:{}}),''],
]){
  assert.equal(beat(bout,exchange,animate),expected);
  for(const opts of [{animate:false},{animate:true,turn:true},{animate:true,quiet:true}])
    assert.equal(beat(bout,exchange,opts),'');
}
assert.equal(move(last('lock','pair-hot-drag'),{}),'arm-drag');
assert.equal(move(last('tag','pair-hot'),{tag:{hotRun:'ready'}}),'clothesline');
const it={b:{last:last('lock','pair-hot-drag')}};
Object.assign(c.s,{q:[it],qi:0});
function tick(to){
  while(true){const next=[...jobs].sort((a,b)=>a[1].at-b[1].at)[0];if(!next||next[1].at>to)break;
    jobs.delete(next[0]);now=next[1].at;next[1].fn();}
  now=to;
}
c.api.renderOpponentDown(it,'opponent.webp',false,'arm-drag',true);
assert.equal(art.dataset.opponentDown,undefined);
tick(200);c.document.hidden=true;c.api.syncChallengePause();
tick(1200);assert.equal(art.dataset.opponentDown,undefined,'No sprite swap while paused');
c.document.hidden=false;c.api.syncChallengePause();
tick(1545);assert.equal(art.dataset.opponentDown,undefined);
tick(1555);assert.equal(art.dataset.opponentDown,'impact');
assert.equal(art.dataset.downLanding,'slam');
tick(2695);assert.equal(art.dataset.opponentDown,undefined,'Opponent gets back up');
it.b.last=last('lock','pair-hot-drag');c.api.renderOpponentDown(it,'opponent.webp',false,'arm-drag',true);
const count=style.aspects.length;
it.b.last=null;c.api.clearOpponentDown();tick(4800);assert.equal(style.aspects.length,count,'Continuing early cancels the old exchange');
assert.match(source,/data-sprite-beat="arm-drag"[\s\S]*?ih-arm-drag-sell/);
console.log('Ring visuals: lock-ups, rope breaks, legal tags, arm drag and pause-safe sprite swaps passed.');
