const {readFileSync}=require('node:fs'),{resolve}=require('node:path');
const {test}=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const file=p=>readFileSync(resolve(__dirname,'..',p),'utf8');
const html=file('index.html'), js=file('bout.js');
const box={};
vm.runInNewContext(js+'\n'+html.slice(html.indexOf('function lockedMatchAdvice('),html.indexOf('function readMatchJob(')),box);
const showboat=(heat,wind,trust=1)=>Object.assign(box.startBout({body:80,finish:'loss',caller:'showboat'}),
  {phase:2,heat,wind,trust,reelAgenda:true,reelPlan:'trade',sixBeat:true});
test('a stolen comeback keeps its locked card visible and leaves a playable exit first',()=>{
  const b=showboat(1,0), cards=box.boutOptions(b,{includeLocked:true});
  assert.equal(cards[0][0],'reel-let-go');
  assert.equal(cards[1][0],'reel-take-back');
  assert.deepEqual(Array.from(cards[1][2]),['Crowd 1/3','Stamina 0/3']);
  assert.equal(box.boutOptions(b).length,1);
  const before=JSON.stringify(b);
  assert.equal(box.wrestleBeat(b,'reel-take-back'),false);
  assert.equal(JSON.stringify(b),before);
  assert.match(box.lockedMatchAdvice(cards[1][0],cards[1][2],cards),/agreed finish/);
  assert.equal(box.wrestleBeat(b,'reel-let-go'),true);
  assert.equal(b.reelOutcome,'ceded');
});
test('when the same comeback is legal it still resolves as before',()=>{
  const b=showboat(3,3), cards=box.boutOptions(b,{includeLocked:true});
  assert.equal(cards[0][0],'reel-take-back');
  assert.equal(cards[0][2].length,0);
  assert.equal(box.wrestleBeat(b,'reel-take-back'),true);
  assert.equal(b.wind,1);assert.equal(b.reelOutcome,'reclaimed');
});
test('fallback text only recommends a reset or breath when that action is available',()=>{
  const advice=box.lockedMatchAdvice;
  assert.match(advice('slam',['Stamina 0/1'],[['audible','Reset',[]]]),/reset in centre/);
  assert.doesNotMatch(advice('slam',['Stamina 0/1'],[['audible','Reset',['Already used']]]),/reset in centre/);
  assert.match(advice('slam',['recover from injury'],[]),/Injury Map/);
  assert.match(advice('extra-finish',['Body 40/56'],[['safe-singles','Cover',[]]]),/keeps the agreed ending/);
  assert.match(js,/'catch-showboat':'Turn his pose/);
  assert.match(html,/next\.className='feature-match-progress lock-next-step'/);
});
