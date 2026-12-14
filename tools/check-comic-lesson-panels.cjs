const {readFileSync}=require('node:fs'),{resolve}=require('node:path');
const {test}=require('node:test'),assert=require('node:assert/strict');
const file=p=>readFileSync(resolve(__dirname,'..',p));
const html=file('index.html').toString(),css=file('ui.css').toString();
for(const [scene,asset,caption] of [
 ['walFirstLesson','wal-first-lesson','Watch first'],
 ['firstMatchPlan','first-match-plan','Agree on the finish'],
 ['framehouseCameraCorner','framehouse-camera-corner','Work the lit corner']
]) test(scene+' is a reachable story panel with a compact offline image',()=>{
  const path='assets/story-moments/'+asset+'.webp', bytes=file(path);
  assert.equal(bytes.toString('ascii',0,4),'RIFF');
  assert.equal(bytes.toString('ascii',8,12),'WEBP');
  assert.ok(bytes.length>20_000 && bytes.length<650_000);
  const art=html.split('\n').find(l=>l.includes(scene+': {src:'));
  assert.ok(art && art.includes(path) && art.includes("impact:'"+caption+"'"));
  assert.match(art,/alt:'[^']{20,}'/);
  assert.match(html,new RegExp("ctx:\\{[^\\n]+bg:'"+scene+"'"));
  assert.match(css,/\.moment-panel\[data-impact-panel\] img\s*\{[\s\S]*?object-fit: contain/);
});

test('Framehouse teaches the camera angle before doors, not while a match is underway',()=>{
  assert.match(html,/place:'Framehouse Wrestling · Camera test before doors',bg:'framehouseCameraCorner'/);
  assert.match(html,/framehouseCameraCorner:.*empty lit corner/);
  assert.match(html,/venue:'av', win:false, opp:'Redgum Regular'/);
});

test('the garage promo illustrates the live deadline, not the missed-trial branch',()=>{
  const asset='assets/story-moments/garage-solo-promo.webp';
  assert.match(html,/garageSoloPromo: \{src:'assets\/story-moments\/garage-solo-promo\.webp'/);
  assert.match(html,/bg:s\.f\.missedKestrelShift\?'home':'garageSoloPromo'/);
  assert.equal(file(asset).toString('ascii',8,12),'WEBP');
});
test('a Carnival Cup splash follows only the recorded award, once per career',()=>{
  const vm=require('node:vm');
  const honours=html.slice(html.indexOf('const CAREER_HONORS = '),html.indexOf('function endingIsCareerTitleWin('));
  const beat=html.slice(html.indexOf('function carnivalAwardBeat('),html.indexOf('function finishBout('));
  const box={s:{f:{},log:[]},curStage:()=>6,L:(who,txt,mood,extra)=>({who,txt,mood,...extra})};
  vm.runInNewContext(honours+'\n'+beat,box);
  const ctx={loc:'Showgrounds'}, it={b:{awardCard:'cup'},ctx};
  assert.equal(box.carnivalAwardBeat(box.recordCareerHonor(it,{won:false}),ctx),null);
  assert.equal(box.carnivalAwardBeat(box.recordCareerHonor(it,{won:true,changedFinish:true}),ctx),null);
  assert.equal(box.carnivalAwardBeat(box.recordCareerHonor(it,{won:true,fumbled:true}),ctx),null);
  const art=box.carnivalAwardBeat(box.recordCareerHonor(it,{won:true}),ctx);
  assert.equal(art.ctx.bg,'carnivalCupMoment');
  assert.equal(box.carnivalAwardBeat(box.recordCareerHonor(it,{won:true}),ctx),null);
  assert.equal(file('assets/story-moments/carnival-cup-moment.webp').toString('ascii',8,12),'WEBP');
  assert.match(html,/return \[recap,\.\.\.\(cupSplash/);
});
