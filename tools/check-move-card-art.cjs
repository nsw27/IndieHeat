const {readFileSync,existsSync}=require('node:fs');
const vm=require('node:vm');
const c=vm.createContext({});
vm.runInContext(readFileSync(require('node:path').resolve(__dirname,'../bout.js'),'utf8')+'\noutput={startBout,startTag,boutOptions};',c);
const e=c.output, res=new Map();
const base=e.startBout({body:80,finish:'win',caller:'veteran'});
Object.assign(base,{sixBeat:true,careerAccess:{crowd:true,rep:true,body:true,condition:80}, skill:20,heat:3,wind:4,trust:3});
const contexts={
 standard:{ropeRunEnabled:true,prep:{drilled:true}}, changed:{finishSwerve:true}, timed:{format:'timed'}, rumble:{format:'rumble'}, sprint:{format:'sprint'},
 tag:{tag:true,tagFullArc:true,firstTag:false,entranceRibDance:true}, save:{tag:true,tagFullArc:true,save:true},
 drill:{drill:true}, nate:{rookie:true,opponentStyle:'nate'}, shane:{ringPersona:'shane'}, rehearsed:{comebackRehearsed:true}, rookieReset:{faceCoach:true,rookieReset:'lost'}, tutorial:{tutorial:true}, rookie:{faceCoach:true,rehearsed:true}, partyKid:{carny:'party',partyOpenedWithKid:true}, heel:{mask:true,heelLed:true,mercPowerbomb:true},
 heelCharacter:{mask:true,heelCharacter:true}, party:{carny:'party'}, venue:{production:'camera',format:'sprint'},
 injury:{inRingInjury:{kind:'modify'}}, exposed:{botchedSpot:true}, stiff:{liberty:true}, shed:{interruptions:'shed'}, public:{interruptions:'public'},
 reel:{reelAgenda:true,reelPlan:'all'}, reelTrade:{reelAgenda:true,reelPlan:'trade'}, crowd:{familyRail:true,ropeRunEnabled:true},
 expo:{production:'expo',expoCrossbody:true}, gabe:{hallAudition:true}, cutoff:{heelCut:true,cutoffState:'cut'},
 called:{scouted:true}, recovery:{recoverySpar:true}, rebound:{reboundRun:'incoming',ropeRunEnabled:true}, blownRebound:{reboundRun:'spent',ropeRunEnabled:true,position:'ropes'},
 health:{wear:3}, coach:{storySpot:'warRookie'}, leroy:{storySpot:'daybreakLeroy'}, kick:{storySpot:'kickIncident'},
 decline:{liveRingTactics:true,ringPersona:'declan',declanRepeat:'pending'}, rocco:{liveRingTactics:true,ringPersona:'rocco',roccoCutRing:'pending'},
 payWrist:{payoffLoop:true,matchThread:'wrist'}, payCrowd:{payoffLoop:true,matchThread:'crowd'}, payRopes:{payoffLoop:true,matchThread:'ropes'}
};
for (const x of ['torch','recoveryHeel','merch','grudge','reset','expo','johnny','firstFramehouse','ash','veteran']) contexts[x]={storySpot:x};
for(const [name,opts] of Object.entries(contexts)) for(let phase=0;phase<=6;phase++)
for(const heat of [1,3,5]) for(const wind of [0,2,4]) for(const trust of [1,3])
for(const caller of ['veteran','bully','showboat']) for(const finish of ['win','loss']){
 const b={...base,phase,heat,wind,trust,caller,finish,...opts};
 if(opts.tag){e.startTag(b,3,'none','none'); if(opts.save)b.tag.save='broken'; if(heat===5)b.tag.legal='partner'; if(heat===1)b.tag.lane=0;}
 for(const [key,label] of e.boutOptions(b,{includeLocked:true})) {
   if(!res.has(key))res.set(key,{label,context:name});
 }
}

