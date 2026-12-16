const assert=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const text=fs.readFileSync(path.resolve(__dirname,'../index.html'),'utf8');
const source=text.includes('function renderRingReferee(')?
  text.slice(text.indexOf('let ringRecovery = null;'),text.indexOf('function renderRingReferee(')):text;
let time=0;
const art={dataset:{}}, jobs=[], poses=[];
const c=vm.createContext({s:{q:[],qi:0},FAST:false,reduced:false,
  $:id=>id==='boutArt'?art:{classList:{contains:()=>true}},
  matchMedia:()=>({matches:c.reduced}),circuitWrestler:()=>null,matchPoseReady:{},
  renderResultPose:key=>{poses.push(key);if(key)art.dataset.resultPose=key;else delete art.dataset.resultPose;},
  updateBoutCamera(){},
  delayChallenge:(el,fn,ms)=>{const job={due:time+ms,fn};jobs.push(job);return job;},
  cancelChallengeJob:job=>{job.cancelled=true;}
});
vm.runInContext(source+';api={ringMatSell,startRingRecovery,ringRecoveryActive,clearRingRecovery};',c);
const {api}=c;
function run(to){
 while(true){jobs.sort((a,b)=>a.due-b.due);if(!jobs[0]||jobs[0].due>to)break;
  const job=jobs.shift();time=job.due;if(!job.cancelled)job.fn();
 }
 time=to;
}
const bout={b:{tag:{legal:'johnny'},last:{move:'pair-cutoff-sell',motion:'lock'}}};
c.s.q=[bout];
assert.equal(api.ringMatSell(bout.b,bout.b.last),'robby');
assert.equal(api.startRingRecovery(bout,{contact:0}),true);
run(0);assert.equal(art.dataset.resultPose,'robby-loss');
run(1139);assert.equal(art.dataset.resultPose,'robby-loss');
run(1140);assert.equal(art.dataset.getUp,'robby');assert.equal(art.dataset.resultPose,undefined);
run(1510);assert.equal(art.dataset.getUp,undefined);
bout.b.last={move:'pair-cutoff-ground',motion:'lock'};
assert.equal(api.startRingRecovery(bout),true);
run(1510);
assert.equal(poses.at(-1),'robby-loss');
api.clearRingRecovery();const count=poses.length;
run(3200);assert.equal(poses.length,count,'Continuing cancels the old mat beat');
bout.b.last={move:'pair-reach',motion:'tag'};
assert.equal(api.ringMatSell(bout.b,bout.b.last),'');
bout.b.last={move:'pair-simple',motion:'pin-loss',result:{won:false}};
assert.equal(api.ringMatSell(bout.b,bout.b.last),'');
bout.b.last={move:'pair-cutoff-sell',motion:'lock'};c.reduced=true;
assert.equal(api.startRingRecovery(bout),false);
assert.equal(api.ringMatSell({mask:true},{motion:'bump'}),'merc');
assert.equal(api.ringMatSell({tag:{legal:'you'}},{motion:'bump'}),'bushido');
console.log('Robby’s mat fall, hurt get-up, grounded cutoff, legal tag and finish isolation passed.');
