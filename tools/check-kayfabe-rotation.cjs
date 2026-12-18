const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../index.html'),'utf8');
const names='shane rocco tex damian cal nate lucky connor bull duke accountant clean crimson robby bushido merc cleric leroy'.split(' ');
const ctx=vm.createContext({KAYFABE_CAST:Object.fromEntries(names.map(k=>[k,{name:k}]))});
const piece=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b));
vm.runInContext(piece('const KAYFABE_EPISODES=', 'const KAYFABE_ANGLES=')+piece('function newKayfabe(', 'function kayfabeAngle('),ctx);
let checks=0, repeats={};
for(const seed of [...Array(18).keys()])for(const player of names)for(const route of ['ally','solo','recruit','enthrall','alone'])for(const wins of [0,4,12]){
 const r=ctx.newKayfabe(player,seed);r.angles[3]=route;
 if(route==='solo')r.saga.possessed=r.field.find(x=>![r.rival,r.ally,r.initialChampion,'cleric'].includes(x));
 for(r.round=0;r.round<12;r.round++){
   const card=ctx.kayfabeCard(r), old=r.results.at(-1)?.opponent;checks++;
   assert.notEqual(card.opponent,player);
   if(player==='leroy')assert.ok(!['bushido','merc'].includes(card.opponent));
   if(['bushido','merc'].includes(player))assert.notEqual(card.opponent,'leroy');
   if(card.opponent===old){
    repeats[r.round]=(repeats[r.round]||0)+1;
    assert.match(card.story,/rematch/i);
    assert.ok(card.belt||[5,6,10,11].includes(r.round));
   }
   assert.deepEqual(card,ctx.kayfabeCard(r)); // reload/re-render stable
   const won=r.round<wins;r.results.push({opponent:card.opponent,won});
   if(won&&card.belt){r.lastChampion=r.champion;r.champion=r.player;} 
   if(won&&[6,10].includes(r.round))r.wonQualifier=true;
 }
}
console.log({checks,repeats});
