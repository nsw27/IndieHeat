// Save and reload in the middle of a new match exchange (wrist check or veteran ask): the same choices come back.
const {chromium}=require('playwright');const assert=require('assert');
(async()=>{const br=await chromium.launch();const p=await br.newPage({viewport:{width:1366,height:768}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto((process.env.GAME_URL||'http://127.0.0.1:8768/')+'index.html?fast');
await p.evaluate(()=>{s=freshState();Object.assign(s,{name:'Alex',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,monthN:2,mon:250,mode:'month',bod:40,rp:12,ca:4,sk:2});
s.mo={n:2,wk:0,stage:3,offers:[],picked:[],played:0,cal:[{},{},{},{}]};const ctx={loc:'Show',place:'Before the bell',bg:'hall'};
const bout=makeBout({opp:'WAL Regular',caller:'veteran',finish:'loss',venue:'awf',ctx,w:0});bout.b.trust=1;s.q=[{t:'call',w:0,ctx,bout,fare:0}];s.qi=0;updateBars(null);show();});
const picks=['walk','lock','forearm'];let pi=0,found=null;
for(let i=0;i<30&&!found;i++){await p.evaluate(()=>{try{finishTyping()}catch(e){}});await p.waitForTimeout(80);
 const t=await p.locator('#choices button:visible').allInnerTexts();
 const sq=t.findIndex(x=>/squeeze/i.test(x));const vet=t.findIndex(x=>/extra minute/i.test(x));
 if(sq>=0||vet>=0){found=sq>=0?'wrist':'veteran';break;}
 let k=t.findIndex(x=>/^(Continue|Next exchange|Back to)/i.test(x));
 if(k<0&&picks[pi]){const w=picks[pi++];k=t.findIndex(x=>x.toLowerCase().includes(w));}
 await p.locator('#choices button:visible').nth(Math.max(k,0)).click();}
assert.ok(found,'reached a new exchange');
const before=await p.locator('#choices button:visible').allInnerTexts();
await p.evaluate(()=>save());await p.reload();await p.waitForTimeout(500);
const cont=p.locator('#contBtn');if(await cont.isVisible())await cont.click();await p.waitForTimeout(400);
await p.evaluate(()=>{try{finishTyping()}catch(e){}});
const after=await p.locator('#choices button:visible').allInnerTexts();
console.log(found,'\nbefore',before,'\nafter',after);assert.deepEqual(after,before);assert.deepEqual(errs,[]);console.log('resume OK');await br.close();})();
