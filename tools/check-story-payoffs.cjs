const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');

function part(a,z) {
  const start = src.indexOf(a);
  const end = src.indexOf(z,start+a.length);
  assert.ok(start >= 0 && end > start, a);
  return src.slice(start,end);
}
const c = vm.createContext({
  s:null,
  L:(who,txt,mood,rest)=>({who,txt,mood,...rest}),
  R:res=>res,
  ONE_OFF_CTX:{bell:{},mainEarly:{},mainLate:{},main:{},empty:{},return:{}},
  injuryRestrictions:state=>({forced:!!state.f.restricted}),
  makeBout:({ctx,...b})=>({b,ctx}),
  entranceMicQueue:()=>[],
  lingeringInjuries:()=>[],
  warRookieMatch:b=>b.storySpot==='warRookie',
});
vm.runInContext(part('function daybreakMayWrestle(','function careerPartners(')
  +part('function warPayCardText(','function cardNightResult(')
  +part('function birthdayCleanPin(','const crowdInsertSeen')
  +part('function endingFor(','</script>')
  +part('function firstTagAftermath(','function expoEntrance(')
  +'api = {daybreakFallout,johnnyLaunchAftermath,firstTagAftermath,warPayCardText,warRookieOpener,endingFor,storyMatchPayoffPlate};',c);
const api=c.api,state=(f={},bod=60)=>({f,bod,mon:100,owed:{}});
c.s=state();
const show=api.firstTagAftermath({b:{heat:3}},{});
const cheer=show.findIndex(row=>/best crowd.*all tour!.*hands together/.test(row.txt));
const cola=show.findIndex(row=>/cans just say COLA/.test(row.txt));
const pun=show.findIndex(row=>/I love a cheap pop/.test(row.txt));
assert.ok(cheer>=0 && cheer<cola && cola<pun);
assert.match(show[pun+1].txt,/Best crowd.*all tour/);
assert.equal(c.s.f.oneOffCheapPop,true);
for (const route of ['walk','worked','medical']) {
  const beats=api.daybreakFallout(route,{won:route==='worked'},'daybreak-outwork');
  assert.ok(beats.some(row=>/no-name colas/.test(row.txt)));
  assert.ok(beats.some(row=>/I’m not coming back/.test(row.txt)));
}
c.s=state();
assert.ok(api.firstTagAftermath({b:{heat:1}},{method:'medical'}).every(row=>!/cheap pop|best crowd|COLA/.test(row.txt)));
assert.equal(c.s.f.oneOffCheapPop,undefined);
assert.ok(api.johnnyLaunchAftermath(state({oneOffChips:true})).some(row=>/second one/.test(row.txt)), 'Already-played fork scenes keep their callback');
assert.ok(api.johnnyLaunchAftermath(state()).some(row=>/I miss the drives/.test(row.txt)));
assert.equal(api.johnnyLaunchAftermath(state({didshow:true})).at(-1).b.finish,'win');
assert.match(api.warPayCardText(state({oneOffReturnedRing:true})),/Wade’s tin/);
assert.doesNotMatch(api.warPayCardText(state()),/Wade/);
for (const forced of [false,true]) {
  const result=api.warRookieOpener(state({saltlineFamilyPhotos:true,restricted:forced}));
  assert.match(result[0].txt,/Saltline photo/);
  if(forced) { assert.ok(result.every(row=>!row.b)); assert.equal(result.at(-1).ctx.bg,'warNateCorner'); }
  else assert.equal(result.at(-1).b.finish,'loss','Nate gets his booked win');
}
assert.ok(api.warRookieOpener(state()).every(row=>!/Saltline/.test(row.txt||'')));
assert.match(api.endingFor(state({steppedAway:true,saltlineFamilyPhotos:true})).text,/champion of the world[\s\S]*lock screen/);
assert.doesNotMatch(api.endingFor(state({steppedAway:true})).text,/lock screen/);
const payoff=api.storyMatchPayoffPlate;
assert.equal(payoff({carny:'party',finish:'win'},{won:true},'pin',false),'partyHighFive');
assert.equal(payoff({carny:'party',finish:'win'},{won:true},'pin',true),'');
assert.equal(payoff({carny:'party',finish:'win'},{won:true,changedFinish:true},'pin',false),'');
assert.equal(payoff({carny:'party',finish:'win'},{won:true},'other',false),'');
assert.equal(payoff({storySpot:'warRookie',heat:2},{won:false},'pin',false),'warNateQuietRaise');
assert.equal(payoff({storySpot:'warRookie',heat:5},{won:false},'pin',false),'warNateHandRaise');
assert.equal(payoff({storySpot:'warRookie',heat:5},{won:true},'pin',false),'');
assert.match(src,/Robby’s promise: “And no Leroy\.”/);
const css=fs.readFileSync(path.join(__dirname,'../ui.css'),'utf8');
assert.match(css,/#game \.daybreak-reveal-art \{[\s\S]*?grid-template-columns/);
assert.doesNotMatch(css.match(/#game \.daybreak-reveal-art img \{[^}]+\}/)[0],/position:absolute/);
for (const [,js] of src.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi)) new vm.Script(js);
console.log('Story payoffs passed: tag, Daybreak stay/walk/medical, WAR payment and opener, three visual payoff paths, family ending, legacy paths and JavaScript syntax.');
