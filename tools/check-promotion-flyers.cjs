const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   p.setDefaultTimeout(9000);
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   await p.evaluate(()=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,stageSeen:4});
     s.known={awf:true,bcw:true,av:true,pcyc:true,country:true};
     showScreen('play');buildTimeline();updateBars();
     openNotebook('promotions');
   });
   assert.equal(await p.locator('.promotion-flyer').count(),6);
   assert.equal(await p.getByText('Country Hall roadshow flyer',{exact:true}).count(),0,'Duke introduction is required');
   assert.equal(await p.getByText('Cleric Declan’s interstate flyer',{exact:true}).count(),0,'Declan introduction is required');
   assert.equal(await p.locator('.promotion-flyer img').count(),0,'flyers stay small until opened');
   assert.equal(await p.locator('.promotion-card[data-venue=widebay]').count(),0,'unknown promotion does not leak');
   for(const k of ['awf','bcw','av']){
     const group=p.locator('.promotion-card[data-venue='+k+'] .promotion-flyer').first();
     await group.locator('summary').click();
     const dimensions=await group.locator('img').evaluate(async i=>{await i.decode();return [i.naturalWidth,i.naturalHeight];});
     assert.ok(dimensions[0]>=680 && dimensions[1]>=620);
     await group.locator('summary').click();
   }
   await p.keyboard.press('Escape');
   await p.evaluate(()=>{
     s.known.widebay=true;s.f.workedAsh=true;s.scene=story.findIndex(sc=>sc.loc==='The Duke');openNotebook('promotions');
   });
   for(const [label,alt] of [
     ['Kestrel Youth Hall handbill',/Gabe Ward, Damian and The Accountant/],
     ['The Shed Regulars flyer',/Rocco Steel, Lucky Lachlan and Brayden/],
     ['Country Hall roadshow flyer',/The Duke.*Shane Danger and Mister Clean/],
     ['Framehouse featured wrestlers',/Cal Mercer.*Nate Vale/],
     ['Cleric Declan’s interstate flyer',/Cleric Declan/]
   ]){
      const control=p.getByText(label,{exact:true});
      await control.click();
      await p.getByAltText(alt).evaluate(i=>i.decode());
      await control.click();
   }
   const coast=p.locator('.promotion-card[data-venue=widebay] summary');
   await coast.click();assert.equal(await p.locator('.promotion-card[data-venue=widebay] img').evaluate(async i=>{await i.decode();return i.naturalWidth;}),1060);
   await p.keyboard.press('Escape');
   await p.evaluate(()=>{
     s.q=firstTagOrigin();s.qi=0;show();finishTyping();
   });
   assert.match(await p.locator('#momentPanel img').getAttribute('alt'),/Wade Kells fills the poster/);
   await p.locator('#momentPanel img').evaluate(i=>i.decode());
   const cont=p.getByRole('button',{name:'Continue',exact:true});
   if(width>=1024)assert.ok(await cont.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
   await cont.click();
   assert.match(await p.locator('#dialogue').innerText(),/Fifty each/);
   assert.equal(await p.locator('#momentPanel').isVisible(),false,'the poster does not linger into Wade’s dialogue');
   await p.evaluate(()=>{
     s.ringName='River King';s.q=firstTagOrigin();s.qi=0;show();finishTyping();
   });
   assert.equal(await p.locator('#momentPanel').isVisible(),false,'hardcoded art not shown for a custom ring name');
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': poster decode, known promotion gate, spotlight and alias checks passed');
   await p.close();
  }
 }finally{await b.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
