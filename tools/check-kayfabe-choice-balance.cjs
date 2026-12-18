const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
   page.setDefaultTimeout(8500);page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   const click=key=>page.locator('#ktvControls [data-move='+key+']').click();
   const seed=patch=>page.evaluate(patch=>{
    openKayfabe();
    kayfabeRun=newKayfabe('bushido',1);kayfabeAngle(kayfabeRun,'focus');kayfabeBell(kayfabeRun);
    Object.assign(kayfabeRun,patch);renderKayfabe();
   },patch);
   const label=key=>page.locator('#ktvControls [data-move='+key+']').innerText();
   const checks=await page.evaluate(()=>{
     const paths=new Map();
     let outcomes=0;
     for(const name of Object.keys(KAYFABE_CAST))for(let seed=0;seed<8;seed++){
      const r=newKayfabe(name,seed);kayfabeAngle(r,'focus');kayfabeBell(r);
      for(let turn=0;turn<15 && r.phase==='match';turn++){
       const tell=kayfabeTell(r), options=kayfabeChoices(r), initial=JSON.stringify(r);
       for(const option of options){
        const copy=JSON.parse(initial), forecast=kayfabeMovePreview(r,option);
        if(!kayfabeCall(copy,option))throw Error('Invalid choice '+option);
        for(const [report,field] of [['Health','body'],['Rival Health','other'],['Stamina','wind'],['Momentum','momentum']]){
         const changed=copy[field]-r[field];
         const effects=forecast.effects.filter(x=>new RegExp('^[+−]\\d+ '+report+'$').test(x.text));
         if(changed ? !effects.some(x=>x.text===(changed>0?'+':'−')+Math.abs(changed)+' '+report) : effects.length)
           throw Error(option+' inaccurate '+report+' '+JSON.stringify({before:r[field],after:copy[field],effects}));
        }
        if(JSON.stringify(r)!==initial)throw Error('Preview mutated match');
        outcomes++;
       }
       const natural={rush:'counter',brace:'hold',pose:'strike'}[tell];
       const option=['release','kickout','rope','centre','pin',...(seed%4===3?['recover']:[]),'signature',seed%2===0?natural:'strike','recover','stay'].find(k=>options.includes(k));
       if(!option)throw Error('No playable reply: '+options);
       paths.set(option,(paths.get(option)||0)+1);
       kayfabeCall(r,option);
      }
     }
     return {outcomes,paths:[...paths]};
   });
   assert.ok(checks.outcomes>1000 && checks.paths.length>=7,JSON.stringify(checks));

   await seed({});
   assert.match(await label('counter'),/−3 Rival Health/);
   await click('counter');
   await click('counter'); // no-contact circle at the following brace
   assert.match(await label('counter'),/−2 Rival Health/);
   assert.match(await label('counter'),/Rival reads the repeat/);
   await click('counter');
   assert.equal(await page.evaluate(()=>kayfabeRun.other),3);
   assert.match(await page.locator('.ktv-callout').innerText(),/saw the repeat/);
   assert.equal(await page.locator('.ktv-impact').innerText(),'PARTLY BLOCKED!');
   assert.ok(await page.locator('#ktvControls button:enabled').evaluateAll(buttons=>buttons.every(b=>b.getBoundingClientRect().bottom<=innerHeight+1)));

   await seed({other:8,wind:5,momentum:0});
   await click('counter');await click('hold');
   assert.match(await label('counter'),/−3 Rival Health/);
   assert.doesNotMatch(await label('counter'),/reads the repeat/);

   // At max Momentum and against a three-health charge, the expensive
   // trade only remains if reading the repeated counter prevents a KO.
   await seed({other:3,momentum:3,lastAttack:null});
   assert.equal(await page.locator('#ktvControls [data-move=strike]').count(),0);
   await seed({other:3,momentum:3,lastAttack:'counter'});
   assert.match(await label('strike'),/−3 Rival Health/);
   assert.match(await label('counter'),/−2 Rival Health/);

   // Both available routes are useful: give the rival a little breath at
   // no Stamina cost, or spend the point and preserve the submission.
   await seed({other:2,momentum:2,holds:2,wind:2,position:'ropes',rivalResolve:1});
   const ropeReset=await label('pin');
   assert.match(ropeReset,/can’t pin: they can reach the rope/i);
   assert.match(ropeReset,/\+1 Stamina[\s\S]*\+1 Rival Health/);
   assert.equal(await page.locator('#ktvControls [data-move=submit]').count(),0);
   await click('centre');
   assert.match(await label('submit'),/Finishes by submission/);
   await click('submit');
   assert.equal(await page.evaluate(()=>kayfabeRun.results.at(-1).method),'submit');

   await seed({other:2,momentum:2,holds:2,wind:0,position:'ropes',rivalResolve:1});
   await click('pin');
   assert.deepEqual(await page.evaluate(()=>[kayfabeRun.position,kayfabeRun.other,kayfabeRun.wind]),['centre',3,1]);
   await seed({other:8,wind:5,holds:1});
   assert.match(await label('hold'),/Submission 2\/2 holds/);
   assert.match(await page.locator('#ktvContent .ktv-copy').first().innerText(),/Submission 1\/2 holds/);
   await page.evaluate(()=>{kayfabeRun.active.rule='cage';renderKayfabe();});
   const cageHold=await label('hold');
   assert.match(cageHold,/Cage: pinfall only/);
   assert.doesNotMatch(cageHold,/bank a hold|Submission \d/i);
   await page.evaluate(()=>{
    kayfabeRun.active.rule='singles';kayfabeRun.active.thrall=true;renderKayfabe();
   });
   assert.match(await label('hold'),/Break the spell or win by pin/);
   await page.evaluate(()=>{kayfabeRun.other=0;renderKayfabe();});
   assert.match(await label('release'),/Frees .+[\s\S]*Wins by pinfall/);
   await click('release');
   assert.equal(await page.evaluate(()=>kayfabeRun.results.at(-1).won && kayfabeRun.saga.freed),true);
   await seed({other:8,wind:0,body:4});
   await click('recover');await click('recover');
   assert.equal(await page.evaluate(()=>kayfabeRun.cover),true,'Retreating under pressure still puts you in danger');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': '+checks.outcomes+' simulated forecasts match the resolver, and live repeated attacks, safer finishes and rope choices behave as explained.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
