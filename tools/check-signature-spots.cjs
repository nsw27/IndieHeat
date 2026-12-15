const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const read=file=>readFileSync(join(__dirname,'..',file),'utf8');
const html=read('index.html'), bout=read('bout.js');
const section=(a,z)=>html.slice(html.indexOf(a),html.indexOf(z,html.indexOf(a)+1));
const f=new Function(bout+'\n'+section('const MOVE_BEATS','function ringMoveBeat')+'\n'+
 section('const COMIC_SIGNATURE_PLATES','function recordComicPanel')+
 '\nreturn {startBout,boutOptions,wrestleBeat,matchStatAccess,comicFrameKind,COMIC_SIGNATURE_PLATES};')();
function ready(extra={}) {
 const b=f.startBout({body:82,finish:'loss',caller:'showboat',drill:false});
 return Object.assign(b,{sixBeat:true,phase:2,wind:5,trust:3,skill:15,heat:3,position:'centre',ring:'standard',
  careerAccess:f.matchStatAccess({crowd:35,rep:40,body:82}),regional:{}},extra);
}
const heel=ready({phase:1,mask:true,heelCharacter:true,heelLed:true,heelSupport:2,heat:1,mercPowerbomb:true});
assert.ok(f.boutOptions(heel).some(([k])=>k==='merc-powerbomb'));
assert.ok(f.boutOptions({...heel,trust:1},{includeLocked:true}).find(([k])=>k==='merc-powerbomb')[2].includes('Trust 1/3'));
assert.ok(f.wrestleBeat(heel,'merc-powerbomb'));
assert.equal(heel.wind,1);assert.equal(heel.wear,2);assert.equal(heel.finish,'loss');
assert.equal(f.comicFrameKind(heel.last,heel),'powerbomb');
assert.ok(f.boutOptions({...ready(),phase:1,mask:true,heelLed:true,heelSupport:2}).every(([k])=>k!=='merc-powerbomb'));
const live=ready({expoCrossbody:true});
assert.ok(f.boutOptions(live).some(([k])=>k==='expo-crossbody'));
for(const [patch,reason] of [[{heat:2},/Crowd 2\/3/],[{regional:{knee:6}},/Knee strain/],[{conditioningSlip:true},/Conditioning/],[{trust:1},/Trust 1\/2/]]){
 const card=f.boutOptions({...live,...patch},{includeLocked:true}).find(([key])=>key==='expo-crossbody');
 assert.match(card[2].join(' · '),reason);
}
assert.ok(f.wrestleBeat(live,'expo-crossbody',{delivery:{kind:'crossbody',quality:'hit'}}));
assert.equal(live.wind,2);assert.equal(live.finish,'loss');
assert.equal(f.comicFrameKind(live.last,live),'crossbody');
const miss=ready({expoCrossbody:true});
assert.ok(f.wrestleBeat(miss,'expo-crossbody',{delivery:{kind:'crossbody',quality:'late'}}));
assert.equal(miss.last.motion,'bump');assert.equal(miss.wear,1);assert.equal(miss.finish,'loss');
assert.notEqual(f.comicFrameKind(miss.last,miss),'crossbody');
assert.ok(f.COMIC_SIGNATURE_PLATES.powerbomb.endsWith('redgum-powerbomb.webp'));
assert.ok(f.COMIC_SIGNATURE_PLATES.crossbody.endsWith('expo-top-rope-crossbody.webp'));
console.log('Distinct powerbomb and crossbody calls, timing, pose routing, locked Trust/conditioning/injury, regular options, and booked finish passed.');
