const {readFileSync}=require('node:fs'), {resolve}=require('node:path');
const {test}=require('node:test'), assert=require('node:assert/strict'), vm=require('node:vm');
const html=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const element=()=>({children:[],dataset:{},append(...nodes){this.children.push(...nodes)}});
const box={recapStage:s=>s.stageSeen,VENUES:{pcyc:{stages:[2,3]}},document:{createElement:element}};
vm.runInNewContext(html.slice(html.indexOf('function careerGoals('),html.indexOf('function recapMilestones(')),box);
const base=(stage=5)=>({stageSeen:stage,f:{publicMatchWorked:true,firstPracticeWorked:true,paidInRing:true},
  careerNumbers:{followers:10,bestVideo:65,shirts:0},venueHistory:{pcyc:{count:1}},log:[],known:{av:true}});
const get=(s,id)=>box.careerGoals(s).find(g=>g.id===id);
const active=(s,offers)=>Object.assign(s,{mode:'month',mo:{wk:0,cal:offers.map(o=>({show:o.id})),offers}});
test('keeps the early practice record; retires an unreachable Kestrel goal without erasing progress',()=>{
  const s=base();
  assert.equal(get(s,'practice').status,'done');
  assert.equal(get(s,'repeat').status,'closed');
  assert.equal(get(s,'repeat').value,1);
  assert.equal(get(base(3),'repeat').status,'open');
  s.venueHistory.pcyc.count=2;
  assert.equal(get(s,'repeat').status,'done');
});
test('a scheduled interstate match or real Framehouse date wins over a generic follower target',()=>{
  assert.equal(box.weekCareerGoal(active(base(),[{id:'x',v:'tntInter'}])).id,'road');
  assert.equal(box.weekCareerGoal(active(base(),[{id:'x',v:'av'}])).id,'framehouse');
  assert.equal(box.weekCareerGoal(active(base(),[{id:'x',v:'av',vague:true}])).id,'followers');
  const s=active(base(),[{id:'x',v:'av'}]); s.mo.cal[0].crewOnly=true;
  assert.equal(box.weekCareerGoal(s).id,'followers');
});
test('the suggested goal is first in the notebook and a ready clip gives a specific action',()=>{
  const s=base();s.f.matchHighlights='clip';
  assert.equal(box.weekCareerGoal(s).id,'views');
  assert.equal(box.renderCareerGoals(s).children[1].dataset.goal,'views');
  assert.match(get(s,'views').hint,/Cut a match reel/);
  assert.match(get(s,'followers').hint,/private pitch doesn’t gain followers/);
  delete s.f.matchHighlights;
  assert.doesNotMatch(get(s,'views').hint,/Post a promo/);
  s.completed=true;
  assert.equal(box.weekCareerGoal(s),null);
});
