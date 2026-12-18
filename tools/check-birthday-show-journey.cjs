const a=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--disable-gpu']});try{
for(const [width,height] of process.env.JOURNEY_SIZE?[process.env.JOURNEY_SIZE.split("x").map(Number)]:[[1366,768],[1280,480]]){
const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
const errors=[];p.on('pageerror',e=>errors.push(e.message));
await p.addInitScript(()=>{Math.random=()=>.5;}); // Reproduce the longer Shane unlock recap.
await p.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
const click=async x=>{const l=typeof x==='string'?p.locator(x).first():p.getByRole('button',{name:x}).first();await l.evaluate(el=>el.click(),null,{timeout:7000});await p.evaluate(()=>finishTyping())};
const cont=()=>click('#choices [data-primary=cont]');
const fit=async (loc,step)=>{
 const rect=await p.locator(loc).first().boundingBox();
 if(rect && rect.y+rect.height>height+2)console.log(await p.evaluate(()=>["game","play","vn","dbox","choices"].map(k=>{const e=$(k);return [k,e.getBoundingClientRect().toJSON(),getComputedStyle(e).gridTemplateRows,e.dataset]})));
 a.ok(rect && rect.x>=-2 && rect.y>=-2 && rect.x+rect.width<=width+2 && rect.y+rect.height<=height+2,step+' '+JSON.stringify(rect));
};
await p.evaluate(()=>{s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,mon:255,bod:75,stageSeen:2,scene:story.findIndex(sc=>sc.loc==='Pay Week')});s.step=story[s.scene].steps.findIndex(st=>st.label==='Balancing it');buildTimeline();showScreen('play');show();finishTyping()});
await click(/Take the extra shifts and give up/);
a.equal(await p.evaluate(()=>s.f.missedKestrelShift),true);
for(let i=0;i<20&&!await p.getByRole('button',{name:/Help put up the ring/}).count();i++){
 if(await p.locator('#chapter.active').count())await click('#chBtn');else await cont();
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
 else await cont();
}
a.match(await text(),/Kestrel ring crew had good things/);
const cash=await p.evaluate(()=>s.mon);
await cont();a.match(await text(),/\$20 aside for return fuel/);
a.equal(await p.evaluate(()=>s.mon),cash-20);
await cont();a.match(await text(),/\$18 on tape and mat cleaner/);
a.equal(await p.evaluate(()=>s.mon),cash-38);
await fit('#choices [data-primary=cont]','setup Continue');
await cont();await click('[data-party-crew=cover]');
for(let i=0;i<12&&!await p.getByRole('button',{name:/Walk through the match together/}).count();i++)await cont();
await fit('#choices button:visible','pre-bell approach');
await click(/Walk through the match together/);
for(let j=0;j<8&&!await p.locator('#vn.in-bout').count();j++)await cont();
const moves=[];p.setDefaultTimeout(7000);
for(let i=0;i<70&&await p.locator('#vn.in-bout').count();i++){
 if(await p.getByRole('button',{name:'Skip entrance',exact:true}).isVisible()){await p.getByRole('button',{name:'Skip entrance',exact:true}).click();continue;}
 if(await p.locator('.clap-beat[data-phase=ready] .clap-go:visible').count()){
   await fit('.clap-go','chant Ready');
   a.equal(await p.getByText(/continue without timing/i).count(),0);
   await p.evaluate(()=>new Promise((resolve,reject)=>{
     setTimeout(()=>reject(Error('No GO cue')),5000);
     const el=document.querySelector('.clap-beat'),button=el.querySelector('.clap-go');
     const observer=new MutationObserver(()=>{if(el.dataset.phase==='go'){observer.disconnect();button.click();resolve();}});
     observer.observe(el,{attributes:true,attributeFilter:['data-phase']});button.click();
   }));
   await p.waitForFunction(()=>s.q[s.qi]?.b?.last?.move==='party-chant');moves.push('chant-on-go'); await p.locator('.clap-beat').waitFor({state:'detached'}); continue;
 }
 const state=await p.evaluate(()=>{const b=s.q[s.qi].b;return {phase:b.phase,showing:b.showing,last:b.last?.move,actions:[...$('choices').querySelectorAll('[data-move]:enabled')].map(x=>x.dataset.move)}});
 const action=state.actions.includes('party-chop')?'party-chop':state.actions.includes('party-chant')?'party-chant':state.actions.includes('safe-singles')?'safe-singles':state.actions.find(m=>!['party-big-bump','extra-finish','rebound-send'].includes(m));
 if(action){
   await p.evaluate(action=>{
     const root=$('choices'),btn=root.querySelector('[data-move="'+action+'"]'),pages=root.querySelector('.match-call-pages');
     if(!btn)throw Error('Move missing: '+action);
     if(pages){pages.reveal(btn);root.querySelector('.move-slide-confirm').click();}else btn.click();
   },action);
   moves.push(action);
 } else {
   const k=p.locator('#choices [data-primary=cont]:visible,#choices .cont:visible').first();
   if(await k.count()){await p.waitForFunction(()=>!document.querySelector('#choices button[data-primary=cont],#choices button.cont')?.disabled);await fit('#choices [data-primary=cont]:visible,#choices .cont:visible','next match beat');await k.evaluate(el=>el.click());await p.evaluate(()=>finishTyping());}
   else await p.waitForTimeout(300);
 }
}
a.ok(moves.includes('party-chop') && moves.includes('chant-on-go') && moves.includes('safe-singles'),moves.join(','));
a.equal(await p.locator('#vn.in-bout').count(),0);
a.match(await text(),/You made it to cake time/);
a.match(await p.locator('#resultHeading').textContent(),/Win by pinfall/);
await fit('#choices [data-primary=cont]','recap Continue');
await fit('#choices .highlight-open','recap highlights');
await fit('#sceneCard','scene title');
const separated=await p.evaluate(()=>{
  const box=k=>$(k).getBoundingClientRect(),btn=$('choices').querySelector('.highlight-open');
  const action=btn.getBoundingClientRect(),title=box('sceneCard'),poster=box('dbox'),controls=box('choices');
  return {title,poster,controls,action,valid:title.bottom<=poster.top+2 && poster.bottom<=controls.top+2 && action.top>=controls.top-1};
});
a.ok(separated.valid,JSON.stringify(separated));
if(process.env.SHOT_DIR && width===1280)await p.screenshot({path:process.env.SHOT_DIR+'/Birthday recap fits at 1280x480.png'});
await cont();await click('[data-party-choice=photos]');
a.equal(await p.evaluate(()=>s.mon),cash-38+20);
a.match(await p.locator('.show-envelope').innerText(),/Cash received[\s\S]*\$20/);
a.deepEqual(errors,[]);
console.log('Birthday story journey '+width+'×'+height+': referral, costs, setup, actual chop and timing, booked finish, recap and payout');await p.close();
}
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
