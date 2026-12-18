const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('index.html'), memory=new Map();
const cut=(a,b)=>{const i=html.indexOf(a),z=html.indexOf(b,i+a.length);assert.ok(i>=0&&z>i,a);return html.slice(i,z);};
const c=vm.createContext({localStorage:{setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)}});
vm.runInContext(cut('const CIRCUIT_ROSTER','const CIRCUIT_UNLOCK_KEY')+
 cut('function circuitWrestlerStand','function circuitWrestlerDown')+
 cut('const KAYFABE_SAVE','/* Title screen backdrop')+
 '\napi={KAYFABE_CAST,KAYFABE_EPISODES,newKayfabe,kayfabeBell,kayfabeTell,kayfabeChoices,kayfabeCall,kayfabeNext,kayfabeSignOff,kayfabeCard,kayfabeAngle,kayfabeAngleKeys,kayfabeSave,kayfabeRead,kayfabePackage,kayfabeMeters,kayfabeFollowers,kayfabeKickCost,kayfabeMovePreview,KAYFABE_PACKAGES,kayfabePose,kayfabeRingPoses};',c);
const A=c.api, counter={rush:'counter',brace:'hold',pose:'strike'};
assert.equal(Object.keys(A.KAYFABE_CAST).length,18);
assert.equal(A.KAYFABE_EPISODES.length,12);
assert.equal(A.newKayfabe('unknown'),null);
assert.equal(A.kayfabePackage(null,'opening'),'intro');
assert.equal(A.kayfabePackage(null,'select'),'');
const visual=A.newKayfabe('merc');
for(const [month,expected] of [[3,'signing'],[4,'blackout'],[5,'mask'],[6,'court'],[9,'altar']]){
 visual.round=month;assert.equal(A.kayfabePackage(visual,'opening'),expected);
}
visual.round=11;visual.phase='finale';assert.equal(A.kayfabePackage(visual,'opening'),'finale');
for(const {art} of Object.values(A.KAYFABE_PACKAGES)){
 const p=path.resolve(__dirname,'..',art);
 assert.equal(fs.readFileSync(p).subarray(8,12).toString(),'WEBP');
}

// Every wrestler keeps his own playable art in both ring lanes.
const sightlines=['spotlight','sell','down','rise','signature','cover'];
for(const pose of sightlines){
 const arts=Object.keys(A.KAYFABE_CAST).map(k=>A.kayfabePose(k,pose));
 assert.equal(new Set(arts).size,18,pose+' uses only roster-specific art');
 for(const art of arts) {
   const buf=fs.readFileSync(path.resolve(__dirname,'..',art));
   assert.equal(buf.subarray(8,12).toString(),'WEBP',art);
 }
}
for(const wrestler of Object.keys(A.KAYFABE_CAST)){
 const impact=A.kayfabePose(wrestler,'signature');
 assert.notEqual(impact,A.kayfabePose(wrestler,'spotlight'),wrestler+' signature must not fall back to an idle cel');
 assert.notEqual(impact,A.kayfabePose(wrestler,'ready'),wrestler+' signature must not reuse the ready cel');
 assert.notEqual(A.kayfabePose(wrestler,'cover'),A.kayfabePose(wrestler,'sell'),wrestler+' needs a real cover');
}

const seeing=A.newKayfabe('bushido',0);
assert.ok(A.kayfabeAngle(seeing,'focus'));
assert.ok(A.kayfabeBell(seeing));
const expectPose=(left,right)=>assert.equal(Array.from(A.kayfabeRingPoses(seeing)).join(','),left+','+right);
assert.ok(A.kayfabeCall(seeing,counter[A.kayfabeTell(seeing)]));expectPose('ready','sell');
Object.assign(seeing,{wind:4,body:1});const bad=['hold','counter','strike'].find(k=>k!==counter[A.kayfabeTell(seeing)]);
assert.ok(A.kayfabeCall(seeing,bad));expectPose('down','cover');
assert.ok(A.kayfabeCall(seeing,'kickout'));expectPose('rise','ready');
Object.assign(seeing,{wind:4,other:1,momentum:3,position:'centre'});
assert.ok(A.kayfabeCall(seeing,'pin'));expectPose('ready','rise');
assert.ok(A.kayfabeCall(seeing,'pin'));expectPose('spotlight','down');
assert.ok(A.kayfabeNext(seeing));expectPose('ready','ready');

