const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const html=fs.readFileSync(resolve(__dirname,'../index.html'),'utf8');
const part=(a,z)=>{
 const start=html.indexOf(a),end=html.indexOf(z,start+a.length);
 assert.ok(start>=0&&end>start,a);
 return html.slice(start,end);
};
const c=vm.createContext({
 s:null,busy:false,
 stopTyping(){}, curStage:()=>4, renderQ:()=>true, canAskWrestlers:()=>false, canPostArchive:()=>false,
 canShootDroughtClip:()=>false, weekCtx:(w,loc,bg)=>({loc,bg}), weekAsk:()=>({who:'tnt',kind:'crew',snub:'You miss the load-in.'}),
 replayItem:null
});
vm.runInContext(part('const KESTREL_TUNEUP_COST','const KITCHEN_TABLE')
 +part('function doGap(','function creditorLabel')
 +part('const BOOKER_ROUTES','function interstateTapeQuality')
 +part('function snubAsk(','function familyJab')
 +part('const FIRST_RECAP_STAT_GUIDE','function finishBout(')
 +part('const CIRCUIT_MONTHS','const CIRCUIT_ROSTER')
 +part('function circuitRunRead','/* =====================================================================')
 +';api={kestrelTrialPrompt,doGap,reelNextStep,reelPreviewQueueOK,commitReelWeek,returnFromReelPreview,markFirstPublicRecap,earnsReelGoodwill,circuitRunRead,circuitEnding};',c);
const E=c.api;
assert.match(E.kestrelTrialPrompt({mon:25}),/\$33 short.*for free/);
assert.match(E.kestrelTrialPrompt({mon:58}),/\$58.*chance.*for free/);
assert.match(html,/if:s=>s\.f\.missedKestrelShift, e:\{mon:-KESTREL_TUNEUP_COST/);
assert.match(html,/Covers all four blocks/);
const fresh=()=>({f:{matchHighlights:'clip'},mon:100,ca:15,rp:20,mo:{cal:[{gap:null}]},qi:0,q:[{t:'gap',w:0}],
 matchReel:{arena:'interstate',heat:4,trust:2,opponent:'Cleric Declan'},rel:{},known:{av:true}});
for(const [target,quick,gap] of [['fans',false,'media'],['fans',true,'media'],['booker',false,'reel-pitch']]){
 c.s=fresh();
 assert.match(E.reelNextStep(c.s),/Requests & Prep.*Marlowe at Framehouse.*Neither guarantees a date/);
 const original=JSON.stringify(c.s);
 assert.ok(E.doGap(c.s.q[0],'media'));
 const queued=c.s.q[0];
 assert.equal(queued.preview,true);
 assert.ok(E.reelPreviewQueueOK(queued,c.s.mo.cal));
 assert.equal(c.s.mo.cal[0].gap,null);
 assert.equal(c.s.f.errandNo_tnt,undefined);
 assert.equal(c.s.mon,100);
 assert.ok(E.returnFromReelPreview(queued));
 assert.equal(JSON.stringify(c.s),original,'Backing out spends no night or reputation and keeps the footage');
 E.doGap(c.s.q[0],'media');
 const loaded=JSON.parse(JSON.stringify(c.s));
 c.s=loaded;
 assert.ok(E.reelPreviewQueueOK(loaded.q[0],loaded.mo.cal));
 assert.ok(E.commitReelWeek(loaded.q[0],target,quick));
 assert.equal(loaded.mo.cal[0].gap,gap);
 assert.equal(loaded.f.errandNo_tnt,1,'The missed request is only applied on export');
 assert.equal(loaded.q[0].e.rp,-1);
 assert.equal(E.commitReelWeek(loaded.q[0],target,quick),false);
 assert.equal(E.returnFromReelPreview(loaded.q[0]),false);
}
c.s=fresh();c.s.known={};
assert.doesNotMatch(E.reelNextStep(c.s),/Marlowe|Pat/);
const legacy={t:'reel-cut',w:0,txt:' You miss the load-in.',e:{rp:-1}};
c.s.q[0]=legacy;c.s.mo.cal[0].gap='media';c.s.f.errandNo_tnt=1;
assert.ok(E.reelPreviewQueueOK(legacy,c.s.mo.cal));assert.equal(E.returnFromReelPreview(legacy),false);
assert.ok(E.commitReelWeek(legacy,'booker',false));assert.equal(c.s.f.errandNo_tnt,1);
const story=fresh();
assert.equal(E.markFirstPublicRecap(story,{drill:true}),false);
assert.equal(E.markFirstPublicRecap(story,{}),true);
assert.equal(E.markFirstPublicRecap(story,{}),false);
assert.equal(E.markFirstPublicRecap({circuit:{},f:{}},{}),false);
c.s={circuit:{shows:4,venues:['awf','av','pcyc']},mon:0,bod:35};
assert.equal(E.circuitEnding().title,'Still getting booked');
assert.match(E.circuitRunRead(c.s).progress,/4\/4 shows.*3\/3 venues.*35 needed/);
for(const [mon,bod,shows] of [[-1,35,4],[0,34,4],[0,35,3]]) {
 c.s.mon=mon;c.s.bod=bod;c.s.circuit.shows=shows;
 assert.equal(E.circuitEnding().title,'End of the run');
}
assert.match(html,/jump\.onclick=showFootage/);
assert.match(html,/quickBtn\.hidden=target!=='fans'/);
assert.match(html,/delete s\.f\.matchHighlights; delete s\.matchReel;/);
assert.match(html,/reelPreviewQueueOK\(i,x\.mo\.cal\)/);
console.log('Training handoff, Kestrel affordability, named reel destinations, preview save/back/export, legacy request penalties and first-match explanation passed.');
