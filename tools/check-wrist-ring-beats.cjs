const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const file=p=>fs.readFileSync(resolve(__dirname,'../'+p),'utf8');
const html=file('index.html');
const selector=html.slice(html.indexOf('function ringSpriteBeat('),html.indexOf('function resultIsHeelKick('));
const context=vm.createContext({});
vm.runInContext(file('bout.js')+'\n'+selector+'\nthis.api={startBout,boutOptions,wrestleBeat,ringSpriteBeat};',context);
const {startBout,boutOptions,wrestleBeat,ringSpriteBeat}=context.api;
const cases=[
 {move:'squeeze-slow',phase:5,wind:2,beat:'wrist-slow',trust:1,heat:-1,stamina:1},
 {move:'squeeze-ok',phase:5,wind:3,beat:'wrist-ready',trust:1,heat:0,stamina:0},
 {move:'squeeze-ok',phase:5,wind:1,beat:'wrist-strain',trust:-1,heat:0,stamina:0},
 {move:'payoff-wrist',phase:2,wind:4,beat:'wrist-escape',trust:1,heat:1,stamina:-1},
];
for (const x of cases) {
 const b=startBout({body:80,finish:'win',caller:'veteran'});
 Object.assign(b,{sixBeat:true,phase:x.phase,wind:x.wind,wear:2,heat:2,trust:2,
   ...(x.move==='payoff-wrist'?{payoffLoop:true,matchThread:'wrist'}:{})});
 assert.ok(boutOptions(b).some(([id])=>id===x.move),x.move);
 assert.ok(wrestleBeat(b,x.move));
 assert.deepEqual([b.trust-2,b.heat-2,b.wind-x.wind],[x.trust,x.heat,x.stamina]);
 const before=JSON.stringify(b);
 assert.equal(ringSpriteBeat(b,b.last,{animate:true}),x.beat);
 assert.equal(JSON.stringify(b),before);
 assert.equal(ringSpriteBeat(b,b.last,{animate:true,quiet:true}),'');
 assert.equal(ringSpriteBeat(b,b.last,{animate:false}),'');
 assert.equal(ringSpriteBeat(b,{...b.last,result:{won:true}},{animate:true}),'');
 assert.equal(ringSpriteBeat({...b,tag:{legal:'johnny'}},b.last,{animate:true}),'');
 assert.match(html,new RegExp('data-sprite-beat="'+x.beat+'"'));
}
assert.match(html,/data-sprite-beat="wrist-slow"\] \.arena-ref-illustration/);
assert.match(html,/body\[data-challenge-hidden\][^\n]+\[data-sprite-beat\][^\n]+animation-play-state:paused/);
console.log('Playable wrist hold: slow down, clean continuation, tired continuation and escape each select their own motion; stats, tags, finishes and reduced motion respected.');
