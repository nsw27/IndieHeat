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
      page.setDefaultTimeout(8000);
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
      for (const route of ['torch-stop','title-stop','torch-clean','ordinary-stop']) {
        const queued=await page.evaluate(route=>{
          localStorage.removeItem(CIRCUIT_UNLOCK_KEY);
          s=freshState();s.scene=story.findIndex(sc=>sc.loc==='Crimson Star’s Big Swing');
          const sc=story[s.scene], torch=route.startsWith('torch'), clean=route.endsWith('clean');
          Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:120,bod:76,stageSeen:sc.stage,step:sc.steps.findIndex(st=>st.bout===(torch?'torch':'internationalTitle'))+1});
          s.f.tnt=true;
          if(torch) s.f.torchBooked=true;
          const ctx=torch?{loc:'One More With Crimson',place:'WAL · In the ring',bg:'walHall'}:
            {loc:'Crimson Star’s international show',place:'International Championship · In the ring',bg:'show'};
          const ordinary=route==='ordinary-stop';
          const it=makeBout({opp:torch?'Crimson Star':ordinary?'Cal Mercer':'Cleric Declan',finish:'win',caller:'veteran',venue:torch?'awf':ordinary?'av':'tntInter',ctx});
          if(ordinary) it.ctx={loc:'Framehouse Wrestling',place:'In the ring',bg:'framehouse'};
          Object.assign(it.b,torch?{storySpot:'torch',format:'feature',trust:3}:ordinary?{format:'feature'}:{awardCard:'international',format:'feature'});
          if(!clean) it.b.inRingInjury={site:'neck',kind:'stop'};
          const result=clean?{won:true,rep:2}:{won:false,rep:0,method:'medical'};
          s.q=finishBout(it,result);s.qi=0;
          showScreen('play');buildTimeline();renderQ();finishTyping();save();
          return s.q.map(row=>[row.t,row.txt,row.e?.mon||0,row.kind]);
        },route);
        const clean=route.endsWith('clean');
        const torch=route.startsWith('torch');
        if(route==='ordinary-stop') assert.ok(queued.some(row=>row[0]==='pay'),'A regular booking still queues its envelope options');
        else {
          assert.deepEqual(queued.map(row=>row[0]),torch?['res','line']:['res']);
          assert.ok(queued.every(row=>row[2]===0),'No pay receipt on unpaid show');
        }
        if (clean) assert.match(queued[0][1],/holds it up himself.*Circuit unlock: Crimson Star/is);
        else assert.match(queued[0][1],/no winner.*off contact/is);
        if(route==='torch-stop') assert.match(queued[1][1],/don’t owe anybody a finish.*Get checked/is);
        await page.reload();
        await page.locator('#contBtn').click();
        const state=await page.evaluate(()=>[s.mon,!!s.f.torchFinished,!!s.f.torchPassed,
          readCircuitUnlocks(s).has('crimson'),s.f.ringMedicalSite||'',!!s.f.internationalChampion,Object.values(s.venueHistory||{})[0]?.last]);
        assert.deepEqual(state,[120,torch,clean,clean,clean?'':'neck',false,clean?'Won the match':'Medical stoppage']);
        const next=page.locator('#choices button[data-primary="cont"]:visible').first();
        const bounds=await next.boundingBox();
        assert.ok(bounds&&bounds.y>=0&&bounds.y+bounds.height<=height+1,'Recap control is visible');
      }
      assert.deepEqual(errors,[]);
      await context.close();
      console.log(width+'×'+height+': clean exhibition unlock and both safety stoppages survive reload without fictional pay.');
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
