const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

const scenarios=[
  {loc:'The Line',label:'The webseries',file:'daybreak-camera-terms.webp',pick:/^Pay her yourself/,cost:90,flag:'warOwned',leadin:true},
  {loc:'The Line',label:'The missing lights',file:'daybreak-missing-lights.webp',pick:/^Hire lights/,cost:80,flag:'charitySalvaged',leadin:true},
  {loc:'Your Show Night',label:'Show night',file:'your-show-budget.webp',pick:/^Scale it back/,cost:'small',flag:'smallOwnCard',promotes:true},
  {loc:'One More Saturday',label:'The Saturday booking',file:'one-more-saturday-offer.webp',pick:/^Take a month off/,cost:0,promotes:false}
];
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try{
    for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
      for(const {loc,label,file,pick,cost,flag,leadin,promotes} of scenarios){
        const base=await page.evaluate(({loc,label,leadin,promotes})=>{
          s=freshState();s.name='Andrew';s.bod=55;s.mon=300;s.babyfaceNamed=true;
          if(promotes!=null)s.f.showPath=promotes;
          s.scene=story.findIndex(sc=>sc.loc===loc);
          const sc=story[s.scene];s.stageSeen=sc.stage;s.step=sc.steps.findIndex(step=>step.label===label)-Number(!!leadin);
          showScreen('play');show();finishTyping();
          return {wallet:s.mon,small:ownCardPlan(s).smallCost};
        },{loc,label,leadin,promotes});
        if(leadin){
          await page.getByRole('button',{name:'Continue',exact:true}).click();
          await page.evaluate(()=>finishTyping());
        }
        const panel=page.locator('#momentPanel');
        await page.waitForFunction(f=>{const i=$('momentPanel').querySelector('img');return !$('momentPanel').hidden && i.src.endsWith('/'+f) && i.complete && i.naturalWidth>=1200;},file);
        const art=await panel.boundingBox();
        assert.ok(art && art.height>=112 && art.y+art.height<=height+1,width+'×'+height+' '+label+' panel bounds '+JSON.stringify(art));
        const choice=page.locator('#choices button.choice-btn').filter({hasText:pick});
        await choice.scrollIntoViewIfNeeded();
        const where=await choice.boundingBox();
        if(process.env.LATE_CAPTURE && label==='The missing lights')
          await page.screenshot({path:'/tmp/indie-late-'+width+'.png'});
        assert.ok(where && where.y>=0 && where.y+where.height<=height+1,width+'×'+height+' '+label+' choice bounds '+JSON.stringify(where));
        if(width>=940) assert.ok(art.x+art.width<where.x,'Panel does not cover actionable copy');
        await choice.click();await page.evaluate(()=>finishTyping());
        assert.equal(await panel.isVisible(),false,'Do not show the pre-decision picture as the outcome');
        assert.equal(await page.evaluate(()=>s.mon),base.wallet-(cost==='small'?base.small:cost));
        if(flag)assert.equal(await page.evaluate(key=>s.f[key],flag),true);
        await page.evaluate(()=>{
          const saved=parseSave(localStorage.getItem(SAVE_KEY));
          s=saved.s;show();finishTyping();
        });
        assert.equal(await panel.isVisible(),false);
        assert.equal(await page.evaluate(()=>s.mon),base.wallet-(cost==='small'?base.small:cost));
      }
      await page.evaluate(()=>{
        s.f.limitedDates=true;
        s.step=story[s.scene].steps.findIndex(x=>x.label==='The Saturday booking');s.res=null;
        show();finishTyping();
      });
      assert.equal(await page.locator('#momentPanel').isVisible(),false,'A skipped booking choice never displays the offer art');
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': four late-story panels, reachable choices, correct costs, save/resume and branch gating');
      await page.close();
    }
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
