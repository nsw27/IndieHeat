const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const source=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const code=(start,end)=>source.slice(source.indexOf(start),source.indexOf(end,source.indexOf(start)));
const sandbox={MATCH_STAT_THRESHOLDS:{lift:56}};
require('node:vm').runInNewContext(
  code('const INJURIES =','function injuryChangeLabel(')+
  code('function injuryChangeLabel(','function recordInjuryRecovery(')+
  code('function lingeringInjuries(','function hasCoaching(')+
  code('function injuryRestrictions(','const FITNESS_RELEASE')+
  code('function weekInjuryForecast(','function storyWeekPreview(')+
  code('function weekConditionSnapshot(','function renderWeekCondition('),sandbox);
const plain=x=>JSON.parse(JSON.stringify(x));
test('the weekly overview shows named current injuries, ranked by severity',()=>{
  assert.deepEqual(plain(sandbox.weekConditionSnapshot({bod:14,injuries:{elbow:2,back:6}})),{
    injuries:[{site:'back',name:'Back',value:6,level:'Lingering'},{site:'elbow',name:'Elbow',value:2,level:'Sore'}],
    restrictions:['Short matches only','No big lifts']
  });
  assert.equal(sandbox.weekConditionSnapshot({bod:14,injuries:{shoulder:9}}).injuries[0].level,'Severe');
  assert.deepEqual(plain(sandbox.weekConditionSnapshot({bod:14,injuries:{shoulder:9}}).restrictions),['Off the card until you recover']);
});
test('low Body shows restrictions without inventing a current injury',()=>{
  assert.deepEqual(plain(sandbox.weekConditionSnapshot({bod:14})),{injuries:[],restrictions:['Short matches only','No big lifts']});
  assert.deepEqual(plain(sandbox.weekConditionSnapshot({bod:65})),{injuries:[],restrictions:[]});
});
test('rest, physio, mobility and worsening injury forecasts stay distinct and do not mutate current injuries',()=>{
  const state={bod:14,injuries:{back:6,elbow:2}};
  const forecast=k=>{
    const after={...state.injuries};
    for(const [site,n] of Object.entries(sandbox.injuryRecoveryPlan(state,k)))after[site]-=n;
    return plain(sandbox.weekInjuryForecast(state.injuries,after));
  };
  assert.deepEqual(forecast('rest').map(x=>x.label),['Elbow settles','Back −2 strain']);
  assert.deepEqual(forecast('mobility').map(x=>x.label),['Elbow −1 strain']);
  assert.deepEqual(forecast('physio').map(x=>x.label),['Back −4 strain']);
  assert.equal(forecast('physio')[0].detail,'Back strain 6 → 2');
  assert.equal(sandbox.weekInjuryForecast(state.injuries,{back:7,elbow:2})[0].label,'Back +1 strain');
  assert.deepEqual(state.injuries,{back:6,elbow:2});
});
