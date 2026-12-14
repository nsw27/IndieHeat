const {readFileSync}=require('node:fs'),{resolve}=require('node:path');
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const file=p=>readFileSync(resolve(__dirname,'..',p));
const html=file('index.html').toString();
const box={};
vm.runInNewContext(file('bout.js').toString()+'\n'+html.slice(html.indexOf('const NAMED_WRESTLER_REACTIONS='),html.indexOf('function namedWrestlerArt(')),box);
const match=(name,b)=>box.matchReactionArt(b,name);
test('the four named wrestlers only use reaction art on their own active beat',()=>{
  const camera={phase:2,reelAgenda:true,reelPlan:'trade',trust:0,wind:1,heat:1};
  assert.match(match('Shane Danger',camera),/shane-camera-pose/);
  assert.equal(match('Shane Danger',{...camera,trust:3,wind:3,heat:3}),'');
  assert.equal(match('Kid Venom',camera),'');
  assert.match(match('Tex Wilde',{phase:1,storySpot:'veteran'}),/tex-pressure-pose/);
  assert.match(match('Nate Vale',{phase:1,rookieReset:'lost'}),/nate-reset-pose/);
  assert.equal(match('Nate Vale',{phase:1,rookieReset:'recovered'}),'');
  assert.match(match('Cal Mercer',{phase:1,botchedSpot:true}),/cal-stumble-pose/);
  assert.equal(match('Cal Mercer',{phase:1,botchedSpot:true,tag:{}}),'');
  assert.equal(match('Cal Mercer',{phase:1,botchedSpot:true,last:{result:{}}}),'');
  assert.match(box.storyReactionArt('Nate Vale',{t:'line',ctx:{loc:'The Rookie’s Corner'},mood:'s'}),/nate-reset-pose/);
  assert.equal(box.storyReactionArt('Cal Mercer',{t:'line',ctx:{loc:'The Rookie’s Corner'},mood:'s'}),'');
});
test('Robby, Rocco, and Connor only switch art in their scenes',()=>{
  assert.match(match('Robby',{tag:{},johnnyAngle:true,turnDisplayed:true,last:{result:{}}}),/robby-turn-pose/);
  assert.equal(match('Robby',{tag:{},johnnyAngle:true,last:{result:{}}}),'');
  assert.equal(match('Robby',{turnDisplayed:true}),'');
  assert.match(match('Rocco Steel',{phase:1,caller:'bully'}),/rocco-pressure-pose/);
  assert.equal(match('Rocco Steel',{phase:0,caller:'bully'}),'');
  assert.equal(match('Redgum Regular',{phase:1,caller:'bully'}),'');
  assert.match(box.storyReactionArt('Connor',{t:'line',ctx:{loc:'Connor’s Mate'},mood:'s'}),/connor-appeal-pose/);
  assert.equal(box.storyReactionArt('Connor',{t:'line',ctx:{loc:'The Split'},mood:'s'}),'');
});
test('every new ring reaction is bundled, transparent, and measured for the VS portrait',()=>{
  const frames=file('portrait-frames.js').toString();
  const paths=html.slice(html.indexOf('const NAMED_WRESTLER_REACTIONS='),html.indexOf('function matchReactionArt')).match(/assets\/(?:wrestlers|robby)\/[^']+\.webp/g);
  assert.equal(paths.length,7);
  for(const path of paths){
    const art=file(path);
    assert.equal(art.toString('ascii',8,12),'WEBP');
    assert.ok(art.includes(Buffer.from('ALPH')) || art.includes(Buffer.from('VP8L')),'No alpha data in '+path);
    assert.ok(frames.includes('"'+path+'"'));
  }
  assert.match(html,/setRingOpponent\(b.drill \? null : team \? team\.oppLegal : reactionArt/);
});
