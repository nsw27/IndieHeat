const assert=require('node:assert/strict'),{chromium}=require('playwright');
const {resolve}=require('node:path'),{pathToFileURL}=require('node:url'),{existsSync}=require('node:fs');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width:1366,height:768}});
  page.setDefaultTimeout(9000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(process.env.GAME_URL||pathToFileURL(resolve(__dirname,'../index.html')).href,{timeout:50000});
  const names={lucky:'Lucky Lachlan',rocco:'Rocco Steel',tex:'Tex Wilde',shane:'Shane Danger',cal:'Cal Mercer',venom:'Damian',
   nate:'Nate Vale',connor:'Connor',bull:'Brayden “The Bull” Hart',duke:'Al “The Duke” Mercer',
   accountant:'The Accountant',clean:'Mister Clean',declan:'Cleric Declan',gabe:'Gabe Ward'};
  const manifest=await page.evaluate(()=>Object.keys(NPC_RING_STYLES).flatMap(k=>['cover','strike','slam'].map(p=>'assets/wrestlers/action/'+k+'-'+p+'.webp')));
  assert.equal(manifest.length,Object.keys(names).length*3);
  assert.ok(manifest.every(path=>existsSync(resolve(__dirname,'..',path))));
  async function seed(opp,phase=1,options={}){
   return page.evaluate(({opp,phase,options})=>{
    s=freshState();Object.assign(s,{name:'Andrew',ringName:'Bushido',babyfaceNamed:true,scene:story.findIndex(sc=>sc.stage===3),stageSeen:3,bod:90,sk:21,ca:22});
    const caller=OPP_CALLERS[opp] || 'showboat';
    const it=makeBout({opp,caller,finish:'loss',venue:'bcw',w:0,ctx:{loc:'Redgum',place:'In the ring',bg:'show'}});
    Object.assign(it.b,{phase,sixBeat:true,format:'feature',production:null,position:'centre',ring:'standard',wind:6,heat:2,trust:3,bushidoGear:true},
      options);
    s.q=[it];s.qi=0;showScreen('play');buildTimeline();updateBars();show();finishTyping();
    return it.b.opponentStyle;
   },{opp,phase,options});
  }
  async function assets(k){
   await page.waitForFunction(k=>Object.values(NPC_POSE_CACHE[k]||{}).length===3&&Object.values(NPC_POSE_CACHE[k]).every(e=>e.aspect>0),k);
  }
  const capture = async (key,pose) => {
   if (process.env.NPC_ACTION_SHOTS) await page.screenshot({path:resolve(process.env.NPC_ACTION_SHOTS,key+'-'+pose+'.png')});
  };
  const bookings=await page.evaluate(()=>{
   const d='Al “The Duke” Mercer', c='Connor', st=freshState();
   const at=loc=>story.findIndex(scene=>scene.loc===loc);
   st.scene=at('The Duke');
   const early=bookingOpponentPool(st,'country').includes(d);
   st.scene++;
   const country=bookingOpponentPool(st,'country').includes(d);
   const other=bookingOpponentPool(st,'widebay').includes(d);
   st.scene=at('The Split')+1;st.f.madeDrop=true;
   const stays=bookingOpponentPool(st,'widebay').includes(c);
   st.f.walked=true;
   const leaves=bookingOpponentPool(st,'widebay').includes(c);
   st.circuit=true;
   const circuit=bookingOpponentPool(st,'country').includes(d);
   return [early,country,other,stays,leaves,circuit];
  });
  assert.deepEqual(bookings,[false,true,false,true,false,false],'story opponents arrive only at their home venues after introduction');
  const action=name=>page.locator('#choices button[data-move="'+name+'"]');
  for(const [key,opp] of Object.entries(names)){
   assert.equal(await seed(opp),key,opp+' entry uses its actual stance');
   await assets(key);
   assert.match(await action('sell').innerText(),key==='bull'?/cutoff kick/:/Sell his /);
   await action('sell').click();
   const strike=await page.evaluate(()=>{const b=s.q[s.qi].b,a=$('boutArt');return [b.last.npcAction,a.dataset.npcKit,a.dataset.npcPose,b.finish,$('npcActionArt').getAttribute('href')===NPC_POSE_CACHE[b.opponentStyle].strike.url]});
   assert.deepEqual(strike,['strike',key,'strike','loss',true]);
   const accent=await page.evaluate(()=>{const b=s.q[s.qi].b;return [$('boutActionFX').transform.baseVal.getItem(0).matrix.f,NPC_RING_STYLES[b.opponentStyle].contactY??72];});
   assert.equal(accent[0],accent[1],opp+' strike accent follows the pose height');
   if (process.env.NPC_ACTION_SHOTS) {await page.waitForFunction(()=>$('boutArt').dataset.npcLanding==='strike');await capture(key,'strike');}
   await seed(opp);
   const slam=action('npc-receive-slam');
   assert.match(await slam.innerText(),/Give him the/);
   await slam.click();
   const spot=await page.evaluate(()=>{const b=s.q[s.qi].b;return [b.last.npcAction,b.last.motion,b.wind,b.heat,b.trust,b.wear,b.finish,b.position]});
   const trade={nate:[6,3,4,1],duke:[4,6,3,3]}[key] || [5,5,3,2];
   assert.deepEqual(spot,['slam','bump',...trade,'loss','centre'],opp+' trade kept the booked loss');
   assert.equal(await page.locator('#npcActionArt').evaluate(el=>el.getAttribute('href')===NPC_POSE_CACHE[s.q[s.qi].b.opponentStyle].slam.url),true);
   await page.waitForFunction(()=>$('boutArt').dataset.npcLanding==='slam');
   assert.equal(await page.locator('#npcLiftPlayer').isVisible(),false,'lift tint cleared before grounded sprite');
   assert.equal(await page.locator('#boutResultPose').isVisible(),true);
   const mat=await page.evaluate(()=>['npcActionArt','boutResultArt'].map(id=>{
    const {y,height}=$(id).getBBox();return +(y+height).toFixed(2);
   }));
   assert.deepEqual(mat,[141,141],opp+' and the fallen player share the mat line');
   await capture(key,'slam');
   await seed(opp,3);
   assert.equal(await page.evaluate(()=>coverOpponent(s.q[s.qi])),key);
   await page.evaluate(()=>{const it=s.q[s.qi];if(!wrestleBeat(it.b,'booked'))throw Error('No booked cover');renderBout(it,true);});
   await page.waitForFunction(k=>$('boutArt').dataset.coverGear===k&&!$('pinCount').hidden,key);
   assert.equal(await page.locator('#coverPressArt').evaluate((el,k)=>el.getAttribute('href')===NPC_POSE_CACHE[k].cover.url,key),true);
   await capture(key,'cover');
  }
  // Find a tag card where the first wrestler and legal finisher have
  // different illustrated identities, so using the marquee name would fail.
  const tag=await page.evaluate(()=>{
   for(const opp of [...OPPS,...Array.from({length:24},(_,i)=>'Visiting team '+i)]){
    const it={opp,b:{phase:3,tag:{legal:'johnny'}}},team=tagTeamArt(it);
    const legal=npcStyleForStance(team.oppLegal), apron=npcStyleForStance(team.oppApron);
    if(legal&&legal!==apron)return {opp,legal,apron};
   }
   return null;
  });
  assert.ok(tag,'fixture includes a named legal opponent and a different apron kit');
  await seed(tag.opp,3,{tag:{legal:'johnny',wind:6,sync:4,lane:true}});
  await assets(tag.legal);
  assert.equal(await page.evaluate(()=>coverOpponent(s.q[s.qi])),tag.legal);
  await page.evaluate(()=>{const it=s.q[s.qi];if(!wrestleBeat(it.b,'pair-finish'))throw Error('No booked tag cover');renderBout(it,true);});
  await page.waitForFunction(k=>$('boutArt').dataset.coverGear===k&&!$('pinCount').hidden,tag.legal);
  assert.equal(await page.locator('#coverPressArt').evaluate((el,k)=>el.getAttribute('href')===NPC_POSE_CACHE[k].cover.url,tag.legal),true);
  await seed('Gabe Ward',3);
  await assets('gabe');
  assert.equal(await page.evaluate(()=>coverOpponent(s.q[s.qi])),'gabe','Gabe no longer borrows Brayden’s cover');
  await seed('The Big Guy',3);
  assert.equal(await page.evaluate(()=>coverOpponent(s.q[s.qi])),'visitor','unillustrated opponents keep the shared cover');
  await seed('Lucky Lachlan',1,{format:'sprint',sixBeat:false});
  assert.match(await action('turn-sell').innerText(),/Sell his chest chop/);
  await action('turn-sell').click();
  assert.equal(await page.evaluate(()=>s.q[s.qi].b.last.npcAction),'strike');
  assert.equal(await action('npc-receive-slam').count(),0);
  await seed('Lucky Lachlan',1,{wind:1,trust:1,regional:{back:6}});
  const locked=action('npc-receive-slam');
  assert.equal(await locked.getAttribute('aria-disabled'),'true');
  const why=await locked.innerText();
  assert.match(why,/Back strain/);assert.match(why,/Stamina/);assert.match(why,/Trust/);
  assert.equal(await page.evaluate(()=>wrestleBeat(s.q[s.qi].b,'npc-receive-slam')),false);
  await seed('Lucky Lachlan',1,{carny:'party'});
  assert.equal(await action('npc-receive-slam').count(),0,'no extra slam during the birthday party');
  await page.setViewportSize({width:1024,height:576});
  await page.emulateMedia({reducedMotion:'reduce'});
  await seed('Rocco Steel');
  await action('npc-receive-slam').click();
  assert.equal(await page.locator('#npcActionLayer').isVisible(),false);
  assert.equal(await page.locator('#boutResultPose').isVisible(),true);
  assert.deepEqual(errors,[]);
  console.log('Twelve opponents: their own strikes, slams and pin covers passed. Clean Body/Stamina previews, party restraint and reduced motion passed.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
