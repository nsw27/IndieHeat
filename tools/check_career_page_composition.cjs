const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
 try {
  for(const [width,height] of [[2048,1152],[1366,768],[844,390],[390,844],[360,640]]) {
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});page.setDefaultTimeout(6000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
   await page.evaluate(()=>{
    s=freshState();s.name='Andrew';s.ringName='Bushido';s.scene=story.findIndex(sc=>sc.stage===4);s.stageSeen=4;s.sk=8;s.f.sheetLesson=true;
    s.mo={n:2,stage:4,wk:0,played:0,picked:[],intro:'A new month',cal:[{},{},{},{}],offers:[
     {id:'wal',v:'awf',w:0,name:'WAL at the hall',flav:'Training crew is on the card.'},
     {id:'hall',v:'pcyc',w:0,name:'Kestrel Youth Hall',flav:'Work the opener.'},
     {id:'camera',v:'av',w:1,name:'Framehouse Wrestling',flav:'A working camera at ringside.'},
     {id:'coast',v:'widebay',w:3,name:'Coastal League Wrestling',flav:'Travel to Ternhaven.'}
    ]};
    s.mon=200;s.mode='board';$('nm').textContent=s.name;buildTimeline();updateBars();show();
   });
   const filter=page.getByRole('combobox',{name:'Show booking offers by weekend'});
   const shown=()=>page.locator('#offers .offer:visible').count();
   const card=id=>page.locator('.offer[data-id="'+id+'"]');
   assert.equal(await shown(),4);
   await filter.selectOption('0');assert.equal(await shown(),2);await card('wal').click();
   assert.equal(await shown(),2,'selecting a card does not reset the filter');
   const reserve=await page.locator('#boardReserve').textContent();
   assert.equal(await page.locator('#bookingPicked').textContent(),'1 / 3 dates selected');
   await filter.selectOption('2');assert.equal(await shown(),0);assert.match(await page.locator('.filter-empty').textContent(),/No offers this weekend/);
   await filter.selectOption('1');assert.equal(await shown(),1);await card('camera').click();
   await filter.selectOption('all');assert.equal(await shown(),4);
   assert.equal(await card('wal').getAttribute('aria-pressed'),'true');
   assert.equal(await card('camera').getAttribute('aria-pressed'),'true');
   assert.notEqual(await page.locator('#boardReserve').textContent(),reserve);
   assert.equal(await page.locator('#bookingPicked').textContent(),'2 / 3 dates selected');
   const footer=await page.locator('#lockBtn').boundingBox();
   assert.ok(footer.y>=0&&footer.y+footer.height<=height+1,'booking action stays visible');
   assert.equal(await page.locator('.filter-empty').isVisible(),false);
   await page.getByRole('button',{name:'Promotions guide'}).click();assert.ok(await page.locator('#careerNotebook').isVisible());
   await page.getByRole('button',{name:'Resume',exact:true}).click();
   assert.deepEqual(errors,[]);
   await page.close();console.log(width+'×'+height+': filter, empty weekends, reserved fares, fixed footer and notebook passed.');
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
