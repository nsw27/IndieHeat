const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {resolve}=require('node:path');
const root=resolve(__dirname,'..'),src=fs.readFileSync(resolve(root,'index.html'),'utf8');
const part=(a,z)=>src.slice(src.indexOf(a),src.indexOf(z,src.indexOf(a)+a.length));
const c=vm.createContext({SALTLINE:'Saltline Wrestling',L:(who,txt,mood,o)=>({t:'line',who,txt,mood,...o}),R:o=>({t:'res',...o}),s:null,st:null,show:()=>true});
vm.runInContext(part('const workedRoadCard','const INTERSTATE_PLATES')+
 part('function interstateLoadoutAvailable','function genPost(')+
 'api={interstateLoadoutAvailable,interstateLoadout}; hook=()=>{'+part('  if (st.interstateLoadout','  if (st.month)')+'};',c);
const a=c.api, state=(f={})=>({bod:60,mon:80,step:18,f:{showedInterstateCrew:true,...f}});
const shared=state({interstateRoadShared:true,fanHeadbands:true});
c.s=shared;c.st={interstateLoadout:true};
assert.ok(c.hook());assert.equal(shared.step,19);assert.equal(shared.qi,0);
assert.equal(shared.f.saltlineFamilyPhotos,true);
const sharedQueue=shared.q;
assert.equal(sharedQueue[0].ctx.bg,'interstateFanPhotos');assert.match(sharedQueue[0].txt,/blue headbands/);
assert.ok(sharedQueue.findIndex(i=>i.kind==='interstate-packdown')>0);
assert.match(sharedQueue.find(i=>i.ctx.bg==='interstatePhotoStop').txt,/Robby.*parked car/);
assert.match(sharedQueue.find(i=>i.ctx.bg==='interstateSundayPlay').txt,/Sunday afternoon|dragon/);
assert.match(sharedQueue.at(-1).txt,/no sleep.*sleep through dinner/);
assert.equal(sharedQueue.at(-1).e.bod,-2);
assert.equal(shared.bod,60,'Queuing a result does not debit Body early');
assert.equal(shared.mon,80,'No second travel charge or invented merch proceeds');
const solo=state({interstateRoadSolo:true,showedInterstateCrew:false,leftInterstateCrew:true});
const soloQ=a.interstateLoadout({},solo);
assert.match(soloQ[0].txt,/spares/);
const stop=soloQ.find(i=>i.ctx.bg==='interstatePhotoStop');
assert.match(stop.txt,/eight-hour drive back.*park.*go any farther/);assert.doesNotMatch(stop.txt,/Robby/);
assert.equal(soloQ.find(i=>i.kind==='interstate-packdown').e.bod,-2);
for(const f of [{interstateRoadSkipped:true},{saltlinePulledTag:true},{ringMedicalSite:'head'},{injuryExit:true}]){
 c.s=state(f);assert.equal(a.interstateLoadoutAvailable(c.s),false);
 assert.equal(c.hook(),undefined);
 assert.equal(c.s.step,18);
 assert.equal(c.s.f.saltlineFamilyPhotos,undefined);
}
assert.equal(a.interstateLoadoutAvailable({...state(),bod:12}),false);
assert.equal(a.interstateLoadoutAvailable({...state(),f:{}}),false,'Older saves with no pack-down decision keep their original fallback');
for(const key of ['interstateFanPhotos','interstatePhotoStop','interstateSundayPlay','interstateSundaySleep']){
 const path=src.match(new RegExp(key+":\\{src:'([^']+)'"))?.[1];assert.ok(path);
 const data=fs.readFileSync(resolve(root,path));assert.equal(data.toString('ascii',8,12),'WEBP');assert.ok(data.length<500000);
}
console.log('Interstate homecoming passed: shared and solo routes, both merch histories, art, single fatigue charge, and cleared/medical/legacy gates.');
