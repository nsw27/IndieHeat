const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
  try {
    for (const [width,height] of [[1366,768],[1280,720],[1024,576],[1280,480]]) {
      const context=await browser.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
      const page=await context.newPage(),errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
      const stage=async (label, photo)=>page.evaluate(({label,photo})=>{
        s=freshState();
        s.scene=story.findIndex(row=>row.loc==='Moving North');
        const sc=story[s.scene];
        Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,bod:70,mon:152,stageSeen:sc.stage,step:sc.steps.findIndex(row=>row.label===label)});
        if (photo) s.f[photo]=true;
        showScreen('play');buildTimeline();show();finishTyping();
      },{label,photo});
      for (const [label,flag,match] of [
        [/get the tan/i,'photoTan',/\+1 Opening Crowd.*not at practice/i],
        [/go shirtless/i,'photoNatural',/no cost and no in-ring bonus/i],
        [/wear the singlet/i,'photoSinglet',/\+1 Starting Stamina.*up to 6/i]
      ]) {
        await stage('The photo');
        const card=page.locator('#choices button').filter({hasText:label});
        assert.match(await card.innerText(),match);
        await card.click();
        const rematch=await page.evaluate(flag=>{
          const chosen=s.f[flag];
          s.q=null;s.res=null;s.qi=0;
          s.scene=story.findIndex(sc=>sc.steps.some(row=>row.bout==='redo'));s.stageSeen=story[s.scene].stage;s.chapterPending=null;
          s.step=story[s.scene].steps.findIndex(row=>row.bout==='redo');
          show();
          const match=s.q.find(row=>row.t==='bout');
          return [chosen,match.opp,match.b.heat,match.b.wind-storyBaseStamina(s.bod)];
        },flag);
        assert.deepEqual(rematch,[true,'Cal Mercer',flag==='photoTan'?1:0,flag==='photoSinglet'?1:0]);
      }
      for (const [label,photo,wind,trust] of [
        [/sit out the last/i,'photoTan',4,2],
        [/ask for one thing/i,'photoSinglet',4,3],
        [/pay the veteran/i,'photoNatural',2,2],
        [/do the last round/i,'photoTan',2,2]
      ]) {
        await stage('The last round in the shed',photo);
        const card=page.locator('#choices button').filter({hasText:label});
        assert.match(await card.innerText(),new RegExp(wind+'/6 Stamina'));
        await card.click();
        const practice=await page.evaluate(()=>{
          s.q=null;s.res=null;s.qi=0;
          s.scene=story.findIndex(sc=>sc.steps.some(row=>row.bout==='shedPractice'));s.stageSeen=story[s.scene].stage;s.chapterPending=null;
          s.step=story[s.scene].steps.findIndex(row=>row.bout==='shedPractice');
          show();
          const match=s.q.find(row=>row.t==='bout');
          return [match.opp,match.b.wind,match.b.trust,match.b.heat];
        });
        assert.deepEqual(practice,['Redgum Trainee',wind,trust,0]);
      }
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(width+'×'+height+': all Redgum photo and practice cards agree with their actual match.');
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
