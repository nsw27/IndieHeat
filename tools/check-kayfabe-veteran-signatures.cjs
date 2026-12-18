const assert=require('node:assert/strict');
const {chromium}=require('playwright');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  const actors=(process.env.KAYFABE_ACTORS||'shane,rocco,cal').split(',');
  for(const [width,height] of [[1366,768],[1280,480]]){
   const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
   for(const actor of actors){
    await page.evaluate(actor=>{
     openKayfabe();kayfabeRun=newKayfabe(actor,1);kayfabeAngle(kayfabeRun,'focus');
     kayfabeBell(kayfabeRun);Object.assign(kayfabeRun,{other:6,wind:5,momentum:2,position:'centre'});renderKayfabe();
    },actor);
    const button=page.locator('#ktvControls [data-move=signature]');
    assert.ok((await button.textContent()).includes(({shane:'High side kick',rocco:'Running forearm smash',cal:'Rising forearm'})[actor]),'Signature card names its move');
    await button.click();
    assert.equal(await page.locator('.ktv-impact').textContent(),'SIGNATURE!');
    const data=await page.evaluate(async()=>{
     const board=document.querySelector('.ktv-board[data-ring]');
     const hero=board.querySelector('[data-corner=blue][data-pose=signature] img');
     const rival=board.querySelector('[data-corner=red][data-pose=down] img');
     await Promise.all([hero.decode(),rival.decode()]);
     function picture(img,cut){
      const r=img.getBoundingClientRect(),s=getComputedStyle(img);
      const [t,l,b,rr]=['paddingTop','paddingLeft','paddingBottom','paddingRight'].map(k=>parseFloat(s[k])||0);
      const w=r.width-l-rr,h=r.height-t-b,scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);
      const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
      const canvas=document.createElement('canvas');canvas.width=innerWidth;canvas.height=innerHeight;
      const context=canvas.getContext('2d',{willReadFrequently:true});
      context.drawImage(img,0,img.naturalHeight*cut,img.naturalWidth,img.naturalHeight*(1-cut),
        r.left+l+(w-dw)/2,r.top+t+h-dh+dh*cut,dw,dh*(1-cut));
      return {bounds:r,alpha:context.getImageData(0,0,innerWidth,innerHeight).data};
     }
     const front=picture(hero,.79),down=picture(rival,0), ring=board.getBoundingClientRect();
     let shared=0,boots=0,rivalPixels=0;
     for(let i=3;i<front.alpha.length;i+=4){
      if(down.alpha[i]>=190)rivalPixels++;
      if(front.alpha[i]>=190){boots++;if(down.alpha[i]>=190)shared++;}
     }
     return {other:kayfabeRun.other,wind:kayfabeRun.wind,signature:kayfabeRun.signature,
       image:new URL(hero.currentSrc).pathname, inward:!hero.classList.contains('ktv-face-inward'),
       inside:front.bounds.left>=ring.left-1&&front.bounds.right<=ring.right+1&&front.bounds.bottom<=ring.bottom+1&&front.bounds.top>=ring.top-1,
       boots,rivalPixels,shared,ropes:board.querySelectorAll('.ktv-ring svg,.ktv-near-ropes svg').length,
       crowd:board.querySelectorAll('.ktv-live-crowd,.ktv-live-stands').length};
    });
    assert.deepEqual([data.other,data.wind,data.signature],[2,3,true]);
    assert.equal(data.image,'/assets/kayfabe/signatures/'+actor+'.webp');
    assert.ok(data.inward&&data.inside&&data.boots>35&&data.rivalPixels>50&&data.shared===0,JSON.stringify(data));
    assert.deepEqual([data.ropes,data.crowd],[2,2]);
    if(process.env.KAYFABE_SHOTS)await page.screenshot({path:process.env.KAYFABE_SHOTS+'/'+actor+'-signature-'+width+'x'+height+'.png',animations:'disabled'});
   }
   assert.deepEqual(errors,[]);await page.close();
  }
  console.log('Shane, Rocco, and Cal: distinct live signature cels, zero boot overlap, one-ring crowd and unchanged outcome at 1366x768 and 1280x480.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
