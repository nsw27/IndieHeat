const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8'), bout=fs.readFileSync(path.join(root,'bout.js'),'utf8');
const take=(a,z)=>html.slice(html.indexOf(a),html.indexOf(z,html.indexOf(a)+1));
const f=new Function(bout+'\n'+[
 take('const MOVE_BEATS','function ringMoveBeat'),
 take('const COMBAT_POSE_GEARS','function combatPoseKey'),
 take('const OPPONENT_DOWN_BY_STANCE','const OPPONENT_DOWN_CONTACT'),
 take('const PIN_POSES','const ringCoverCache'),
 take('const COMIC_PANEL_TITLE','function openComicReplay'),
 `const VENUE_ARENA={country:'country'}, EVENT_ARENA={}, ARENA_ART={country:'country',hired:'hired'};
 function pinnedOpponentStance(it){return it.right || 'assets/wrestlers/mismatched-punk.png';}
 function coverPlayer(it){return it.b.tag?.legal==='johnny'?'robby':it.b.mask?'merc':'bushido';}
 return {recordComicPanel,validComicPanels,comicActors,comicFrameKind,isDamianSuplex,startBout,wrestleBeat};`
].join('\n'))();
const live={...f.startBout({body:90,finish:'loss',caller:'showboat',drill:false,tutorial:false}),
 sixBeat:true,phase:2,heat:4,wind:5,trust:3,checked:true,position:'centre',ring:'soft',damianSuplex:true};
assert.ok(f.wrestleBeat(live,'slam',{random:()=>.1}));
assert.match(live.last.text,/snap suplex/);
assert.equal(live.last.motion,'slam');
assert.equal(live.finish,'loss');
const it={venue:'country',opp:'Damian',b:{sixBeat:true,damianSuplex:true,finish:'loss',
 last:{move:'slam',motion:'slam'}}};
f.recordComicPanel(it);
assert.equal(it.b.comicPanels[0].kind,'suplex');
assert.equal(it.b.comicPanels[0].arena,'country');
assert.equal(it.b.comicPanels[0].opponent,'assets/wrestlers/mismatched-punk.png');
it.b.last={move:'slam',motion:'bump'};
f.recordComicPanel(it);
assert.equal(it.b.comicPanels.length,1,'A failed lift is not a landed move');
it.b.last={move:'body-rebound',motion:'strike'};f.recordComicPanel(it);
assert.equal(it.b.comicPanels[1].kind,'sidekick');
assert.ok(f.comicActors(it.b.comicPanels[1]).some(([,src])=>src.endsWith('bushido-sidekick.webp')));
it.b.last={move:'booked',motion:'pin-loss',result:{won:false}};
f.recordComicPanel(it);
assert.equal(it.b.comicPanels[2].kind,'pin');
assert.equal(it.b.comicPanels[2].under,true);
assert.equal(it.b.finish,'loss');
assert.ok(f.validComicPanels(JSON.parse(JSON.stringify(it.b.comicPanels))));
assert.equal(f.validComicPanels([{...it.b.comicPanels[0],opponent:'assets/../foo.jpg'}]),false);
const tag={venue:'country',right:'assets/wrestlers/nate-ready.png',b:{sixBeat:true,mask:true,tag:{legal:'johnny'},damianSuplex:true,last:{move:'pair-hot',motion:'tag'}}};
f.recordComicPanel(tag);assert.equal(tag.b.comicPanels[0].partner,'robby');
assert.equal(tag.b.comicPanels[0].opponent,tag.right);
assert.equal(f.isDamianSuplex(tag.b),false);
for(let n=0;n<12;n++)f.recordComicPanel(it);
assert.equal(it.b.comicPanels.length,6);
assert.ok(fs.statSync(path.join(root,'assets','highlights','bushido-damian-country-suplex.webp')).size>100000);
console.log('Comic reel records actual moves, keeps the real venue and opponents, preserves the booked finish and survives serialization.');
