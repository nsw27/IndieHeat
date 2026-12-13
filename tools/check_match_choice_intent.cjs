// GAME_URL=<Indie Heat source or offline HTML> NODE_PATH=<playwright modules> CHROMIUM=<executable>
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, headless:true, args:['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport:{width:1366,height:768}, reducedMotion:'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(process.env.GAME_URL || 'http://127.0.0.1:8897/?fast=1');
    const setup = async ({ wind, position, phase=1, ...extra }) => page.evaluate(({wind,position,phase,extra})=>{
      s = freshState();
      s.name = 'Andrew'; s.ringName = 'Bushido'; s.babyfaceNamed = true;
      buildTimeline();
      const match = makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'widebay',
        w:0,ctx:{loc:'The local hall',place:'Saturday show',bg:'show'}});
      Object.assign(match.b,{phase, wind, trust:2, position, heat:4, production:undefined, ...extra});
      s.q = [match]; s.qi = 0; show();
      return match.b.wind;
    },{wind,position,phase,extra});
    const reset = page.getByRole('button',{name:'Ask for a reset in centre ring',exact:true});
    for (const [before, position, after] of [[0,'centre',2],[2,'ropes',4],[5,'corner',6],[6,'ropes',6]]) {
      assert.equal(await setup({wind:before,position}),before);
      const hint = await reset.locator('small').innerText();
      assert.match(hint, /Once per match · Crowd cools/);
      if (before < 6) assert.ok(hint.includes('+'+(after-before)+' Stamina'),hint);
      else assert.match(hint,/No Stamina needed/);
      await reset.click();
      const applied = await page.evaluate(()=>s.q[s.qi].b);
      assert.equal(applied.wind,after);
      assert.equal(applied.heat,3);
      assert.equal(applied.position,'centre');
      assert.equal(applied.last.holdPhase,true);
      assert.equal(applied.last.motion,'reset');
      if (after>before) assert.match(await page.locator('#choices .chips').innerText(), new RegExp('Stamina.*'+(after-before),'i'));
      await page.getByRole('button',{name:'Back to the exchange'}).click();
      assert.equal(await reset.count(),0);
      assert.equal(await page.evaluate(()=>s.q[s.qi].b.phase),1);
      assert.equal(await page.evaluate(()=>wrestleBeat(s.q[s.qi].b,'audible')),false);
    }
    await setup({wind:1,position:'ropes',phase:2,sixBeat:true,heelCut:true,cutoffState:'cut'});
    assert.equal(await reset.count(),0,'cannot use reset to escape a heel cutting you off');
    await setup({wind:1,position:'ropes',phase:1,liberty:true});
    // A live shot should require addressing the liberty; an inapplicable requested action must not restore anything.
    assert.equal(await reset.count(),0);
    assert.equal(await page.evaluate(()=>wrestleBeat(s.q[s.qi].b,'audible')),false);
    for (const fixture of [
      {wind:5,position:'centre',phase:0}, {wind:4,position:'centre',phase:1},
      {wind:3,position:'centre',phase:2,format:'timed'}, {wind:5,position:'centre',phase:3,format:'timed'},
      {wind:2,position:'centre',phase:4}, {wind:4,position:'centre',phase:5,sixBeat:true},
      {wind:4,position:'centre',phase:6,sixBeat:true},
      {wind:4,position:'centre',phase:1,tag:{legal:'you',wind:4,sync:2,lane:false}},
      {wind:4,position:'centre',phase:0,format:'rumble'},
      {wind:4,position:'centre',phase:1,interruptions:'shed'},
      {wind:4,position:'centre',phase:1,storySpot:'expo'}
    ]){
      await setup(fixture);
      const labels = await page.locator('#choices .choice-btn').evaluateAll(buttons =>
        buttons.filter(b => !b.querySelector('.bout-action-cost')).map(b => b.textContent));
      assert.deepEqual(labels,[],JSON.stringify(fixture));
    }
    assert.deepEqual(errors,[]);
    console.log('MATCH CHOICE INTENT PASS: reset restores exact advertised stamina, caps/once, no shortcuts through blocked beats, and call hints across formats');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
