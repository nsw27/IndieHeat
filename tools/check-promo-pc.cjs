const assert=require('node:assert/strict');
const {resolve}=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  for(const [width,height] of [[1920,1080],[1366,768],[1024,576],[390,844],[360,640]]){
   const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto((process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href)+'?fast');
   const start=()=>p.evaluate(()=>{
    s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',bod:78,mon:250,monthN:4,
      stageSeen:5,scene:story.findIndex(x=>x.stage===5),mode:'month'});
    s.mo={n:4,wk:0,stage:5,offers:[],picked:[],played:0,cal:[{gap:'promo'},{},{},{}]};
    s.q=genGap('promo',0);s.qi=0;show();finishTyping();
   });
   const inPane=selector=>p.locator(selector).evaluate(el=>{
     const r=el.getBoundingClientRect(), pane=document.querySelector('#choices').getBoundingClientRect();
     return r.width>0 && r.top>=pane.top-1 && r.bottom<=Math.min(innerHeight,pane.bottom)+1 && r.right<=innerWidth;
   });
   await start();
   const straight=p.getByRole('button',{name:'Do it straight. No jokes.'});
   const kids=p.getByRole('button',{name:'Let the kids hear it and cut the last line.'});
   assert.match(await straight.textContent(),/3 takes.*Up to \+6 Crowd Appeal/);
   assert.match(await kids.textContent(),/2 takes.*Up to \+5 Crowd Appeal.*\+1 Rep/);
   await straight.click();
   assert.match(await p.locator('.promo-take').textContent(),/1 \/ 3/);
   assert.ok(await inPane('.promo-line:nth-of-type(2)'),'both readings fit');
   await p.getByRole('button',{name:/I sit at a desk/}).click();
   assert.ok(await inPane('.untimed-choice'),'both delivery choices fit');
   assert.ok(await p.locator('.promo-shot img').evaluate(img=>{
     const r=img.getBoundingClientRect();
     return img.naturalWidth && r.width>=60 && r.height>=90;
   }),'real artwork stays visible in the current delivery state');
   if(width>=1024){
     assert.ok(await p.evaluate(()=>{
       const cam=document.querySelector('.promo-vf').getBoundingClientRect(), desk=document.querySelector('#choices').getBoundingClientRect();
       return cam.right<=desk.left && document.documentElement.scrollHeight<=innerHeight+1;
     }),'camera and desk have separate columns and no page scroll');
   }
   await start();
   await kids.click();
   for(const line of [/My kids think/,/I’m not the biggest bloke/]){
     await p.getByRole('button',{name:line}).click();
     await p.getByRole('button',{name:'Continue without timing'}).click();
   }
   const post=p.getByRole('button',{name:'Post the video'});
   await post.waitFor();
   assert.ok(await inPane('.promo-step > .choice-btn'));
   assert.match(await p.locator('.promo-final').textContent(),/2 of 2 lines landed · Untimed delivery/);
   assert.match(await p.locator('.promo-rewards').textContent(),/\+2 Crowd Appeal.*\+1 Opening Crowd/);
   await post.click();
   await p.getByRole('button',{name:'Continue',exact:true}).click();
   const effect=await p.evaluate(()=>s.q[s.qi].e);
   assert.deepEqual(effect,{ca:2,rp:0});
   assert.deepEqual(errors,[]);
   console.log(width+'×'+height+': promo choices fit, portrait visible, two-take promo pays the shown reward');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
