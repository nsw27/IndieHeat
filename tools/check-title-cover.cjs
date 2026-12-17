const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium}=require('playwright');
(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage']});
try{
 for(const [width,height] of [[1920,1080],[1366,768],[1024,576],[1280,480],[390,844]]){
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errs=[];p.on('pageerror',err=>errs.push(err.message));
  await p.goto(process.env.GAME_URL+'?fast');
  const panels=['#startBtn','#circuitBtn','#kayfabeBtn'];
  const inside=async sel=>{
    const n=p.locator(sel).first(),r=await n.boundingBox();
    assert.ok(r&&r.x>=-1&&r.y>=-1&&r.x+r.width<=width+1&&r.y+r.height<=height+1,sel+' outside viewport '+JSON.stringify(r));
    assert.equal(await n.evaluate(e=>{const r=e.getBoundingClientRect(),n=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return n===e||e.contains(n);}),true,sel+' is covered');
    return r;
  };
  const layout=async()=>{
    await p.evaluate(async()=>{await document.fonts.ready;await Promise.allSettled(document.querySelector('#title').getAnimations().map(a=>a.finished));});
    const boxes=[];
    for(const sel of panels)boxes.push(await inside(sel));
    for(const r of boxes.slice(1)) {
     assert.ok(Math.abs(r.width-boxes[0].width)<1&&Math.abs(r.y-boxes[0].y)<1&&Math.abs(r.height-boxes[0].height)<1,JSON.stringify(boxes));
    }
    assert.ok(await p.locator('#title .titlebtns img').evaluateAll(imgs=>imgs.every(img=>img.complete&&img.naturalWidth>0)));
    for(const sel of ['#saveFilesBtn','#aboutBtn','#quitBtn'])await inside(sel);
  };
  await p.waitForFunction(()=>[...document.querySelectorAll('#title .titlebtns img')].every(i=>i.complete&&i.naturalWidth>0));
  await layout();
  assert.equal(await p.locator('#contBtn').isVisible(),false);
  if(process.env.SHOT_DIR&&width===1366){
    fs.mkdirSync(process.env.SHOT_DIR,{recursive:true});
    await p.screenshot({path:process.env.SHOT_DIR+'/Fresh Cover.png'});
  }
  await p.getByRole('button',{name:'Kayfabe',exact:true}).click();await p.locator('#kayfabe.active').waitFor();
  await p.locator('#kayfabe .ktv-footer > button').click();await p.locator('#title.active').waitFor();
  await p.getByRole('button',{name:'The Circuit',exact:true}).click();await p.locator('#circuitMenu.active').waitFor();
  await p.evaluate(()=>showScreen('title'));
  await p.getByRole('button',{name:'Start Career',exact:true}).click();
  await p.locator('#nameIn').fill('Title Cover Test');
  await p.locator('#beginBtn').click();await p.locator('#chBtn').click();
  assert.ok(await p.locator('#play.active').isVisible());
  await p.evaluate(()=>save());await p.reload(); await p.locator('#contBtn').waitFor();
  await p.waitForFunction(()=>[...document.querySelectorAll('#title .titlebtns img')].every(i=>i.complete&&i.naturalWidth>0));
  await layout();
  const resume=await inside('#contBtn'), mode=await inside('#startBtn');
  assert.ok(resume.y+resume.height<mode.y);
  assert.equal(await p.locator('#startLabel').textContent(),'New Game');
  if(process.env.SHOT_DIR&&width===1366)await p.screenshot({path:process.env.SHOT_DIR+'/Saved Cover.png'});
  await p.getByRole('button',{name:'Continue',exact:true}).click();
  await p.locator('#play.active').waitFor();
  assert.equal(await p.evaluate(()=>s.name),'Title Cover Test');
  assert.deepEqual(errs,[]);
  await p.close();
  console.log(width+'×'+height+': three equal modes, all mode entry points, saved Continue, and utilities verified');
 }
}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
