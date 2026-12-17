const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm'), assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
const html=read('index.html');
const cut=(a,b)=>{const i=html.indexOf(a),z=html.indexOf(b,i+a.length);assert.ok(i>=0&&z>i,a);return html.slice(i,z);};
let focused, screen='title', toName=0, sounds=[];
class El {
 constructor(){this.dataset={};this.attrs={};this.children=[];this.hidden=false;this.classList={contains:k=>k==='active'&&screen==='circuitMenu'};}
 append(...kids){this.children.push(...kids);}
 replaceChildren(...kids){this.children=kids;}
 setAttribute(k,v){this.attrs[k]=v;}
 focus(){focused=this;}
 querySelector(){return this.children.find(ch=>ch.attrs['aria-pressed']==='true');}
}
const nodes=new Map(),$=id=>{if(!nodes.has(id))nodes.set(id,new El());return nodes.get(id);};
let save=null;
const c=vm.createContext({$,document:{createElement:()=>new El()},getComputedStyle:()=>({gridTemplateColumns:'100px 100px 100px 100px 100px'}),showScreen:id=>{screen=id;},
 loadSave:key=>key==='circuit'?save:null,readCircuitUnlocks:()=>new Set(),storeCircuitUnlocks(){},
 CIRCUIT_SAVE_KEY:'circuit',SAVE_KEY:'story',saveIssues:new Map(),saveIssueMessage:()=>'',billedName:d=>d.name,
 artworkURL:p=>p,playCues:n=>sounds.push(n[0]),toName(){toName++;}});
vm.runInContext(cut('const CIRCUIT_MONTHS','const CIRCUIT_UNLOCK_KEY')+
 cut('function circuitWrestlerStand','function circuitWrestlerDown')+
 cut('function circuitRosterStep','function startCircuitRun')+
 cut('function openCircuitMenu','function start()')+
 '\nlet circuitPick="original", startingCircuit=false;api={openCircuitMenu,showCircuitSelect,backFromCircuit,newCircuit,circuitRosterStep};',c);
const A=c.api;
A.openCircuitMenu();
assert.equal(screen,'circuitMenu');assert.equal($('circuitIntro').hidden,false);assert.equal($('circuitSelect').hidden,true);assert.equal(focused,$('showCircuitRoster'));
A.showCircuitSelect(true);
const roster=$('circuitRoster'), tiles=roster.children;
assert.equal(tiles.length,17);
assert.equal(tiles.filter(t=>!t.disabled).length,6);
assert.equal(focused,tiles[0]);assert.equal($('resumeCircuit').hidden,true);
function press(key){let n=0;roster.onkeydown({key,target:focused,preventDefault(){n++;}});assert.equal(n,1);}
press('ArrowRight');assert.equal($('circuitFeaturedName').textContent,'Bushido');
press('ArrowRight');assert.equal($('circuitFeaturedName').textContent,'Merc');
press('End');assert.equal($('circuitFeaturedName').textContent,'Damian');
assert.equal(tiles.filter(t=>t.tabIndex===0).length,1);
press('Enter');assert.equal(toName,1);assert.equal(sounds.at(-1),'bell');
A.backFromCircuit();assert.equal($('circuitIntro').hidden,false);assert.equal(focused,$('showCircuitRoster'));
A.backFromCircuit();assert.equal(screen,'title');assert.equal(focused,$('circuitBtn'));
save={name:'Test',monthN:6,circuit:{wrestler:'robby',season:12}};
A.openCircuitMenu();assert.equal($('resumeCircuit').hidden,false);assert.equal(focused,$('resumeCircuit'));assert.match($('circuitSaveNote').textContent,/Month 6 of 12/);
A.showCircuitSelect(true);assert.equal($('circuitFeaturedName').textContent,'Robby');
assert.equal($('resumeCircuit').hidden,true);
const mock=Array.from({length:10},()=>({disabled:false}));
mock[5].disabled=true;
assert.equal(A.circuitRosterStep(mock,mock[0],'ArrowDown',5),null);
assert.equal(A.circuitRosterStep(mock,mock[1],'ArrowDown',5),mock[6]);
assert.equal(A.circuitRosterStep(mock,mock[4],'ArrowRight',5),mock[6]);
assert.match(read('ui.css'),/prefers-reduced-motion:no-preference[\s\S]*circuit-arrival/);
for(const [,js] of html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/gi))new vm.Script(js);
console.log('Circuit intro, locked slots, keyboard navigation and confirmation, back, and direct resume passed.');
