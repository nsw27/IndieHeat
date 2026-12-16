const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const {resolve}=require('node:path');
const url=process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href;

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for (const [width,height] of [[1366,768],[1024,576]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(6000);
   await page.goto(url+'?fast');
   const btn=name=>page.getByRole('button',{name,exact:typeof name==='string'});
   const words=()=>page.locator('#dialogue').textContent();
   await page.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:6});
    s.scene=story.findIndex(sc=>sc.loc==='The Line');
    s.step=story[s.scene].steps.findIndex(st=>st.beats===charityIntervalBeats);
    s.f.builtLocals=true;
    showScreen('play');updateBars();buildTimeline();show();finishTyping();
   });
   assert.match(await words(),/Mara drove down/);
   assert.equal(await page.locator('#vn').getAttribute('data-scene'),'maraCharityBackstage');
   await btn('Continue').click();
   assert.match(await words(),/get a drink/);
   await btn('Continue').click();
   assert.match(await words(),/No.*tell both of us/s);
   assert.equal(await page.locator('#speaker').textContent(),'Mara Holt');
   assert.deepEqual(await page.evaluate(async()=>{
     const urls=[castArt('mara','d'),MOMENTS.maraCharityBackstage.src];
     for(const src of urls){const im=new Image();im.src=artworkURL(src);await im.decode();if(!im.naturalWidth)throw Error(src);}
     return [!!s.peopleMet.mara,charityIntervalBeats({...s,f:{}}).length];
   }),[true,1]);

   const seed=(money,body=80)=>page.evaluate(({money,body})=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,stageSeen:5,mon:money,bod:body});
    s.scene=story.findIndex(sc=>sc.stage===5);openMonth();s.mode=null;
    const duty={t:'duty',v:'awf',opp:'Tex Wilde',w:0,ctx:{loc:'WAL',place:'Curtain',bg:'walHall'}};
    const next=L('narr','First booking payout still queued',null,{ctx:duty.ctx});
    s.q=[duty,next];s.qi=0;
    showScreen('play');updateBars();buildTimeline();renderQ();finishTyping();save();
   },{money,body});
   await seed(79);
   assert.equal(await btn(/^Work twice tonight/).count(),0);
   await seed(10,20);
   assert.equal(await btn(/^Work twice tonight/).count(),0);
   await seed(10);
   await btn(/^Keep it to one match/).click();
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.bod,s.q.some(it=>it.t==='bout')]),[10,80,false]);
   await seed(10);
   assert.match(await btn(/^Work twice tonight/).textContent(),/\$35 extra.*less Stamina/s);
   await btn(/^Work twice tonight/).click();
   await page.reload();await page.locator('#contBtn').click();
   await page.locator('#nameIn').fill('Merc');
   await btn('Set the masked name').click();
   assert.match(await words(),/come back as Merc.*\$35.*babyface goes over/s);
   assert.deepEqual(await page.evaluate(()=>{const it=s.q.find(x=>x.t==='bout');return [s.mon,it.b.mask,it.b.paidDouble,it.b.finish,s.f.paidDoubleMonth===s.monthN,paidDoubleAvailable(s,{v:'awf',w:1})];}),[10,true,true,'loss',true,false]);
   await page.evaluate(()=>{
    const it=s.q.find(x=>x.t==='bout');
    s.qi=s.q.indexOf(it);
    Object.assign(it.b,{phase:3,wind:1,heat:3,trust:3,position:'centre',ring:'standard'});
    renderQ();finishTyping();
   });
   await page.locator('[data-move="heel-finish-simple"]').click();
   await page.waitForFunction(()=>s.q[s.qi].b.last?.result!=null);
   await page.waitForFunction(()=>$('choices').querySelector('button')?.disabled===false);
   await page.locator("#choices button").first().click();
   assert.match(await words(),/extra \$35/);
   const after=await page.evaluate(()=>[s.mon,s.bod]);
   assert.equal(after[0],45);assert.ok(after[1]<80);
   await page.reload();await page.locator('#contBtn').click();
   assert.deepEqual(await page.evaluate(()=>[s.mon,s.bod]),after);
   await page.evaluate(()=>finishTyping());
   await btn('Continue').click();
   assert.match(await words(),/First booking payout still queued/);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': Mara and her art, funded and injured gates, declining, masked name on reload, twice worked and paid once');
   await page.close();
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1;});
