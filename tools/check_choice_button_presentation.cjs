// GAME_URL must point to the game with normal CSS; CHROMIUM is optional.
const assert = require('node:assert/strict');
const { chromium } = require('playwright');

const surfaces = ['story', 'week', 'overtime', 'match', 'pay', 'backstage', 'standby', 'rematch', 'promo', 'course', 'booking'];
(async () => {
  const browser = await chromium.launch({executablePath:process.env.CHROMIUM, args:['--no-sandbox']});
  try {
    for (const [width,height] of [[2048,1137],[1366,768],[720,540],[390,844],[360,640]]) {
      const page = await browser.newPage({viewport:{width,height}, reducedMotion:'reduce'});
      const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      await page.goto(process.env.GAME_URL);
      for (const surface of surfaces) {
        await page.mouse.move(1,1);
        await page.evaluate(surface => {
          s=freshState();s.name='Alex';s.ringName='Bushido';s.babyfaceNamed=true;
          s.scene=story.findIndex(sc=>sc.stage===4);s.stageSeen=4;s.mon=78;s.bod=20;s.monthN=2;
          const ctx={loc:'Framehouse',place:'After the show',bg:'backstage'};
          s.mo={n:2,stage:4,offers:[],picked:[],wk:0,played:0,cal:[0,1,2,3].map(w=>({w,gap:null,show:null}))};
          s.owed.av=25;
          let item={t:surface,ctx,v:'av',w:0};
          if(surface==='week')item.t='gap';
          if(surface==='course')Object.assign(item,{block:1,shifts:0,side:false,didMonth:false});
          if(surface==='overtime')item.t='ot';
          if(surface==='backstage')Object.assign(item,{arc:'clip',callback:true});
          if(surface==='standby')Object.assign(item,{t:'circuit-standby',v:'bcw'});
          if(surface==='rematch')Object.assign(item,{t:'clip-rematch',opp:'Tex Wilde'});
          if(surface==='promo')Object.assign(item,{t:'ringside-promo',won:false,ending:'pin'});
          if(surface==='match'){
            item=makeBout({opp:'Tex Wilde',caller:'veteran',finish:'loss',venue:'av',w:0,ctx});
            Object.assign(item.b,{phase:3,format:'timed',wind:2,trust:2,production:undefined});
          }
          s.q=[item];s.qi=0;busy=false;buildTimeline();updateBars(null);
          if(surface==='story'){
            s.q=[];s.mode='story';showScreen('play');
            renderChoice({label:'An extra client appointment',options:[{
              t:'Drive across town to finish the quote before Saturday training',
              e:{mon:65,bod:-2},preview:'The extra appointment means an hour in the car and another night at your desk. Crowd −2 if you miss the cue. Needs 2 Stamina to keep up.'
            }]});
          } else if(surface==='booking'){
            s.mo.offers=[{id:'widebay',v:'widebay',w:0,name:'The coast show',flav:'Four hours in the car for a crowd you’ve never worked before.'}];
            renderBoard();
          }else show();
          finishTyping();
        },surface);
        const buttons = page.locator('#choices :is(.choice-btn,.act,.offer):visible:enabled');
        assert.ok(await buttons.count(),surface);
        const control = buttons.filter({has:page.locator('[data-impact]')}).first();
        const hasStats = await control.count();
        if (['story','week','overtime','match','standby','promo','course','booking'].includes(surface)) assert.ok(hasStats,surface+' missing stat preview');
        const focus = hasStats ? control : buttons.first();
        if (surface==='story') assert.deepEqual(await focus.locator('.choice-preview [data-impact]').allTextContents(),['Crowd −2']);
        if (surface==='match') assert.match(await page.locator('#choices [data-impact=gain]').first().innerText(), /\+3 Rep/i);
        // Check intrinsic text fit on every visible option, including ones below the choice pane.
        const clips = await buttons.evaluateAll(buttons=>buttons.flatMap(button=>{
          const bounds=button.getBoundingClientRect(), walker=document.createTreeWalker(button,NodeFilter.SHOW_TEXT);
          const bad=[];
          while(walker.nextNode()){
            if(!walker.currentNode.textContent.trim())continue;
            const parent=walker.currentNode.parentElement, css=getComputedStyle(parent);
            if(css.position==='absolute' && css.clipPath!=='none')continue; // screen-reader-only detail
            const range=new Range();range.selectNodeContents(walker.currentNode);
            for(const r of range.getClientRects()){
              if(r.width && (r.left<bounds.left-1 || r.right>bounds.right+1 || r.top<bounds.top-1 || r.bottom>bounds.bottom+1)) bad.push(walker.currentNode.textContent);
            }
          }
          return bad;
        }));
        assert.deepEqual(clips,[],width+'×'+height+' '+surface);
        await focus.scrollIntoViewIfNeeded();
        await focus.hover();
        await page.waitForFunction(()=>document.querySelector('#choices button:hover')!=null);
        const palette=await focus.evaluate(button=>{
          const style=getComputedStyle(button);
          return {hovered:button.matches(':hover'), bg:style.backgroundColor, fg:style.color, animation:style.animationName,
            chips:[...button.querySelectorAll('[data-impact]')].filter(chip=>chip.getClientRects().length).map(chip=>[chip.dataset.impact,getComputedStyle(chip).color]),
            pageScroll:document.scrollingElement.scrollHeight>innerHeight+1};
        });
        assert.equal(palette.bg,'rgb(255, 249, 219)',width+'×'+height+' '+surface+' '+JSON.stringify(palette));
        assert.equal(palette.fg,'rgb(38, 18, 12)');
        assert.equal(palette.animation,'none','reduced motion must suppress the hover glint');
        assert.equal(palette.pageScroll,false);
        for(const [impact,color] of palette.chips)
          assert.equal(color,({gain:'rgb(161, 255, 192)',cost:'rgb(255, 195, 185)',info:'rgb(201, 229, 252)'})[impact]);
        await page.mouse.move(1,1);
        await page.keyboard.press('Tab');
        await focus.focus();
        assert.equal(await focus.evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(255, 249, 219)','keyboard focus must share the hover colours');
      }
      if(width===2048) {
        const offer=page.locator('#offers .offer').first();
        await page.emulateMedia({reducedMotion:'no-preference'});
        await offer.hover();
        assert.equal(await offer.evaluate(el=>getComputedStyle(el).animationName),'choice-glint');
      }
      assert.deepEqual(errors,[]);
      console.log(width+'×'+height+': '+surfaces.length+' choice screens: text fit, hover, focus and stat chips');
      await page.close();
    }
  } finally {await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
