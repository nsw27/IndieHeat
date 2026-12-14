const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {resolve}=require('node:path');
const vm=require('node:vm');
const html=readFileSync(resolve(__dirname,'../index.html'),'utf8');
const grab=(a,b)=>html.slice(html.indexOf('function '+a+'('),html.indexOf('function '+b+'('));

function simulate(goodwill,choice){
  const it={v:'av',w:0,ctx:{loc:'Home'}};
  const make = () => ({isConnected:true,children:[],append(x){this.children.push(x)},
    replaceChildren(){this.children=[]},querySelector(){return null}});
  const nodes=new Map();
  const state={q:[it],qi:0,owed:{av:30,bcw:10},rel:{av:goodwill},mo:{cal:[{}]},log:[]};
  const box={s:state,document:{createElement:make},$:id=>{if(!nodes.has(id))nodes.set(id,make());return nodes.get(id);},
    appendChoicePreview:(el,v)=>{el.preview=v},payBalance:v=>state.owed[v],creditorLabel:v=>v,
    hideRight(){},setLeft(){},setAccent(){},stopTyping(){},renderQ(){},curStage:()=>4,
    typeText:(el,t)=>{el.textContent=t},R:r=>r};
  vm.runInNewContext(grab('backPayFollowUp','recordImpact'),box);
  box.renderDebtCollection(it);
  const button=nodes.get('choices').children.find(x=>x.textContent.startsWith(choice));
  button.onclick();
  return {state,preview:button.preview,result:state.q[0]};
}
test('compromise previews money gained and money waived, then applies the same transaction',()=>{
  const {state,preview,result}=simulate(0,'Take the transfer');
  assert.equal(preview,'$15 now · Give up the remaining $15 · Uses a weeknight');
  assert.equal(result.e.mon,15);
  assert.equal(result.debt.change,-30);
  assert.match(result.txt,/give up the other \$15/);
  assert.equal(state.mo.cal[0].gap,'collect');
  assert.equal(state.rel.av,0);
});
test('pressing for full pay reports the real transfer; shopping another tab does not spend the night',()=>{
  for (const [goodwill,cash] of [[0,0],[1,10],[3,30]]) {
    const {preview,state,result}=simulate(goodwill,'Ask them to honour');
    assert.match(preview,cash?new RegExp('^\\$'+cash+' now'):/^No transfer/);
    assert.equal(result.e.mon,cash);
    assert.equal(result.debt.change,-cash || 0);
    assert.equal(state.rel.av,goodwill-2);
  }
  const other=simulate(1,'Follow up with another');
  assert.equal(other.result.v,'bcw');
  assert.equal(other.state.mo.cal[0].gap,undefined);
  const back=simulate(1,'Put the phone down');
  assert.equal(back.result.t,'gap');
  assert.equal(back.state.mo.cal[0].gap,undefined);
});
test('the footage label matches the week action and distinguishes a pitch from a public post',()=>{
  const box={};
  vm.runInNewContext(grab('matchMediaAction','hasRingsideCamera'),box);
  assert.equal(box.matchMediaAction('clip')[0],'Cut a match reel');
  assert.match(box.matchMediaAction('clip')[1],/private pitch/);
  assert.equal(box.matchMediaAction('photo')[0],'Post your match highlights');
  assert.equal(box.availableShowMedia({f:{matchHighlights:'clip'},ca:100}),true);
  assert.equal(box.availableShowMedia({f:{matchHighlights:'photo'},ca:100}),false);
  assert.match(html,/t:matchMediaAction\(s\.f\.matchHighlights\)\[0\]/);
});
test('low and high rest rolls cannot narrate a restriction clearing before effects',()=>{
  const tail=html.slice(html.indexOf("  const map = { rest:['Rest'"),html.indexOf('function chooseFreshOpponent',html.indexOf("  const map = { rest:['Rest'")));
  const plan=tail.slice(0,tail.indexOf('\n}'));
  const box={k:'rest',w:0,pick:()=> 'You stay in.',T:{rest:[]},familyNight:()=>'',STORY_REST_GAIN:[5,7],
    ri:()=>5,s:{f:{}},R:r=>r,weekCtx:()=>({}),injuryRecoveryPlan:()=>({back:2})};
  assert.doesNotMatch(plan,/fitnessChanges|That clears/);
  let [receipt]=vm.runInNewContext('(function(){'+plan+'})()',box);
  assert.equal(receipt.e.bod,5);
  assert.equal(receipt.injuryRecovery.back,2);
  box.ri=()=>7;
  [receipt]=vm.runInNewContext('(function(){'+plan+'})()',box);
  assert.equal(receipt.e.bod,7);
  assert.match(html,/fitnessChanges\(beforeFitness,s\)/);
});