const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const hud=readFileSync(resolve(__dirname,'../comic-hud.js'),'utf8');
vm.runInContext(hud+';display=ComicHud;',c);
const {movePicture}=c.display;
const index=readFileSync(resolve(__dirname,'../index.html'),'utf8');
assert.ok(res.size>=210);
const requiredAssets=new Set();
function expectArt(key,b,story,context,filename){
  const art=movePicture(key,b,story,context);
  assert.equal(art.standIn||false,false,key+' must have chosen art');
  assert.match(art.src,/^assets\/comic-(moves|buttons)\//,key+' should not use a ring sprite');
  if(filename)assert.ok(art.src.endsWith('/'+filename+'.webp'),key+' should show '+filename+', saw '+art.src);
  requiredAssets.add(art.src);
}
for(const [key,{context}] of res)for(const [b,story] of [[{},true],[{},false],[{mask:true},false]]){
  expectArt(key,b,story,{saltline:context==='tag'});
}
for(const [key,b,story,context,filename] of [
  ['lock',{},false,{},'lock-up'],['rush',{},true,{},'bushido-dropkick'],['pair-hot-kick',{tag:{legal:'you'}},true,{},'bushido-dropkick'],['pair-hot-drag',{tag:{legal:'you'}},true,{},'lock-up'],
  ['rush',{mask:true},false,{},'strike'],['body-rebound',{},true,{},'side-kick'],
  ['bushido-360',{},true,{},'bushido-heel-kick'],['kick-booked-pin',{},true,{},'bushido-heel-kick'],
  ['merc-chokeslam',{mask:true},false,{},'merc-chokeslam'],['heel-cutoff',{mask:true},false,{},'merc-big-boot'],
  ['rebound-send',{},true,{},'rope'],['rebound-catch',{},true,{},'lock-up'],
  ['daybreak-kickout',{},true,{},'nearfall'],['daybreak-bait',{},true,{},'lift'],
  ['swerve-counter',{},true,{},'cover'],['pair-hot',{tag:{legal:'you'}},true,{},'bushido-to-robby'],
  ['pair-hot',{tag:{legal:'johnny'}},true,{},'robby-to-bushido'],
  ['pair-hot',{tag:{}},false,{},'hot-tag'],['pair-ref',{tag:{lane:true}},true,{},'breath'],
  ['read-opening',{caller:'bully'},false,{},'rope'],['read-opening',{caller:'veteran'},true,{},'sell-bump'],
  ['npc-receive-slam',{opponentStyle:'nate'},true,{},'nate-hip-toss'],['npc-receive-slam',{opponentStyle:'nate'},false,{},'lift'],
  ['slow-ash',{},true,{},'lock-up'],['show-ash-boos',{},true,{},'crowd'],
  ['war-give-the-nearfall',{},true,{},'nearfall'],['safe-singles',{},true,{},'cover'],
  ['injury-adjust',{},true,{},'ref-reset'],['party-hat',{},true,{},'party-hat']
])expectArt(key,b,story,context,filename);
assert.equal(movePicture('future-call',{},false).standIn,true);
const timing=index.slice(index.indexOf('function runHotTag('),index.indexOf('/* Comeback clap'));
const stage=timing.slice(timing.indexOf('  const showTagStage ='),timing.indexOf("  panel.querySelector('.hot-tag-head span')"));
const tagView=vm.createContext({
  panel:{dataset:{}},tagComic:{src:null,getAttribute(){return this.src;},set src(x){this.value=x;},get src(){return this.value;}},
  palmSign:{},pictures:{wait:'WAIT_ART',cue:'CUE_ART'}
});
vm.runInContext(stage+';stageView=showTagStage;',tagView);
for(const [name,palm,asset,label] of [
  ['read','down','WAIT_ART','PALM DOWN · WAIT'],['wait','down','WAIT_ART','PALM DOWN · WAIT'],
  ['ready','up','CUE_ART','PALM UP · GO'],
  ['contact','up','CUE_ART','TAG MADE']
]){
  assert.match(timing,new RegExp("showTagStage\\('"+name+"'\\)"));
  tagView.stageView(name);
  assert.equal(tagView.panel.dataset.stage,name);
  assert.equal(tagView.panel.dataset.palm,palm);
  assert.equal(tagView.tagComic.src,asset);
  assert.equal(tagView.palmSign.textContent,label);
}
assert.match(timing,/Palm up\. Press Tag now/);
assert.match(timing,/FAST\?3200:2800/);
assert.match(timing,/until==null/);
assert.match(timing,/commit\(hotTagBlockedRoute\(b\)\)/);
assert.doesNotMatch(timing,/Fake to|Dive inside|hot-tag-lanes/);
assert.doesNotMatch(timing,/rope-hand-|robby-tag-hand/);
assert.match(index,/comic-move-art\[data-call-art="scene"\] img \{\s*height:100%;object-fit:cover/);
for(const file of ['hot-tag-wait','hot-tag-bushido-in','hot-tag-bushido-in-wait','hot-tag-bushido-out','hot-tag-bushido-out-wait'])
  requiredAssets.add('assets/comic-moves/'+file+'.webp');
assert.match(timing,/own\?'hot-tag-bushido-out':'hot-tag-bushido-in'/);

if(process.argv.includes('--paths'))console.log([...requiredAssets].sort().join('\n'));
else {
  if(!process.argv.includes('--skip-files')) for(const path of requiredAssets){
    const file=resolve(__dirname,'..',path);
    assert.ok(existsSync(file),path+' must exist');
    assert.equal(readFileSync(file).toString('ascii',8,12),'WEBP',path+' must be a real WebP');
  }
  console.log(res.size+' live option IDs have assigned artwork, including locked moves, drill calls, and specialist matches.');
}
