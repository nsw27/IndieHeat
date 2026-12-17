const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const read=f=>fs.readFileSync(resolve(__dirname,'..',f),'utf8');
const html=read('index.html');
const part=(a,z)=>{
 const start=html.indexOf(a),end=html.indexOf(z,start+a.length);
 assert.ok(start>=0 && end>start,a);
 return html.slice(start,end);
};
const nodes={boutArt:{dataset:{}},oppGlow:{},vn:{classList:{contains:()=>true}}};
const clock=[],swaps=[];
let reduced=false;
const c=vm.createContext({
 s:null,FAST:false,liveOpponentDown:null,ringOpponentPath:null,
 challengeNow:()=>0,matchMedia:()=>({matches:reduced}),$:k=>nodes[k],
 ROBBY_RING:{reel:'assets/wrestlers/robby-sell.webp'},
 LEROY_RING:{ready:'assets/leroy/ring-ready.webp'},
 ringMoveBeat:(impact)=>({slam:{delay:.40},clothesline:{delay:.13}}[impact]),
 warmRingPersona:p=>({naturalWidth:p.includes('missing')?0:320}),
 setRingOpponent:p=>{swaps.push(p);c.ringOpponentPath=p;},
 delayChallenge:(_,fn,ms)=>{const t={fn,ms,cancelled:false};clock.push(t);return t;},
 cancelChallengeJob:t=>{t.cancelled=true;}
});
vm.runInContext(part('function playerSellPlan','function startRingRecovery')
 +part('const OPPONENT_SELL_ART','function syncOpponentDown')
 +';api={playerSellPlan,opponentSellKind,opponentSellingArt,playOpponentSelling,clearOpponentSelling};',c);