for(const player of Object.keys(A.KAYFABE_CAST)){
 const r=A.newKayfabe(player,11);
 assert.equal(r.field.includes(player),false);
 for(let month=0;month<12;month++){
  assert.equal(r.round,month);
  const card=A.kayfabeCard(r);
  assert.notEqual(card.opponent,player);
  if(month===4)assert.equal(card.rule,'cage');
  if(month===5&&player!=='cleric'){assert.equal(card.thrall,true);assert.equal(card.opponent,r.ally);}
  if(month===6){assert.match(card.name,/Exhibit A/);assert.equal(card.opponent,player==='lucky'?r.rival:'lucky');}
  if(month===10){if(player==='leroy')assert.notEqual(card.opponent,'cleric');else assert.equal(card.opponent,player==='cleric'?r.ally:'cleric');}
  if(month===7||month===8||month===11)assert.equal(card.belt,player!=='leroy');
  const angles=A.kayfabeAngleKeys(r);
  if(angles.length){
   assert.equal(A.kayfabeBell(r),false);
   assert.ok(A.kayfabeAngle(r,month===3?(player==='cleric'?'recruit':'ally'):month===5&&player==='cleric'?'grow':month===6?'appeal':month===9&&player==='cleric'?'hoard':'focus'));
  }
  assert.ok(A.kayfabeBell(r));assert.equal(A.kayfabeCall(r,'pin'),false);assert.equal(A.kayfabeMeters(r).length,4);
  A.kayfabeSave(r);
  const reloaded=A.kayfabeRead();assert.equal(JSON.stringify(reloaded),JSON.stringify(r));
  for(let t=0;t<45&&r.phase==='match';t++){
   const options=A.kayfabeChoices(r);
   const key=options.includes('release')?'release':options.includes('pin')?'pin':options.includes('signature')?'signature':options.includes('shortcut')?'shortcut':
     r.wind?counter[A.kayfabeTell(r)]:'recover';
   assert.ok(options.includes(key));assert.ok(A.kayfabeCall(r,key));assert.ok(r.wind>=0&&r.wind<=5);
  }
  assert.equal(r.results.length,month+1);assert.equal(r.results.at(-1).won,player!=='leroy'||month!==11);
  if(month<11)assert.ok(A.kayfabeNext(r));
 }
 if(player==='leroy'){
   assert.notEqual(r.champion,'leroy');
   assert.equal(r.results.at(-1).method,'sacrifice');
   const end=A.kayfabeSignOff(r);
   assert.ok(end.sacrifice);assert.equal(end.hero,'cleric');
   assert.match(end.outro,/ONE! TWO!/);assert.match(end.outro,/No contest/);assert.doesNotMatch(end.outro,/champion keeps the belt/);
   assert.match(end.outro,/coffin alight/);
   assert.equal(A.kayfabePackage(r),'sacrifice');
   A.kayfabeSave(r);assert.ok(A.kayfabeSignOff(A.kayfabeRead()).sacrifice);
 } else {assert.equal(r.champion,player);assert.match(A.kayfabeSignOff(r).heading,/champion/);}
 if(player==='cleric'){assert.equal(A.kayfabeFollowers(r).length,2);assert.match(A.kayfabeSignOff(r).outro,/empty/);}
 else {assert.ok(r.saga.freed);assert.ok(r.saga.returnedBelt);}
}
const lost=A.newKayfabe('bushido',1);A.kayfabeAngle(lost,'crowd');A.kayfabeBell(lost);
lost.body=2;assert.equal(A.kayfabeTell(lost),'rush');
assert.ok(A.kayfabeCall(lost,'strike'));assert.equal(lost.cover,true,'Trading from low Health can put you under a cover');
assert.ok(A.kayfabeCall(lost,'stay'));
assert.equal(lost.phase,'recap');assert.equal(lost.results[0].won,false);
assert.equal(A.kayfabeSignOff(lost),null);
assert.ok(A.kayfabeNext(lost),'Loss advances rather than resetting');
assert.equal(lost.round,1);
assert.equal(memory.size,1);assert.ok(memory.has('indieheat.kayfabe.season.v1'));
const late=A.newKayfabe('merc');late.round=11;assert.equal(A.kayfabeCard(late).belt,false);
late.wonQualifier=true;assert.equal(A.kayfabeCard(late).belt,true);
const defense=A.newKayfabe('bushido');defense.round=8;defense.champion='bushido';defense.lastChampion='merc';
assert.equal(A.kayfabeCard(defense).belt,true);A.kayfabeBell(defense);defense.body=2;A.kayfabeCall(defense,'strike');
assert.equal(defense.cover,true,'An exhausted champion gets a readable count');
assert.equal(defense.champion,'bushido','The belt does not change before three');
defense.damage.shoulder=2;
assert.equal(A.kayfabeKickCost(defense),3);
assert.ok(A.kayfabeMovePreview(defense,'kickout').effects.some(effect=>effect.text==='−3 Stamina'));
assert.ok(A.kayfabeCall(defense,'kickout'));assert.equal(defense.body,2);assert.equal(defense.wind,0);
assert.equal(defense.escaped,true);
defense.body=1;defense.turn=0;A.kayfabeCall(defense,'recover');
assert.equal(defense.champion,'merc');assert.equal(defense.phase,'recap');
const rope=A.newKayfabe('nate');A.kayfabeAngle(rope,'focus');A.kayfabeBell(rope);
Object.assign(rope,{cover:true,position:'ropes',wind:0,body:0});
assert.ok(A.kayfabeChoices(rope).includes('rope'));
rope.damage.legs=2;
assert.ok(!A.kayfabeChoices(rope).includes('rope'));
rope.damage.legs=1;rope.active.rule='cage';
assert.ok(!A.kayfabeChoices(rope).includes('rope'));
rope.active.rule='standard';
assert.ok(A.kayfabeCall(rope,'rope'));assert.match(rope.log,/Fingers on the bottom rope/);
Object.assign(rope,{other:2,momentum:2,wind:3});
assert.ok(A.kayfabeCall(rope,'centre'));assert.equal(rope.position,'centre');
assert.ok(A.kayfabeCall(rope,'pin'));assert.equal(rope.nearFall,true);assert.equal(rope.phase,'match');
assert.ok(A.kayfabeCall(rope,'pin'));assert.equal(rope.results.at(-1).method,'pin');
const sub=A.newKayfabe('tex');A.kayfabeAngle(sub,'focus');A.kayfabeBell(sub);
Object.assign(sub,{other:1,momentum:3,holds:2});
sub.active.rule='cage';assert.ok(!A.kayfabeChoices(sub).includes('submit'));
sub.active.rule='standard';assert.ok(A.kayfabeCall(sub,'submit'));assert.equal(sub.results[0].method,'submit');
const wear=A.newKayfabe('cal');A.kayfabeAngle(wear,'heel');A.kayfabeBell(wear);
Object.assign(wear,{wind:0});wear.damage.ribs=2;A.kayfabeCall(wear,'recover');assert.equal(wear.wind,1);

