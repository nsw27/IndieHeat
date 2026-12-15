const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

const root=path.resolve(__dirname,'..');
const website='https://www.thatcherproductions.org/';
const patreon='https://www.patreon.com/cw/thatcherproductions';
const opened=[];
const context=vm.createContext({
  require:id=>id==='electron'?{app:{requestSingleInstanceLock:()=>false,quit(){}},shell:{openExternal:async url=>{opened.push(url);}}}:require(id),
  console
});
vm.runInContext(fs.readFileSync(path.join(root,'main.js'),'utf8'),context);
for(const url of [website,patreon,website+'redirect', 'https://evil.invalid/', 'file:///tmp/test.html', 'https://www.patreon.com@evil.invalid/cw/thatcherproductions']){
  assert.equal(vm.runInContext('openStudioLink',context)({url}).action,'deny');
}
assert.deepEqual(opened,[website,patreon]);

(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(process.env.GAME_URL||pathToFileURL(path.join(root,'index.html')).href+'?fast');
  await p.locator('#title .mode-panel:visible img').evaluateAll(async imgs=>Promise.all(imgs.map(img=>img.decode())));
  await p.locator('.studio-credit a').evaluateAll(links=>links.forEach(a=>a.addEventListener('click',e=>{e.preventDefault();document.body.dataset.opened=a.href;})));
  for(const [title,url] of [['Website',website],['Patreon',patreon]]){
   const link=p.getByRole('link',{name:title,exact:true});
   assert.equal(await link.getAttribute('href'),url);
   assert.equal(await link.getAttribute('target'),'_blank');
   await link.focus();await p.keyboard.press('Enter');
   assert.equal(await p.locator('body').getAttribute('data-opened'),url);
  }
  async function fit(width,height){
   await p.setViewportSize({width,height});
   for(const id of ['#startBtn','#circuitBtn','.studio-credit a:first-of-type','.studio-credit a:last-of-type']){
    const b=await p.locator(id).boundingBox();assert.ok(b && b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1,`${id} clipped at ${width}×${height}: ${JSON.stringify(b)}`);
   }
  }
  for(const size of [[1366,768],[1024,576],[390,844]])await fit(...size);
  await p.setViewportSize({width:1366,height:768});
  await p.mouse.move(1270,740);await p.locator('body').click({position:{x:5,y:5}});
  if(process.env.MENU_SHOT)await p.screenshot({path:process.env.MENU_SHOT});
  await p.locator('#circuitBtn').focus();await p.keyboard.press('Enter');
  assert.equal(await p.locator('#circuitMenu').evaluate(el=>el.classList.contains('active')),true);
  await p.locator('#circuitMenu').getByRole('button',{name:'Back'}).click();
  await p.evaluate(()=>{s=freshState();s.name='Andrew';save();initTitle();});
  assert.equal(await p.locator('#contBtn span').textContent(),'Continue');
  assert.equal(await p.locator('#startBtn span').textContent(),'New Game');
  await p.locator('#contBtn img').evaluate(img=>img.decode());
  for(const size of [[1366,768],[1024,576],[390,844],[360,640]])await fit(...size);
  assert.deepEqual(errors,[]);
  console.log('Illustrated title cards, credit links and keyboard activation fit on fresh and saved menus; desktop handler opens only the two approved HTTPS destinations.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
