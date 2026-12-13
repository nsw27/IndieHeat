const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[2048,1152],[1366,768],[1024,576],[390,844],[844,390]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',error=>errors.push(error.message));
   await page.goto(process.env.GAME_URL||'http://127.0.0.1:8953/?fast=1');
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,mon:40,bod:19,monthN:1});
    s.scene=story.findIndex(x=>x.loc==='Art & Comic Expo');s.step=3;s.stageSeen=3;
    // Reproduce a legacy save with the old knowledge flag but no named act.
    Object.assign(s.f,{knewDouble:true,ring:3});buildTimeline();updateBars();show();
   });
   await page.getByRole('button',{name:/Skip this date/}).click();
   const result=await page.evaluate(()=>{
     const box=$('dbox').getBoundingClientRect(), next=$('choices').querySelector('button').getBoundingClientRect();
     return {height:box.height,next:next.bottom,gap:next.top-box.bottom};
   });
   assert.ok(result.height<height*.69 && result.next<=height+1 && result.gap<36,JSON.stringify(result));
   await page.getByRole('button',{name:'Continue',exact:true}).click();
   const layout=()=>page.evaluate(()=>{
    const list=$('bookingList'), bounds=list.getBoundingClientRect(), lock=$('lockBtn').getBoundingClientRect();
    const cards=[...$('offers').querySelectorAll('.offer')].map(b=>b.getBoundingClientRect());
    return {visible:cards.filter(b=>b.top>=bounds.top&&b.bottom<=bounds.bottom+1).length, count:cards.length, lock:lock.bottom,
      bounds:[bounds.top,bounds.height], first:cards[0] ? [cards[0].top,cards[0].height] : [], panel:getComputedStyle($('dbox')).display,stale:$('dialogue').textContent,
      scroll:[$('vn').querySelector('.main').scrollTop,$('choices').scrollTop,list.scrollTop,document.scrollingElement.scrollTop]};
   });
   const board=await layout();
   assert.equal(board.panel,'none');
   assert.equal(board.stale,'');
   assert.deepEqual(board.scroll,[0,0,0,0]);
   assert.ok(board.lock<=height+1,width+'x'+height+' '+JSON.stringify(board));
   assert.ok(board.visible>0,width+'x'+height+' '+JSON.stringify(board));
   if(width>=1366)assert.equal(board.visible,board.count,width+'x'+height+' '+JSON.stringify(board));
   const offers=page.locator('#offers');
   if(board.count){
    assert.ok(await offers.locator('.of').first().isHidden());
    await page.getByRole('button',{name:'Show offer details'}).click();
    assert.ok(await offers.locator('.of').first().isVisible());
    await page.getByRole('button',{name:'Hide offer details'}).click();
    assert.ok(await offers.locator('.of').first().isHidden());
   }
   await page.locator('summary').filter({hasText:/Booking messages|About this month/}).click();
   assert.doesNotMatch(await page.locator('details.booking-messages').innerText(),/masked wrestler|hood/i);
   await page.evaluate(()=>{s.mercName='Merc';s.f.mercCount=1;renderBoard();});
   await page.locator('summary').filter({hasText:/Booking messages|About this month/}).click();
   assert.match(await page.locator('details.booking-messages').innerText(),/Merc · 1 night under the hood/);
   await page.reload(); await page.getByRole('button',{name:'Continue',exact:true}).click();
   assert.equal((await layout()).stale,'');
   assert.deepEqual(errors,[]);
   console.log(width+'x'+height+': short result fits; board only scrolls offers, details available, hood withheld until named, save/resume clean.');
   await page.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
