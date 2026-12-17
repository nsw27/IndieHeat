const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const from=html.indexOf('const WALKOUT_GIMMICKS'),to=html.indexOf('const ringerSeen',from);
assert.ok(from>=0&&to>from);
let now=0, modal, cues=[], bells=0, mono=0, started=0, stopped=0, touched=0, next=1;
const timers=new Map(), intervals=new Map();
const game={append(n){modal=n;n.isConnected=true;}};
class Node extends EventTarget {
 constructor(tag){super();this.tag=tag;this.open=false;this.children=[];this.dataset={};}
 append(...nodes){this.children.push(...nodes);}
 insertBefore(node,before){this.children.splice(this.children.indexOf(before),0,node);}
 setAttribute(){ }
 showModal(){this.open=true;}
 close(){this.open=false;this.dispatchEvent(new Event('close'));}
 remove(){this.isConnected=false;}
 focus(){touched++;}
}
const document=Object.assign(new EventTarget(),{hidden:false,querySelector:()=>null,activeElement:null,createElement:tag=>new Node(tag)});
const c=vm.createContext({FAST:false,matchMedia:()=>({matches:false}),performance:{now:()=>now},document,AbortController,muted:false,musicMuted:false,
 $:()=>game,artworkURL:p=>p,playCues:n=>cues.push(...n),
 soundBus:{},toggleMusic:()=>{c.musicMuted=!c.musicMuted;},
 actx:{createBuffer:(channels,length,rate)=>{mono++;const a=new Float32Array(length);return {duration:length/rate,getChannelData:()=>a};},
   createBufferSource:()=>({connect(){},disconnect(){},start(){started++;},stop(){stopped++;}})},
 setTimeout:(f,d)=>{const id=next++;timers.set(id,{f,d});return id;},clearTimeout:id=>timers.delete(id),
 setInterval:(f,d)=>{const id=next++;intervals.set(id,{f,d});return id;},clearInterval:id=>intervals.delete(id)
});
vm.runInContext(html.slice(from,to)+'\nthis.api={WALKOUT_PORTRAITS,WALKOUT_SALUTES,entranceFighter,entranceKeyForArt,entranceClock,entranceOrganBuffer,playRingEntrance,dismissRingEntrance};',c);
const api=c.api, ring=()=>{bells++;};
assert.equal(api.entranceKeyForArt('assets/wrestlers/gabe-ready.webp','Gabe Ward'),'gabe');
assert.equal(api.entranceKeyForArt('assets/wrestlers/purple-mohawk.png','The Big Guy'),'big');
const sprites=[...Object.values(api.WALKOUT_PORTRAITS),...Object.values(api.WALKOUT_SALUTES)];
assert.equal(new Set(sprites).size,40);
for(const sprite of sprites)assert.equal(fs.readFileSync(path.join(__dirname,'..',sprite)).subarray(8,12).toString(),'WEBP',sprite);

const leroy=api.entranceFighter('leroy','Leroy Read');
const cleric=api.entranceFighter('cleric','Cleric Declan');
const other=api.entranceFighter('custom','Custom Name','robby');
for(const mode of ['story','circuit','tv']){
 api.playRingEntrance({left:leroy,right:other,mode,heelLeft:true},ring);
 assert.equal(modal.dataset.presentation,mode);
 assert.equal(modal.children[1].children[0].dataset.heel,'true');
 const [blue,red]=modal.children[1].children, [art,plate]=blue.children;
 assert.equal(art.className,'ring-walkout-art');
 assert.equal(plate.tag,'figcaption');assert.equal(plate.children[0].textContent,'Leroy Read');
 const actor=art.children[0], partner=red.children[0].children[0];
 assert.equal(actor.children[0].src,'assets/entrances/leroy-front.webp');
 assert.equal(actor.children[1].src,'assets/entrances/leroy-pose.webp');
 actor.children[1].onload();assert.equal(actor.dataset.poseReady,'true');
 actor.children[1].onerror();assert.ok(!actor.dataset.poseReady&&!actor.children[0].hidden);
 assert.equal(partner.children[0].src,'assets/entrances/robby-front.webp');
 assert.equal(partner.children[1].src,'assets/entrances/robby-pose.webp');
 assert.equal([...timers.values()][0].d,2550);
 modal.children.at(-1).children.at(-1).onclick();
 assert.ok(!modal.open&&!modal.isConnected&&timers.size===0);
}
assert.equal(bells,3);
api.playRingEntrance({left:leroy,right:cleric,mode:'tv'},ring);
assert.equal([...timers.values()][0].d,720000);assert.equal(started,1);assert.equal(mono,1);
assert.equal(api.entranceClock(719000),'11:59');
const [,music]=modal.children.at(-1).children;
music.onclick();assert.equal(stopped,1);music.onclick();assert.equal(started,2);
now=719000;[...intervals.values()][0].f();assert.equal(bells,3);
assert.equal(modal.children.at(-1).children[0].children[0].textContent,'11:59 / 12:00');
now=720000;[...timers.values()][0].f();assert.equal(bells,4);assert.equal(stopped,2);
api.playRingEntrance({left:cleric,right:leroy,mode:'story'},ring);
assert.equal(mono,1,'loop reused');
modal.dispatchEvent(new Event('cancel',{cancelable:true}));assert.equal(bells,5);assert.equal(stopped,3);
api.playRingEntrance({left:leroy,right:cleric,mode:'circuit'},ring);api.dismissRingEntrance(false);assert.equal(bells,5);assert.equal(stopped,4);
c.matchMedia=()=>({matches:true});api.playRingEntrance({left:other,right:leroy,mode:'story'},ring);
assert.equal(modal.dataset.still,'true');assert.equal([...timers.values()][0].d,1400);api.dismissRingEntrance();
c.FAST=true;api.playRingEntrance({left:cleric,right:leroy,mode:'tv'},ring);assert.equal(timers.size,0);assert.equal(bells,7);
const sample=api.entranceOrganBuffer(c.actx).getChannelData(0);
assert.equal(sample[0],0);assert.equal(sample.at(-1),0);assert.ok(sample.some(v=>Math.abs(v)>.1));
assert.ok(sample.every(v=>Number.isFinite(v)&&Math.abs(v)<.9));assert.ok(touched>0&&cues.includes('boo'));
console.log('Two entrance cels per wrestler, separate nameplates, custom art, reduced motion, 12-minute clock, skip/Escape, one bell, and looping organ lifecycle passed.');
