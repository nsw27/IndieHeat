const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  p.setDefaultTimeout(7000);p.setDefaultNavigationTimeout(25000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
  const seed=async injured=>p.evaluate(injured=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,bod:82,sk:22,ca:18});
    s.injuries=injured?{shoulder:6}:{};
    const it=makeBout({opp:'Lucky Lachlan',caller:'showboat',finish:'loss',venue:'bcw',w:0,
       ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase:2,format:'feature',production:null,ring:'standard',position:'centre',
      wind:3,heat:3,trust:2,comebackRehearsed:true});
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
  },injured);
  for(const [width,height] of [[1366,768],[1024,576],[390,844],[360,640]]){
    await p.setViewportSize({width,height});
    await seed(false);
    const legal=p.locator('#choices button[data-move]:not([data-locked])');
    const n=await legal.count();
    assert.ok(n>=6,'fixture must surface the crowded call beat: '+n);
    assert.ok(await legal.evaluateAll(cards=>cards.every(c=>!c.hidden&&c.getClientRects().length)));
    const keys=await legal.evaluateAll(cards=>cards.map(c=>c.dataset.move));
    assert.ok(keys.includes('steady-comeback')); assert.ok(keys.includes('flash'));
    if(width>=1024){
      if(process.env.CALL_BOARD_SHOT)await p.screenshot({path:'/tmp/ih-call-probe-'+width+'.png'});
      const fit=await legal.evaluateAll(cards=>cards.map(c=>{
        const box=c.closest('#choices').getBoundingClientRect(), r=c.getBoundingClientRect();
        return {k:c.dataset.move,top:r.top,bottom:r.bottom,boxBottom:box.bottom,
          fits:r.top>=box.top-1 && r.bottom<=Math.min(box.bottom,innerHeight)+1};
      }));
      assert.ok(fit.every(c=>c.fits),JSON.stringify(fit));
    }
    if(width===1366&&process.env.CALL_BOARD_SHOT){await p.waitForTimeout(600);await p.screenshot({path:'/tmp/ih-call-board.png'});}
    await seed(true);
    const locked=p.locator('#choices button[data-move][data-locked]').first();
    const show=p.getByRole('button',{name:/Show locked calls/});
    assert.ok(await show.isVisible());
    assert.ok(!(await locked.isVisible()));
    const k=await locked.getAttribute('aria-keyshortcuts');
    await p.keyboard.press(k);
    assert.ok(await locked.isVisible());
    assert.equal(await p.evaluate(()=>s.q[s.qi].b.last),null);
    await p.getByRole('button',{name:/Hide locked calls/}).click();
    assert.ok(!(await locked.isVisible()));
    const active=p.locator('button[data-move=flash]');
    assert.ok(await active.isVisible());
    await p.keyboard.press(await active.getAttribute('aria-keyshortcuts'));
    await p.locator('#choices :is(.clap-beat,.ring-skill-game)').waitFor();
    console.log(width+'×'+height+': '+n+' legal calls on one board, disclosure and keyboard passed.');
  }
  assert.deepEqual(errors,[]);
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
