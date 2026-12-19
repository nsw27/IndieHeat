const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const read=name=>fs.readFileSync(resolve(__dirname,'..',name),'utf8');
const html=read('index.html'), script=[...html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)].filter(m=>!m[1].includes('src'));
const cut=(a,b)=>{
  const start=html.indexOf(a), end=html.indexOf(b,start+a.length);
  assert.ok(start>=0 && end>start,a);
  return html.slice(start,end);
};
const c=vm.createContext({s:null});
vm.runInContext(read('bout.js')+script[1][2]
  +cut('function freshState(){','let s = freshState();')
  +cut('function matchJobHeadline','function bodyRead')
  +cut('const EXCHANGE_RECAP_LABEL','function renderPreviousExchange')
  +';api={STAGES,story,endingFor,freshState,contenderTravelRead,boutOptions,startBout,startTag,wrestleBeat,nextBoutPhase,matchJobHeadline,jobVerdict,completedExchangeReceipt};',c);
vm.runInContext("function lingeringInjuries(s){return Object.keys(s.injuries)}; function injuryRestrictions(s){return {forced:!!s.f.forcedRetirement}}; function careerPartner(){return 'Tex Wilde'}; function mentorContact(){return 'Crimson Star'};",c);
const E=c.api, sceneCount=E.story.length;
let choices=0, lines=0, fightEntries=0, calendars=0;
for(const [i,chapter] of E.STAGES.entries()){
  const scenes=E.story.filter(s=>s.stage===i);
  assert.ok(scenes.length>0,chapter.name);
  let steps=0;
  for(const scene of scenes){
    assert.ok(scene.loc && scene.bg && scene.steps.length);
    for(const st of scene.steps){
      steps++;assert.ok(st.who,scene.loc);
      if(st.txt) lines++;
      if(st.bout || st.post || st.yardLesson) fightEntries++;
      if(st.month) calendars++;
      if(st.choice){
        choices++;
        assert.ok(st.label && st.options.length,scene.loc);
        const labels=st.options.map(o=>o.t);
        assert.equal(new Set(labels).size,labels.length,st.label);
        for(const o of st.options) assert.ok(typeof o.t==='string' && o.t.trim(),st.label);
      }
    }
  }
  console.log(chapter.name+': '+scenes.length+' scenes / '+steps+' authored steps inventoried');
}
const bouts=[
  ['first practice','loss',{drill:true,tutorial:true,phase:0,sixBeat:true,format:'feature'}],
  ['Kestrel trial','loss',{hallAudition:true,sixBeat:true,format:'feature'}],
  ['birthday lawn','win',{carny:'party',sixBeat:true,format:'sprint'}],
  ['regular singles','win',{sixBeat:true,format:'feature'}],
  ['regional tag','loss',{sixBeat:true,tagFullArc:true},true],
  ['Merc','win',{mask:true,sixBeat:true,format:'sprint'}],
  ['Leroy','win',{storySpot:'daybreakLeroy',sixBeat:true,format:'sprint'}],
  ['WAR opener','loss',{storySpot:'warRookie',sixBeat:true,format:'sprint'}],
  ['Circuit singles','loss',{format:'sprint'}]
];
for(const [name,finish,patch,tag] of bouts){
  const b=Object.assign(E.startBout({body:80,finish,caller:'veteran'}),{position:'centre',ring:'standard',...patch});
  if(tag)E.startTag(b,3,'signal',null);
  let result;
  for(let turns=0;turns<18&&!result;turns++){
    const opts=E.boutOptions(b).map(x=>x[0]);
    assert.ok(opts.length,name+' phase '+b.phase);
    const safe=['pair-simple','safe-singles','war-cradle','war-payoff','daybreak-outwork','technical-cover','booked','heel-finish-simple','centre-cover','lock','turn-centre','sell','steady-comeback','flash','go-home'];
    const move=safe.find(x=>opts.includes(x))||opts[0];
    assert.ok(E.wrestleBeat(b,move,{random:()=>.99}),name+' '+move);
    result=b.last.result;
    for(const [n,max] of [[b.heat,6],[b.wind,6],[b.trust,4]])assert.ok(n>=0 && n<=max,name);
    if(!result){b.phase=b.last.holdPhase?b.phase:E.nextBoutPhase(b);b.last=null;}
  }
  assert.ok(result,name+' reaches a conclusion');
  assert.equal(result.won,finish==='win',name+' keeps the booked winner');
}
assert.match(E.matchJobHeadline({tag:{},finish:'loss'},'Opponent',false),/other team is booked to win/);
assert.equal(E.jobVerdict({finish:'loss',hallAudition:true,heat:4,trust:2},{won:false}),'Trial passed · Paid return offered');
assert.equal(E.jobVerdict({finish:'loss',hallAudition:true,heat:3,trust:2},{won:false}),'Booked pin kept · No paid return yet');
assert.equal(E.jobVerdict({finish:'win'},{won:false,opponentChanged:true}),'Opponent broke the agreement');
const cases=[
  [{showPath:true,warShowBooked:true,warRookieResult:'stopped'},'Your Own Show',/Nate still got (?:his envelope|paid)/],
  [{showPath:true,cancelledShow:true},'The Room Stays Dark',/(?:lose|keeps) the deposit/i],
  [{injuryExit:true},'Boots by the Door',/stepped away injured/i],
  [{forcedRetirement:true,cornerOnly:true},'The Body Keeps Score',/retirement/i],
  [{steppedAway:true,saltlineFamilyPhotos:true},'Saturday Is Yours',/champion of the world[\s\S]*lock screen/],
  [{},'Still on the Card',/the answer isn’t already yes/],
];
for(const [f,title,text] of cases){
  const state={...E.freshState(),name:'Andrew',ringName:'Bushido',f};
  const end=E.endingFor(state);assert.equal(end.title,title);assert.match(end.kick+' '+end.text,text);
}
const contenders=E.story.flatMap(s=>s.steps).find(st=>st.label==='One step from the belt');
assert.match(contenders.prompt({...E.freshState(),mon:50}),/\$80.*\$30 (?:short|more)/);
assert.match(E.contenderTravelRead(100),/\$20 left/);
assert.match(html,/e:\{mon:-TERNHAVEN_CONTENDER_FUEL\}/);
const receipt=E.completedExchangeReceipt({move:'rebound-catch',text:'The catch.'},['+1 Stamina']);
assert.equal(receipt.label,'Caught the rebound');assert.equal(receipt.changes[0],'+1 Stamina');
assert.equal(E.completedExchangeReceipt({result:{won:false}},[]),null);
assert.doesNotMatch(html,/delayChallenge\(nextCall,remember|Hold to read/);
assert.match(html,/advanceBout\(it,\{receipt\}\)/);
assert.match(html,/if \(warRookieMatch\(b\)\) \{\s*s\.f\.warRookieResult='stopped';\s*return \[recap\];/);
console.log(sceneCount+' scenes, '+lines+' dialogue steps, '+choices+' choices, '+fightEntries+' match entry points, '+calendars+' calendar entries; '+bouts.length+' match fixtures and '+cases.length+' ending states passed.');
