const assert=require('node:assert/strict'), {chromium}=require('playwright');
const {pathToFileURL}=require('node:url'), {resolve}=require('node:path');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
try{
 for(const [width,height] of [[1366,768],[1024,576]]){
 const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
 p.on('pageerror',e=>console.log('PAGEERROR',e.message));
 await p.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
 const panels=await p.evaluate(()=>{
  s=freshState();
  const checks=[{who:'narr',txt:'First sentence.'},{who:'narr',txt:'Second sentence.'}];
  const variants=[{choice:true},{if:()=>false},{mail:[]},{sceneBeat:'pitch'},{who:'tnt'},
    {ctx:{bg:'show'}}].map(change=>shortStoryPanel([checks[0],{...checks[1],...change}],0,3).count);
  let candidates=[];
  story.forEach((sc,n)=>sc.steps.forEach((_,step)=>{
   if(shortStoryPanel(sc.steps,step,sc.stage).count===2)candidates.push([n,step,sc.stage]);
  }));
  return [variants, shortStoryPanel(checks,0,0).count,candidates];
 });
 assert.deepEqual(panels[0],[1,1,1,1,1,1]); assert.equal(panels[1],1);
 const [scene,step,stage]=panels[2][0]; assert.ok(panels[2].length>=4);
 const line=await p.evaluate(({scene,step,stage})=>{
  s=freshState(); Object.assign(s,{name:'Tester',scene,step,stageSeen:stage});show();
  return {shown:$('dialogue').textContent,next:shortStoryPanel(story[scene].steps,step,stage).line.txt,
    save:loadSave()?.step};
 },{scene,step,stage});
 assert.equal(line.shown,line.next);assert.equal(line.save,step);
 await p.click('#choices [data-primary=cont]');
 const now=await p.evaluate(()=>[s.scene,s.step]);assert.ok(now[0]>scene||now[1]>=step+2);
 const result=await p.evaluate(()=>{
  s=freshState();Object.assign(s,{scene:8,stageSeen:3,name:'Tester',mon:200,q:[
    L('narr','First logistics sentence.'),L('narr','Second logistics sentence.'),
    L('narr','This mail remains separate.','n',{mail:[{id:'pacing',channel:'dm',sender:'Tester',subject:'Keep it',body:'Text'}]})]});
  show();return {shown:$('dialogue').textContent,saved:loadSave()?.qi};
 });
 assert.equal(result.shown,'First logistics sentence. Second logistics sentence.');assert.equal(result.saved,0);
 await p.click('#choices [data-primary=cont]');
 assert.equal(await p.evaluate(()=>s.qi),2);
 assert.ok(await p.locator('#choices .week-inbox-open').isVisible());
 const family=await p.evaluate(()=>[familyNight('gym'),familyNight('gym')]);
 assert.match(family[0],/read the ending/);assert.equal(family[1],'');
 await p.evaluate(()=>{
  renderChoice({label:'Test choice',prompt:'Make the call.',options:[{t:'Try it',preview:'Give up your shift.',e:{mon:-5,bod:-1,rp:1,ow:2}}]});
 });
 const extra=await p.locator('#choices .choice-impacts strong[hidden]').count(); assert.ok(extra>=1);
 assert.equal(await p.locator('#choices .choice-impacts strong[hidden]').first().isVisible(),false);
 await p.getByRole('button',{name:'Show all effects'}).click();
 assert.equal(await p.locator('#choices .choice-impacts strong[hidden]').count(),0);
 console.log(width+'x'+height+' PASS: '+panels[2].length+' eligible authored panels, static and queue saves retain indices, mail and choices protected, family and effects checks');
 await p.close();
 }
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
