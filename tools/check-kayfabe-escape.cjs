const assert=require('node:assert/strict');
const {chromium}=require('playwright');

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
  try{
    const page=await browser.newPage({viewport:{width:1366,height:768}});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto(process.env.GAME_URL,{waitUntil:'domcontentloaded'});
    const button=name=>page.getByRole('button',{name,exact:true});
    const current=()=>page.locator('.screen.active').getAttribute('id');
    const kayfabe=()=>page.locator('#kayfabeBtn').click();
    await kayfabe();
    await page.keyboard.press('Escape');
    assert.equal(await current(),'title','Escape also works in the broadcast opening');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'kayfabeBtn');

    await kayfabe();
    await button('Select your wrestler').click();
    await page.locator('#ktvContent [data-fighter=tex]').click();
    await button('Go live as Tex Wilde').click();
    const start=button('Start match');
    if(!(await start.count()))await page.locator('#ktvControls button:enabled').first().click();
    await start.click();
    await button('Skip entrance').waitFor({state:'visible'});
    await page.keyboard.down('Escape');
    await page.keyboard.down('Escape'); // Key auto-repeat must not leave the newly opened match.
    await page.keyboard.up('Escape');
    assert.equal(await current(),'kayfabe');
    assert.equal(await page.evaluate(()=>kayfabeRun.phase),'match');

    // A native modal consumes the first Escape and leaves focus/control with the match.
    await page.evaluate(()=>{
      const d=document.createElement('dialog');
      d.id='escape-test-dialog';
      const b=document.createElement('button');b.textContent='Close';
      d.append(b);document.body.append(d);d.showModal();
    });
    await page.keyboard.press('Escape');
    assert.equal(await current(),'kayfabe');
    assert.equal(await page.locator('#escape-test-dialog').evaluate(d=>d.open),false);

    await page.evaluate(()=>{
      const input=document.createElement('input');input.id='escape-test-input';
      document.querySelector('#ktvControls').append(input);
      input.focus();
    });
    await page.keyboard.press('Escape');
    assert.equal(await current(),'kayfabe','Editable text keeps Escape');
    await page.locator('#escape-test-input').evaluate(e=>e.remove());
    await page.keyboard.press('Control+Escape');
    assert.equal(await current(),'kayfabe','System shortcuts do not exit');

    await page.locator('#ktvControls button[data-move]:enabled').first().click();
    const snapshot=()=>page.evaluate(()=>JSON.stringify(kayfabeRun));
    const saved=await snapshot();
    await page.keyboard.press('Escape');
    assert.equal(await current(),'title');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'kayfabeBtn');
    assert.equal(await page.locator('#ktvContent').evaluate(e=>e.childElementCount),0);
    await kayfabe();
    await page.getByRole('button',{name:/^Resume · Tex Wilde · Month 1$/}).click();
    assert.equal(await snapshot(),saved,'Resume restores the same mid-match state');

    // The visible Main menu button follows the same save-and-exit path.
    await button('Main menu').click();
    assert.equal(await current(),'title');
    assert.deepEqual(errors,[]);
    console.log('Kayfabe Escape: intro, entrance skip, held key, modal, text focus, exact match resume and Main menu passed.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
