const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('index.html'), memory=new Map();
const cut=(a,b)=>{const i=html.indexOf(a),z=html.indexOf(b,i+a.length);assert.ok(i>=0&&z>i,a);return html.slice(i,z);};
const c=vm.createContext({localStorage:{setItem:(k,v)=>memory.set(k,v),getItem:k=>memory.get(k)}});
vm.runInContext(cut('const CIRCUIT_ROSTER','const CIRCUIT_UNLOCK_KEY')+
 cut('function circuitWrestlerStand','function circuitWrestlerDown')+
 cut('const KAYFABE_SAVE','/* Title screen backdrop')+
 '\napi={KAYFABE_CAST,KAYFABE_EPISODES,newKayfabe,kayfabeBell,kayfabeTell,kayfabeChoices,kayfabeCall,kayfabeNext,kayfabeSignOff,kayfabeCard,kayfabeAngle,kayfabeAngleKeys,kayfabeSave,kayfabeRead,kayfabePackage,kayfabeMeters,KAYFABE_PACKAGES};',c);
const A=c.api, counter={rush:'counter',brace:'hold',pose:'strike'};
assert.equal(Object.keys(A.KAYFABE_CAST).length,16);
assert.equal(A.KAYFABE_EPISODES.length,12);
assert.equal(A.newKayfabe('unknown'),null);
assert.equal(A.kayfabePackage(null,'opening'),'intro');
assert.equal(A.kayfabePackage(null,'select'),'');
const visual=A.newKayfabe('merc');
for(const [month,expected] of [[3,'signing'],[4,'cage'],[5,'replay']]){
 visual.round=month;assert.equal(A.kayfabePackage(visual,'opening'),expected);
}
visual.round=11;visual.phase='finale';assert.equal(A.kayfabePackage(visual,'opening'),'finale');
for(const {art} of Object.values(A.KAYFABE_PACKAGES)){
 const p=path.resolve(__dirname,'..',art);
 assert.equal(fs.readFileSync(p).subarray(8,12).toString(),'WEBP');
}

for(const player of Object.keys(A.KAYFABE_CAST)){
 const r=A.newKayfabe(player,11);
 assert.equal(r.field.includes(player),false);
 for(let month=0;month<12;month++){
  assert.equal(r.round,month);
  const card=A.kayfabeCard(r);
  assert.notEqual(card.opponent,player);
  if(month===4)assert.equal(card.rule,'cage');
  if(month===5){assert.match(card.story,/watching your back/);assert.equal(card.opponent,r.ally);}
  if(month===7||month===8||month===11)assert.equal(card.belt,true);
  const angles=A.kayfabeAngleKeys(r);
  if(angles.length){
   assert.equal(A.kayfabeBell(r),false);
   assert.ok(A.kayfabeAngle(r,month===3?'ally':'focus'));
  }
  assert.ok(A.kayfabeBell(r));assert.equal(A.kayfabeCall(r,'pin'),false);assert.equal(A.kayfabeMeters(r).length,4);
  A.kayfabeSave(r);
  const reloaded=A.kayfabeRead();assert.equal(JSON.stringify(reloaded),JSON.stringify(r));
  for(let t=0;t<45&&r.phase==='match';t++){
   const options=A.kayfabeChoices(r);
   const key=options.includes('pin')?'pin':options.includes('signature')?'signature':options.includes('shortcut')?'shortcut':
     r.wind?counter[A.kayfabeTell(r)]:'recover';
   assert.ok(options.includes(key));assert.ok(A.kayfabeCall(r,key));assert.ok(r.wind>=0&&r.wind<=5);
  }
  assert.equal(r.results.length,month+1);assert.equal(r.results.at(-1).won,true);
  if(month<11)assert.ok(A.kayfabeNext(r));
 }
 assert.equal(r.champion,player);assert.match(A.kayfabeSignOff(r).heading,/champion/);
}
const lost=A.newKayfabe('bushido');A.kayfabeAngle(lost,'crowd');A.kayfabeBell(lost);
for(let i=0;i<20&&lost.phase==='match';i++){
 const good=counter[A.kayfabeTell(lost)];
 const action=A.kayfabeChoices(lost).find(k=>k!==good&&!['pin','recover','signature','shortcut'].includes(k))||'recover';
 assert.ok(A.kayfabeCall(lost,action));
}
assert.equal(lost.phase,'recap');assert.equal(lost.results[0].won,false);
assert.equal(A.kayfabeSignOff(lost),null);
assert.ok(A.kayfabeNext(lost),'Loss advances rather than resetting');
assert.equal(lost.round,1);
assert.equal(memory.size,1);assert.ok(memory.has('indieheat.kayfabe.season.v1'));
const late=A.newKayfabe('merc');late.round=11;assert.equal(A.kayfabeCard(late).belt,false);
late.wonQualifier=true;assert.equal(A.kayfabeCard(late).belt,true);
const defense=A.newKayfabe('bushido');defense.round=8;defense.champion='bushido';defense.lastChampion='merc';
assert.equal(A.kayfabeCard(defense).belt,true);A.kayfabeBell(defense);defense.body=2;A.kayfabeCall(defense,'strike');
assert.equal(defense.champion,'merc');assert.equal(defense.phase,'recap');
for(const [,js] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(js);
console.log('All 16 wrestlers, twelve-match careers, title win/defense/loss, betrayal, last chance, loss continuation, and standalone save round-trips passed.');
