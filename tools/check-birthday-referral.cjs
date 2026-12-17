const a=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});try{
const p=await b.newPage({viewport:{width:1024,height:576},reducedMotion:'reduce'});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.route('**/*', r=>r.request().resourceType()==='image' ? r.fulfill({status:200,contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48"/>'}) : r.continue());
await p.goto(process.env.GAME_URL+'?fast');
const click=async x=>{const l=typeof x==='string'?p.locator(x).first():p.getByRole('button',{name:x}).first();await l.evaluate(el=>el.click(),null,{timeout:7000});await p.evaluate(()=>finishTyping())};
const cont=()=>click('#choices [data-primary=cont]');
await p.evaluate(()=>{s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,mon:255,bod:75,stageSeen:2,scene:story.findIndex(sc=>sc.loc==='Pay Week')});s.step=story[s.scene].steps.findIndex(st=>st.label==='Balancing it');buildTimeline();showScreen('play');show();finishTyping()});
await click(/Take the extra shifts and give up/);
a.equal(await p.evaluate(()=>s.f.missedKestrelShift),true);
for(let i=0;i<20&&!await p.getByRole('button',{name:/Help put up the ring/}).count();i++){
 if(await p.locator('#chapter.active').count())await click('#chBtn');else {console.log(await p.evaluate(()=>({loc:$("loc")?.textContent,box:$("choices").innerText,scene:s.q?.[s.qi]?.t})));await cont();}
}
await click(/Help put up the ring/);
a.equal(await p.evaluate(()=>s.f.kestrelMakeupCrew),true);
// Check the independent, no-tape referral on its own; re-enter via the real booking board.
await p.evaluate(()=>{s.q=null;s.qi=0;s.res=null;s.mode=null;s.mo=null;s.stageSeen=3;s.monthN=2;s.f.paidTntIntro=true;s.f.hallMatchOnTape=false;s.f.publicMatchWorked=false;s.f.bookingTape=false;openMonth();show()});
a.match(await p.locator('.party-board-message').innerText(),/Referred by the Kestrel ring crew/);
await click(/Read party offer/);
a.match(await p.locator('dialog[open]').innerText(),/ring crew gave me your name[\s\S]*\$38 total|\$38 total[\s\S]*ring crew gave me your name/);
await p.keyboard.press('Escape');
const id=await p.evaluate(()=>s.mo.offers.find(o=>o.carny==='party').id);
await click('.offer[data-id='+id+']');await click('#lockBtn');
const text=()=>p.locator('#dialogue').textContent();
for(let i=0;i<35;i++){
 if(/Kestrel ring crew had good things/.test(await text()))break;
 if(await p.locator('#acts [data-k=work]').count())await click('#acts [data-k=work]');
 else if(await p.getByRole("button",{name:/Clock off and go home/}).count())await click(/Clock off and go home/);
 else {console.log(await p.evaluate(()=>({loc:$("loc")?.textContent,box:$("choices").innerText,scene:s.q?.[s.qi]?.t})));await cont();}
}
a.match(await text(),/Kestrel ring crew had good things/);
const cash=await p.evaluate(()=>s.mon);
await cont();a.match(await text(),/\$20 aside for return fuel/);
a.equal(await p.evaluate(()=>s.mon),cash-20);
await cont();a.match(await text(),/\$18 on tape and mat cleaner/);
a.equal(await p.evaluate(()=>s.mon),cash-38);
await cont();await click('[data-party-crew=cover]');
for(let i=0;i<12&&!await p.getByRole('button',{name:/Walk through the match together/}).count();i++)await cont();
await click(/Walk through the match together/);
for(let j=0;j<8&&!await p.locator('#vn.in-bout').count();j++){console.log('pre-bell',await p.evaluate(()=>[s.q[s.qi].t,$('choices').innerText]));await p.locator('#choices [data-primary=cont]').first().evaluate(el=>el.click(),null,{timeout:3500});await p.evaluate(()=>finishTyping());}
console.log('booking and charges passed; match:',await p.evaluate(()=>[s.q[s.qi].opp,s.q[s.qi].b.finish,s.q[s.qi].b.phase]));
for(let i=0;i<16&&await p.locator('#vn.in-bout').count();i++){
 const state=await p.evaluate(()=>{const b=s.q[s.qi].b;return {phase:b.phase,showing:b.showing,last:b.last?.move,actions:[...$('choices').querySelectorAll('[data-move]:enabled')].map(x=>x.dataset.move)}});
 console.log(state);
 const action=state.actions.includes('safe-singles')?'safe-singles':state.actions.includes('booked')?'booked':state.actions[0];
 if(action){
   if(await p.locator('.move-slide-confirm').count()){
    const targets=await p.locator('.move-slide-arrow').count();
    for(let j=0;j<8&&action==='safe-singles'&&targets;j++){
      if(/simple cover/i.test(await p.locator('.move-slide-card[data-current-call]').innerText()))break;
      await p.locator('.move-slide-arrow').last().evaluate(el=>el.click());
    }
    await click('.move-slide-confirm');
   } else await click('[data-move="'+action+'"]');
 }
 else {await p.waitForTimeout(850);await click('#choices button:enabled');}
}
a.equal(await p.locator('#vn.in-bout').count(),0);
console.log('recap',await p.locator('#resultHeading').textContent(),await text());
a.match(await text(),/cake|party|kids|pin/i);
await cont();await click('[data-party-choice=photos]');
a.equal(await p.evaluate(()=>s.mon),cash-38+20);
a.match(await p.locator('.show-envelope').innerText(),/Cash received[\s\S]*\$20/);
a.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