const A=c.api;
function setup(motion,extra={}){
 const it={b:{last:{motion,wearBefore:0},wear:1,...extra}};
 c.s={q:[it],qi:0};c.liveOpponentDown=null;A.clearOpponentSelling();
 clock.length=0;swaps.length=0;
 return it;
}
assert.equal(A.playerSellPlan({wear:1},{motion:'bump',wearBefore:0}),'recoil');
assert.equal(A.playerSellPlan({wear:2},{motion:'bump',wearBefore:0}),'mat');
assert.equal(A.playerSellPlan({wear:0},{motion:'bump',npcAction:'slam'}),'mat');
for(const last of [{motion:'pin-loss',result:{won:false}},{motion:'bump',injuryAlert:true},{motion:'near-you'}]) {
 assert.equal(A.playerSellPlan({},last),'');assert.equal(A.opponentSellKind(last,'slam'),'');
}
const shane='assets/wrestlers/shane-ring.png';
let it=setup('strike');
A.playOpponentSelling(it,shane,shane,'clothesline',true,false);
assert.equal(clock.length,2);clock[0].fn();
assert.equal(nodes.boutArt.dataset.opponentSell,'deep');
assert.match(swaps[0],/shane-sell\.webp/);
clock[1].fn();assert.equal(swaps[1],shane);
assert.equal(nodes.boutArt.dataset.opponentSell,undefined);
const gabe='assets/wrestlers/gabe-ready.webp';
it=setup('slam');c.liveOpponentDown={last:it.b.last,item:it,mode:'impact',entry:{aspect:2},ends:1400};
A.playOpponentSelling(it,gabe,gabe,'slam',true,false);
assert.equal(clock[0].ms,1420,'The standing sell cannot cover the downed image');
clock[0].fn();assert.equal(nodes.boutArt.dataset.opponentSell,'rise');
assert.match(swaps[0],/gabe-sell\.webp/);clock[1].fn();assert.equal(swaps[1],gabe);
for(const [stance,billed,name] of [
 [shane,'Shane Danger','shane'],
 ['assets/wrestlers/bcw-brace.png','Rocco Steel','rocco']
]){
 it=setup('slam');it.opp=billed;c.liveOpponentDown={last:it.b.last,item:it,mode:'impact',entry:{aspect:2},ends:1300};
 A.playOpponentSelling(it,stance,stance,'slam',true,false);
 assert.equal(clock[0].ms,1320);
 clock[0].fn();assert.equal(swaps[0],'assets/wrestlers/'+name+'-rise.webp');
 clock[1].fn();assert.equal(swaps[1],stance);
}
const leroy='assets/leroy/ring-ready.webp';
it=setup('strike');
A.playOpponentSelling(it,leroy,leroy,'strike',true,false);clock[0].fn();
assert.equal(nodes.boutArt.dataset.opponentSell,'reel');assert.match(swaps[0],/leroy-sell\.webp/);
A.clearOpponentSelling();assert.equal(clock[1].cancelled,true);
for(const [motion,impact,flag] of [['strike','strike','reel'],['slam','slam','deep']]){
 it=setup(motion,{tag:{legal:'johnny'}});
 A.playOpponentSelling(it,'assets/wrestlers/other.webp','assets/wrestlers/other.webp',impact,true,false);
 clock[0].fn();assert.equal(swaps.length,0,'An unmatched roster member keeps their own sprite');
 assert.equal(nodes.boutArt.dataset.opponentSell,flag);
 const old=clock[1];setup(motion);nodes.boutArt.dataset.opponentSell='next';
 old.fn();assert.equal(nodes.boutArt.dataset.opponentSell,'next','Old callbacks cannot touch the next exchange');
}
it=setup('strike');reduced=true;
A.playOpponentSelling(it,shane,shane,'strike',true,false);assert.equal(clock.length,0);reduced=false;
for(const last of [{motion:'near-opp'},{motion:'strike',result:{won:true}},{motion:'strike',injuryPressure:true}]){
 it=setup(last.motion,{last});
 A.playOpponentSelling(it,shane,shane,'strike',true,false);assert.equal(clock.length,0);
}
for(const f of ['bushido-sell-recoil','bushido-sell-rise','merc-sell-recoil','merc-sell-rise']){
 assert.match(html,new RegExp(f.includes('rise')?'sell-rise':'sell-recoil'));
 assert.ok(read('assets/action-poses/'+f+'.webp').slice(8,12)==='WEBP');
}
for(const f of ['gabe','shane','leroy','tex','declan','cal','robby','damian','crimson','nate','rocco','lucky','connor','duke','bull','accountant','mister-clean','mick'])assert.ok(read('assets/wrestlers/'+f+'-sell.webp').slice(8,12)==='WEBP');
for(const [stance,billed,sprite] of [
 ['assets/wrestlers/crimson-star-ring.webp','Crimson Star','crimson'],
 ['assets/wrestlers/nate-ready.png','Nate Vale','nate'],
 ['assets/robby/robby-ring.webp','Robby','robby'],
 ['assets/wrestlers/mismatched-punk.png','Damian','damian'],
 ['assets/wrestlers/mismatched-punk.png','The Mismatch',''],
 ['assets/wrestlers/bcw-brace.png','Rocco Steel','rocco'],
 ['assets/wrestlers/bcw-thumbs.png','Lucky Lachlan','lucky'],
 ['assets/wrestlers/connor-ring.png','Connor','connor'],
 ['assets/wrestlers/bcw-scarred.png','Al “The Duke” Mercer','duke'],
 ['assets/wrestlers/bcw-scarred.png','An unnamed wrestler',''],
 ['assets/wrestlers/arrogant-red-white.png','Brayden "The Bull" Hart','bull'],
 ['assets/wrestlers/arrogant-red-white.png','Nico Voss',''],
 ['assets/wrestlers/royal-purple.png','The Accountant','accountant'],
 ['assets/wrestlers/royal-purple.png','Brother Cade',''],
 ['assets/wrestlers/k-crouch.png','Mister Clean','mister-clean'],
 ['assets/wrestlers/roaring-purple.png','Mick “The Rig” Doyle','mick']
]){
 const bout=setup('strike');bout.opp=billed;
 A.playOpponentSelling(bout,stance,stance,'strike',true,false);
 clock[0].fn();
 assert.equal(swaps[0],sprite?'assets/wrestlers/'+sprite+'-sell.webp':undefined);
 clock[1].fn();
 if(sprite)assert.equal(swaps[1],stance);
}
const rocco='assets/wrestlers/bcw-brace.png';
for(const phase of [0,1]){
 const bout=setup('strike',{tag:{legal:'you'},phase});bout.opp='Rocco Steel';
 A.playOpponentSelling(bout,rocco,rocco,'strike',true,false);
 clock[0].fn();
 assert.equal(swaps[0],phase===0?'assets/wrestlers/rocco-sell.webp':undefined);
}
assert.match(html,/lightTagHit\?'reel':partnerMood/);
assert.match(html,/!ownerArt\)return false; \/\/ Don't swap another billed wrestler/);
for(const [,js] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(js);
console.log('Light/forceful hits, grounded recovery, named sprites, same-kit fallback, tag opponents, pin/injury isolation and stale jobs passed.');