for(const p of Object.keys(A.KAYFABE_CAST))for(let seed=0;seed<48;seed++){
 const r=A.newKayfabe(p,seed);
 for(let round=0;round<12;round++){
  r.round=round;
  assert.notEqual(A.kayfabeCard(r).opponent,p,'No wrestler doubles as their own scene opponent');
 }
}
const retire=A.newKayfabe('leroy');
retire.round=11;assert.equal(A.kayfabeCard(retire).opponent,'cleric');
assert.ok(A.kayfabeAngle(retire,'focus'));assert.ok(A.kayfabeBell(retire));
Object.assign(retire,{body:1,wind:1,kickouts:2,escaped:true});
retire.damage.legs=2;
assert.ok(A.kayfabeCall(retire,'strike'));
assert.equal(retire.phase,'finale');assert.equal(retire.results.at(-1).won,false);
assert.ok(A.kayfabeSignOff(retire).sacrifice);
assert.doesNotMatch(A.kayfabeSignOff(retire).outro,/champion keeps the belt/);
const priorLeroy=A.newKayfabe('leroy');
Object.assign(priorLeroy,{champion:'leroy',lastChampion:'merc',round:8,
 results:Array.from({length:8},()=>({opponent:'merc',won:true,belt:true,method:'pin'}))});
