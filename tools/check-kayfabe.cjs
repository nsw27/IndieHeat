const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('index.html');
const start=html.indexOf('const KAYFABE_CAST');
const end=html.indexOf('/* Title screen backdrop',start);
assert.ok(start>0 && end>start);
const c=vm.createContext({});
vm.runInContext(html.slice(start,end)+'\napi={newKayfabe,kayfabeBell,kayfabeTell,kayfabeChoices,kayfabeCall,kayfabeNext,kayfabeSignOff};',c);
const A=c.api, counter={rush:'counter',brace:'hold',pose:'strike'};
assert.equal(A.newKayfabe('unknown'),null);
for(const player of ['bushido','merc']){
 const r=A.newKayfabe(player);
 assert.equal(r.ladder.includes(player),false,'No mirror in a title match');
 for(let i=0;i<3;i++){
   assert.ok(A.kayfabeBell(r));
   assert.equal(A.kayfabeCall(r,'pin'),false,'No arbitrary pins');
   for(let t=0;t<30&&r.phase==='match';t++){
     const choices=A.kayfabeChoices(r);
     assert.ok(A.kayfabeCall(r,choices.includes('pin')?'pin':r.wind?counter[A.kayfabeTell(r)]:'recover'));
     assert.ok(r.wind>=0&&r.wind<=5);
   }
   assert.equal(r.phase,i<2?'break':'champion');
   assert.equal(r.results.length,i+1);
   if(i<2)assert.ok(A.kayfabeNext(r));
 }
 assert.equal(A.kayfabeSignOff(r).heading,'And new!');
 assert.equal(A.kayfabeSignOff(r).hero,player);
}
const lost=A.newKayfabe('bushido');A.kayfabeBell(lost);
for(let i=0;i<20&&lost.phase==='match';i++){
 const tell=counter[A.kayfabeTell(lost)];
 const action=A.kayfabeChoices(lost).find(k=>k!==tell&&k!=='pin'&&k!=='recover')||'recover';
 assert.ok(A.kayfabeCall(lost,action));
}
assert.equal(lost.phase,'defeat');assert.equal(A.kayfabeSignOff(lost).hero,'shane');assert.equal(A.kayfabeNext(lost),false);
assert.ok(!html.slice(start,end).includes('save()'));
for(const [,js] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(js);
console.log('Both contenders can earn the title; missed reads can end the special. No mirror or career save writes.');
