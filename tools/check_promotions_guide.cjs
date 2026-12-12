const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM||undefined,args:['--no-sandbox']});
  try {
    for(const [width,height] of [[360,640],[720,540],[1366,768]]) {
      const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
      page.setDefaultTimeout(7500);
      const errors=[];page.on('pageerror',e=>errors.push(e.message));
      await page.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'?fast');
      const press=n=>page.getByRole('button',{name:n,exact:true}).click();
      const panel=page.locator('#promotionsBody');
      const card=v=>panel.locator('[data-venue="'+v+'"]');
      await page.evaluate(()=>{
        s=freshState();Object.assign(s,{name:'Logan',babyfaceNamed:true,mon:140,mode:'board',monthN:2});
        s.scene=story.findIndex(sc=>sc.loc==='The Kitchen');s.stageSeen=5;
        s.known.awf=true;s.known.av=true;s.known.bcw=true;s.owed.av=20;s.f.holdAfterFinish_bcw=3;
        s.mo={n:2,stage:5,wk:-1,played:0,intro:'The dates are up.',notices:[],cal:[0,1,2,3].map(()=>({gap:null,show:null})),picked:['public'],
          offers:[{id:'public',v:'av',name:'Framehouse Wrestling · Street fair',w:0,publicShow:true},
            {id:'vague',v:'widebay',name:'A coastal show up north',w:2,vague:true}]};
        buildTimeline();updateBars(null);show();
      });
      await press('Promotions guide');
      assert.ok(await panel.isVisible());
      assert.match(await card('av').innerText(),/On your calendar.*\$50 upfront.*\$30–50 quoted/s);
      assert.match(await card('av').innerText(),/outdoors between acts.*Contact: Marlowe.*\$20 still owed/s);
      assert.match(await card('widebay').innerText(),/A coastal show up north.*\$80 upfront.*\$50 quoted/s);
      assert.doesNotMatch(await card('widebay').innerText(),/Ternhaven|Coastal League Wrestling|Contact:/);
      assert.match(await card('bcw').innerText(),/On hold/);
      assert.match(await card('awf').innerText(),/Past stop/);
      assert.ok(await panel.evaluate(x=>x.scrollWidth<=x.clientWidth+1));
      await press('Resume');
      await press('About Framehouse Wrestling · Street fair');
      assert.ok(await panel.isVisible());
      assert.equal(await panel.locator('.promotion-card').count(),1);
      assert.match(await card('av').innerText(),/outdoors between acts/);
      await press('Resume');
      assert.deepEqual(await page.evaluate(()=>[s.mon,s.mo.picked]),[140,['public']]);
      await page.locator('#notebookBtn').click();await press('Main menu');
      await page.reload();await press('Career recap');await press('Promotions');
      assert.match(await card('av').innerText(),/On your calendar/);
      await press('Close recap');await press('Continue');
      const history=await page.evaluate(()=>{
        const ctx={loc:'The Ring',bg:'show'};
        s.mode=null;s.mo=null;
        const it=makeBout({opp:'Rocco Steel',caller:'bully',finish:'win',venue:'bcw',ctx});
        finishBout(it,{won:true,rep:3});
        const drill=makeBout({opp:'Training Partner',caller:'veteran',finish:'loss',ctx,drill:true});
        finishBout(drill,{won:false,rep:1});
        s.q=null;s.qi=0;show();
        return s.venueHistory;
      });
      assert.deepEqual(history,{bcw:{count:1,last:'Won the match'}});
      await page.reload();await press('Continue');await page.locator('#notebookBtn').click();await press('Promotions');
      assert.match(await card('bcw').innerText(),/1 match worked · Last: Won the match/);
      assert.equal(await card('widebay').count(),0);
      await press('Resume');
      await page.evaluate(()=>{setBg('redgumShed');setLoc('Redgum','Before the bell');});
      await press('About Redgum Circuit Wrestling');
      assert.equal(await panel.locator('.promotion-card').count(),1);
      assert.match(await card('bcw').innerText(),/Tara and the Redgum crew/);
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': board shortcut, live quotes, masked venue, hold, worked history and saved access passed.');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