A.kayfabeSave(priorLeroy);
assert.equal(A.kayfabeRead().champion,'merc');
assert.ok(A.kayfabeRead().results.every(x=>!x.won&&!x.belt&&x.method==='void'));
const finalHold=A.newKayfabe('leroy');finalHold.round=11;finalHold.wonQualifier=true;finalHold.champion='cal';
assert.ok(A.kayfabeAngle(finalHold,'focus'));assert.ok(A.kayfabeBell(finalHold));assert.equal(finalHold.active.belt,true);
Object.assign(finalHold,{other:1,momentum:3,holds:2});
assert.ok(A.kayfabeCall(finalHold,'submit'));
assert.equal(finalHold.results.at(-1).method,'sacrifice');
assert.equal(finalHold.champion,'cal');assert.match(A.kayfabeSignOff(finalHold).outro,/reaches to call it/);
const beforeLeroy=A.newKayfabe('cal');
beforeLeroy.field=beforeLeroy.field.filter(k=>k!=='leroy');
A.kayfabeSave(beforeLeroy);assert.deepEqual(Array.from(A.kayfabeRead().field),Array.from(beforeLeroy.field));
const older=A.newKayfabe('cal');delete older.saga;older.field=older.field.filter(k=>!['cleric','leroy'].includes(k));
A.kayfabeSave(older);assert.equal(A.kayfabeRead().player,'cal');
for(const [,js] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(js);
console.log('All 18 wrestlers, twelve-match careers, title win/defense/loss, betrayal, last chance, loss continuation, and standalone save round-trips passed.');

const previewRun=A.newKayfabe('bushido',1);
A.kayfabeAngle(previewRun,'focus');A.kayfabeBell(previewRun);
previewRun.wind=4;
const savedRun=JSON.stringify(previewRun);
const text=(run,key)=>Array.from(A.kayfabeMovePreview(run,key).effects,e=>e.text);
assert.ok(text(previewRun,'counter').includes('−3 Rival Health'));
assert.ok(text(previewRun,'hold').includes('−1 Health'));
assert.ok(text(previewRun,'hold').includes('Submission 1/2'));
assert.ok(text(previewRun,'strike').includes('−4 Rival Health'));
assert.ok(text(previewRun,'strike').includes('−2 Health'));
assert.ok(text(previewRun,'recover').includes('−1 Health'));
assert.equal(JSON.stringify(previewRun),savedRun,'Move previews must never change the real match');
for(const turn of [0,1,3]){
  const spot=JSON.parse(savedRun);Object.assign(spot,{turn,wind:3,body:8,other:7,momentum:1});
  const fingerprints=['counter','hold','strike','recover'].map(key=>text(spot,key).join('|'));
  assert.equal(new Set(fingerprints).size,4,'Every action has a distinct trade-off against '+A.kayfabeTell(spot));
}
const route=JSON.parse(savedRun);
for(const key of ['hold','hold','strike','counter','submit']){
  assert.ok(A.kayfabeChoices(route).includes(key),'Submission route should allow '+key);
  assert.ok(A.kayfabeCall(route,key));
}
assert.equal(route.results.at(-1).method,'submit','Hold on a rush can help earn a real submission win');
console.log('Four distinct forecasts against each tell, a mixed-move submission route, and immutability verified.');
