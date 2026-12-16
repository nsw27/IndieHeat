const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{for(const [width,height] of [[1366,768],[1024,576],[390,844]]){
   const p=await b.newPage({viewport:{width,height},reducedMotion:'reduce'});
   p.setDefaultTimeout(7600);const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const seed=async (reply=false,name='River King')=>p.evaluate(({reply,name})=>{
     s=freshState();Object.assign(s,{name:'Andrew',ringName:name,babyfaceNamed:true,ca:20,rp:20,
       scene:story.findIndex(sc=>sc.loc=== (reply?'Robby':'The Kitchen'))});
     s.stageSeen=story[s.scene].stage;s.rel.bcw=0;
     if(reply){s.f.redgumPosterReplySeen=true;s.q=[{t:'redgum-poster-reply',ctx:REDGUM_POST_CTX}];s.qi=0;}
     showScreen('play');buildTimeline();updateBars();show();finishTyping();
   },{reply,name});
   const next=p.getByRole('button',{name:'Continue',exact:true});
   const art=p.locator('.redgum-post-art');
   await seed();
   assert.match(await p.locator('#dialogue').innerText(),/kitchen tonight/);
   assert.match(await art.innerText(),/River King/i);
   await art.locator('.redgum-print-bushido').evaluate(i=>i.decode());
   assert.equal(await art.locator('.redgum-print-hat').count(),0);
   if(width>=1024)assert.ok(await next.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight+1));
   await next.click();assert.equal(await art.count(),0,'the art must not replace unrelated story beats');

   await seed(true);
   const chef=p.locator('[data-poster-reply=chef]');
   assert.match(await chef.innerText(),/−1 Redgum goodwill/i);
   await chef.click();
   assert.equal(await art.getAttribute('data-redgum-flyer'),'chef');
   assert.equal(await art.locator('.redgum-print-hat').count(),1);
   assert.equal(await p.evaluate(()=>s.rel.bcw),-1);
   if(process.env.FLYER_SHOT)await p.screenshot({path:'/tmp/ih-chef-'+width+'.png'});
   await next.click();await next.click();
   assert.match(await art.locator('.redgum-post-reaction').first().innerText(),/Chips were fine/);
   assert.equal(await p.evaluate(()=>s.ca),21);
   await p.reload();await p.locator('#contBtn').click();
   assert.equal(await art.getAttribute('data-redgum-flyer'),'chef');
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.rel.bcw]),[21,-1],'reload must not duplicate the stat changes');

   await seed(true);await p.locator('[data-poster-reply=plain]').click();
   assert.equal(await art.count(),0);
   await next.click();await next.click();
   assert.deepEqual(await p.evaluate(()=>[s.ca,s.rel.bcw]),[20,0]);

   await p.evaluate(()=>{
     s.ringName='Bushido';
     const line=coastPitchReply('Come up for the card.','Here’s the card.');
     s.q=[L(line.who,line.txt,line.mood,line)];s.qi=0;show();finishTyping();
   });
   await p.getByRole('button',{name:/Messages.*The comeback card/}).click();
   await p.getByText('Attached: Ternhaven comeback flyer',{exact:true}).click();
   assert.ok(await p.getByAltText(/Coastal League flyer/).evaluate(async i=>{await i.decode();return i.naturalWidth>0}));
   await p.keyboard.press('Escape');
   await p.evaluate(()=>{s.ringName='River King';show();finishTyping();});
   await p.getByRole('button',{name:/Messages.*The comeback card/}).click();
   assert.equal(await p.getByText('Attached: Ternhaven comeback flyer',{exact:true}).count(),0);
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': original flyer, chef edit, choice and save, booking attachment and name gate passed');
   await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
