const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const root=resolve(__dirname,'..'),src=fs.readFileSync(resolve(root,'index.html'),'utf8');
const part=(a,z)=>src.slice(src.indexOf(a),src.indexOf(z,src.indexOf(a)+a.length));
const nodes=new Map(),art={dataset:{}};
const c=vm.createContext({
 s:{f:{},bod:75}, hasCoaching:()=>false, storyBaseStamina:()=>4,curStage:()=>1,
 $:id=>{if(!nodes.has(id))nodes.set(id,{attrs:{},getAttribute(k){return this.attrs[k];},setAttribute(k,v){this.attrs[k]=v;}});return nodes.get(id);},
 artworkURL:p=>p,ringCoverCache:{'ollie-cover':{aspect:1}},
 validComicPanels:v=>v==null,VENUES:{},SHOW_CARDS:{},castArt:key=>'assets/'+key+'/ready.png'
});
vm.runInContext(fs.readFileSync(resolve(root,'bout.js'),'utf8')+
 part('function opponentFace(','function boutLabel')+
 part('function makeEarlyYardBout(','const ADULT_RINGSIDE')+
 part('const OLLIE_RING =','function setRingOpponent')+
 part('function setSvgArt','function renderResultPose')+
 part('function coverOpponent','function activeRingCover')+
 part('function validBout','function valid')+
 ';api={makeEarlyYardBout,wrestleBeat,nextBoutPhase,ollieRingPose,syncTraineeSprite,opponentFace,coverOpponent,pinnedOpponentStance,validBout};',c);
const a=c.api, ollie=a.makeEarlyYardBout('pressure'),original=a.makeEarlyYardBout('opening');
assert.equal(ollie.opp,'Ollie Pike');
assert.equal(original.opp,'Training Partner');
assert.equal(a.opponentFace(ollie.b,ollie.opp),'ollie');
assert.equal(a.opponentFace(original.b,original.opp),'trainee');
assert.ok(a.validBout(JSON.parse(JSON.stringify(ollie))));
const old=JSON.parse(JSON.stringify(ollie));old.opp='Training Partner';
assert.ok(a.validBout(old));
assert.equal(a.coverOpponent(ollie),'ollie');
assert.equal(a.pinnedOpponentStance(ollie),'assets/trainee/ollie/ready.webp');
assert.equal(a.pinnedOpponentStance(original),'assets/trainee/ready.png');
const assetPaths=new Set(['assets/trainee/ollie/portrait.webp','assets/trainee/ollie/cover.webp','assets/wrestlers/downed/ollie.webp']);
for(const [motion,key] of [['','ready'],['lock','reach'],['reset','reach'],['bump','reach'],['strike','reel'],['near-opp','reel']]){
 art.dataset.motion=motion;
 a.syncTraineeSprite(ollie,art);
 assert.equal(art.dataset.traineeMotion,key);
 const id=key==='reel'?'traineeScared':'traineeReady';
 const path=c.$(id).attrs.href;
 assert.equal(path,'assets/trainee/ollie/'+key+'.webp');
 assetPaths.add(path);
}
assert.ok(a.wrestleBeat(ollie.b,'ropes',{delivery:{kind:'rope',quality:'hit'}}));
ollie.b.phase=a.nextBoutPhase(ollie.b);ollie.b.last=null;
assert.ok(a.wrestleBeat(ollie.b,'booked',{delivery:{kind:'timing',quality:'hit'}}));
art.dataset.motion='pin-loss';
a.syncTraineeSprite(ollie,art,false);
assert.equal(art.dataset.traineeMotion,'ready','No celebration before the count');
a.syncTraineeSprite(ollie,art,true);
assert.equal(art.dataset.traineeMotion,'win');
assetPaths.add(c.$('traineeReady').attrs.href);
a.syncTraineeSprite(original,art);
assert.equal(c.$('traineeReady').attrs.href,'assets/trainee/ready.png','Ollie does not leak into other bouts');
assert.match(src,/'trainee\/ollie\/ready\.webp':'ollie'/);
assert.match(src,/'ollie-cover':OLLIE_RING\.cover/);
assert.match(src,/opp:st\.bout==='drill' \? 'Ollie Pike'/);
assert.equal(assetPaths.size,7);
for(const path of assetPaths){
 const buf=fs.readFileSync(resolve(root,path));
 assert.equal(buf.toString('ascii',8,12),'WEBP');
 assert.ok(buf.length<160000);
}
console.log('Ollie’s seven assets, active ring poses, pin, post-count celebration and old practice saves passed.');
