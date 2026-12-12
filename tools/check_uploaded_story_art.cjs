const assert = require('node:assert/strict');
const {chromium} = require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  for (const [width,height] of [[390,844],[1366,768]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',err=>errors.push(err.message));page.setDefaultTimeout(5000);
   await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
   const panel=page.locator('#momentPanel');
   const button=name=>page.getByRole('button',{name}).click();
   const next=()=>button('Continue');
   const art=async n=>{
     await page.waitForFunction(n=>{const i=document.querySelector('#momentPanel img');
       return !i.parentElement.hidden && i.src.endsWith('/'+n+'.webp') && i.complete && i.naturalWidth>(n==='expo-ring-crowd'?0:1600);
     },n);
     assert.equal(await panel.isVisible(),true,n+' visible');
     const rect=await panel.locator('img').boundingBox();
     assert.ok(rect.width>80 && rect.height>48,n+' drawable');
   };
   const noArt=async()=>assert.equal(await panel.isVisible(),false);
   const storyChoice=(label,flags={})=>page.evaluate(({label,flags})=>{
     s=freshState();s.name='Andrew';s.babyfaceNamed=true;s.mon=200;Object.assign(s.f,flags);
     s.scene=story.findIndex(sc=>sc.steps.some(st=>st.label===label));
     const sc=story[s.scene];s.stageSeen=sc.stage;s.step=sc.steps.findIndex(st=>st.label===label);
     show();
   },{label,flags});
   await page.evaluate(()=>{
     s=freshState();s.name='Andrew';s.babyfaceNamed=true;s.f.paidFirstBlock=true;
     s.scene=story.findIndex(sc=>sc.steps.some(st=>st.options?.some(o=>o.f==='reviewedTrainingTape')));
     const sc=story[s.scene];s.stageSeen=sc.stage;
     s.step=sc.steps.findIndex(st=>st.options?.some(o=>o.f==='reviewedTrainingTape'));show();
   });
   await button(/Film a few reps/); await art('training-tape-review');
   const skill=await page.evaluate(()=>s.sk);
   await page.reload();await next();await art('training-tape-review');assert.equal(await page.evaluate(()=>s.sk),skill);
   await next();await noArt();
   for (const paid of [false,true]) {
     await storyChoice('Footage and photos');await button(paid?/Pay \$55/:/clean phone photo/);
     await art(paid?'promo-shoot-paid':'promo-shoot-garage');await button('Send the photo and match');await noArt();
   }
   await storyChoice('Promo practice');await button(/Stay and try the pitch/);
   for(let i=0;i<4;i++) await next();
   await art('pole-flyer-rib');
   await storyChoice('Petrol money',{recoveryStory:true});await button(/settle up/);await art('ternhaven-unpaid-petrol');
   await storyChoice('Petrol money',{recoveryStory:true});await button(/Drive yourself/);await noArt();
   await page.evaluate(()=>{
     s=freshState();s.name='Andrew';s.babyfaceNamed=true;
     s.q=expoEntrance({ctx:{loc:'Art & Comic Expo',bg:'convention'},b:{finish:'win'}});s.qi=0;show();
   });
   await art('expo-waiting');await next();await art('expo-waiting');await next();await art('expo-ring-crowd');
   await page.evaluate(()=>{s=freshState();s.name='Andrew';s.q=storyRecoveryOpening();s.qi=3;show();});
   await art('recovery-kettle');await next();await noArt();
   for(const dance of [true,false]) {
     await page.evaluate(()=>{s=freshState();s.name='Andrew';s.q=[{t:'entrance-rib',ctx:ENTRANCE_RIB_CTX}];s.qi=0;show();});
     await button(dance?/dance out together/:/usual music/);
     if(dance){await art('ternhaven-wrong-song');await next();await art('ternhaven-dance-laugh');await next();await noArt();}
     else await noArt();
   }
   for(const clip of [true,false]) {
     await page.evaluate(()=>{s=freshState();s.name='Andrew';s.mon=500;s.q=[{t:'self-promo',ctx:SELF_PROMO_HOME}];s.qi=0;show();});
     await button(clip?/for Mack/:/Do the local wrestling podcast/);
     if(clip){await noArt();await next();await art('mack-phone-clip');}
     else await noArt();
   }
   assert.deepEqual(errors,[]);
   await page.close(); console.log(width+'×'+height+': all ten panels, alternate choices, image cleanup and tape save/resume passed.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
