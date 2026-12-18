const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');

(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});
 try{
  for(const [width,height] of [[1366,768],[1280,480]]){
   const c=await b.newContext({viewport:{width,height},offline:true,reducedMotion:'reduce'});
   const p=await c.newPage(); const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(9000);
   await p.goto(pathToFileURL(resolve(__dirname,'../index.html')).href+'?fast');
   const seed=async(cancel,marlowe)=>p.evaluate(({cancel,marlowe})=>{
    s=freshState();s.scene=story.findIndex(sc=>sc.loc==='Pack-Down'&&sc.promotes);
    const sc=story[s.scene];
    Object.assign(s,{name:'Sam',ringName:'Sam',babyfaceNamed:true,mon:900,bod:60,rp:55,monthN:6,stageSeen:sc.stage,step:sc.steps.length-2});
    Object.assign(s.f,{showPath:true,promoteNext:true,warVenueQuote:true,cancelledShow:cancel,marloweShowRights:marlowe});
    if(!cancel)Object.assign(s.f,{warShowBooked:true,warEnvelopesPaid:true,warDoorReceipts:1475,warDoorAttendance:59,warDoorCost:1500});
    showScreen('play');buildTimeline();show();finishTyping();save();
   },{cancel,marlowe});
   const finish=()=>p.evaluate(()=>finishTyping());
   for(const [cancel,marlowe] of [[false,false],[false,true],[true,false]]){
    await seed(cancel,marlowe);const panels=[];
    while(!await p.locator('#end.active').count()){
     assert.ok(panels.length<12);
     panels.push(await p.locator('#dialogue').innerText());
     const next=p.locator('#choices button[data-primary=cont]:visible').first();
     const box=await next.boundingBox();
     assert.ok(box&&box.y>=0&&box.y+box.height<=height+1,JSON.stringify(box));
     await next.click();await finish();
    }
    const stage=panels.join('\n'), end=await p.locator('#endText').innerText();
    const notes=await p.locator('#endCareerNotes').innerText();
    if(cancel){
     assert.doesNotMatch(stage+end,/Offers start coming|you smile|takes the other end/i);
     assert.equal(await p.locator('#endTitle').textContent(),'The Room Stays Dark');
    }else{
     assert.match(stage,/nobody takes the question down/i);
     assert.match(stage,/a local business/i);
     assert.match(stage,/send it in writing/i);
     if(marlowe)assert.match(stage,/marlowe still has the matches/i);
     assert.match(end,/the rest of the room stands with them/i);
     assert.match(end,/no second flyer.*haven’t agreed to anything.*you smile\./is);
     assert.match(notes,/59 paid seats.*\$1,475.*lost \$25/is);
    }
    assert.equal(await p.evaluate(()=>s.mon),900,'Offers never create money or commit WAR to another date');
    const menu=p.locator('#againBtn');
    const menuBox=await menu.boundingBox();
    assert.ok(menuBox&&menuBox.y>=0&&menuBox.y+menuBox.height<=height+1);
    await menu.click();await p.getByRole('button',{name:/view career result/i}).click();await finish();
    assert.equal(await p.locator('#endText').innerText(),end);
    assert.equal(await p.evaluate(()=>s.mon),900);
   }
   assert.deepEqual(errors,[]);await c.close();
   console.log(width+'×'+height+': indie pushback, investor approach, cancellation exclusion and saved ending verified.');
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
