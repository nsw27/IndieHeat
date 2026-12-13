const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[390,844],[1366,768]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.setDefaultTimeout(5500);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
   const press=name=>page.getByRole('button',{name}).click();
   const next=()=>press('Continue');
   const image=async(selector,filename,visible=true)=>{
    await page.waitForFunction(({selector,filename})=>{const i=document.querySelector(selector);return i?.getAttribute('src')?.endsWith('/'+filename)&&i.complete&&i.naturalWidth>0;},{selector,filename});
    if(visible) await page.locator(selector).waitFor({state:'visible'});
   };
   const moment=file=>image('#momentPanel img',file);
   const noMoment=async()=>assert.equal(await page.locator('#momentPanel').isVisible(),false);
   for(const [who,name,mood,file] of [
    ['pwife','Tara','n','tara.png'],['pwife','Tara','a','tara-angry.png'],
    ['av','Marlowe','a','marlowe.png'],
    ['promo','CLW Promoter','h','clw-happy.png'],
    ['promo','Ternhaven Promoter','d','clw-worried.png'],
    ['promo','Ternhaven Promoter','a','clw-scheming.png'],
    ['opp','Shane Danger','n','shane-casual.png'],['opp','Connor','n','connor-casual.png'],
    ['opp','Nate Vale','n','nate-ready.png'],['opp','Cal Mercer','n','cal-ready.png'],
    ['opp','Cal Mercer','hurt','cal-frustrated.png'],['opp','Tex Wilde','n','tex-ready.png']
   ]) {
    await page.evaluate(({who,name,mood})=>{
     s=freshState();s.name='Andrew';s.babyfaceNamed=true;s.q=[L(who,'Test dialogue',mood,{nm:name,ctx:{loc:'Backstage',bg:'backstage'}})];s.qi=0;show();
    },{who,name,mood});
    await image('#portSvgR img',file,width>600);
   }
   await page.evaluate(()=>{
    s=freshState();s.name='Andrew';s.q=[L('promo','A generic booking.', 'n',{nm:'The Promoter',ctx:{loc:'Offstage',bg:'backstage'}})];s.qi=0;show();
   });
   assert.equal(await page.locator('#portSvgR img').count(),0);
   for(const [opp,expected] of [
    ['Nate Vale','nate-ready.png'],['Cal Mercer','cal-frustrated.png'],
    ['Shane Danger','shane-shrug.png'],['Connor','connor-ring.png'],['Tex Wilde','tex-ready.png']
   ]) {
    await page.evaluate(opp=>{s=freshState();s.name='Andrew';s.babyfaceNamed=true;
     s.q=[makeBout({opp,caller:'veteran',finish:'loss',venue:'awf',ctx:{loc:'WAL',bg:'walHall'}})];s.qi=0;show();
    },opp);
    await image('#portSvgR img',expected,width>600);
    await page.waitForFunction(f=>{const i=$('oppGlow');return i.dataset.fullFigure==='true'&&i.getAttribute('href')?.endsWith('/'+f);},expected);
    if(opp==="Shane Danger"){await page.evaluate(()=>{s.q[s.qi].b.phase=1;show();});await image("#portSvgR img","shane-ring.png",width>600);}
   }
   await page.evaluate(()=>{s=freshState();s.name='Andrew';s.peopleMet={terno:true,nate:true,connor:true,pwife:true,av:true};
    s.q=[L('narr','A break.','n',{ctx:{loc:'Home',bg:'home'}})];s.qi=0;show();openNotebook('people');
   });
   for(const [id,file] of [['terno','clw-scheming.png'],['nate','nate-ready.png'],['connor','connor-ring.png'],['pwife','tara.png'],['av','marlowe.png']]) await image('[data-person='+id+'] img',file);
   await page.keyboard.press('Escape');
   await page.evaluate(()=>{
    s=freshState();s.name='Andrew';s.babyfaceNamed=true;
    s.scene=story.findIndex(sc=>sc.loc==='Connor’s Mate');s.stageSeen=story[s.scene].stage;s.step=0;show();
   });
   await moment('connor-coaches.webp');await next();await noMoment();
   for (const cue of [true,false]) {
    await page.evaluate(()=>{s=freshState();s.name='Andrew';s.q=[{t:'corner-night',ctx:{loc:'The Rookie’s Corner',bg:'show'}}];s.qi=0;show();});
    await press(cue?/Tap your knee/:/front row clapping/);
    if(cue) await moment('nate-knee-cue.webp'); else await noMoment();
    await next();await image('#portSvgR img','nate-ready.png',width>600);await noMoment();
   }
   await page.evaluate(()=>{s=freshState();s.name='Andrew';s.babyfaceNamed=true;
    const ctx={loc:'The hall',bg:'backstage'};
    s.q=[R({speaker:'Pay',head:'Unpaid booking',txt:'No money.',firstPayEligible:false,ctx}),
         R({speaker:'Pay',head:'An envelope',txt:'You get paid.',firstPayEligible:true,e:{mon:35},ctx}),
         R({speaker:'Pay',head:'Another envelope',txt:'You get paid again.',firstPayEligible:true,e:{mon:35},ctx})];s.qi=0;show();
   });
   await noMoment();await next();await moment('first-pay.webp');
   const money=await page.evaluate(()=>s.mon);
   await page.reload();await next();await moment('first-pay.webp');assert.equal(await page.evaluate(()=>s.mon),money);
   await next();await noMoment();
   assert.deepEqual(errors,[]);await page.close();console.log(width+'×'+height+': named cast, all ring identities and promoters, notebook photos and gated story panels passed.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
