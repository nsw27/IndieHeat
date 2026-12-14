/* A short pseudo-3D arcade road. Drawing and hit detection use the same
   distance, so a car never hits until it reaches the player's bumper. */
const RoadArcade = (() => {
  const LENGTH=18, FUEL_START=68, BURN=3.6, CRASH=17, FILL=13, CAN_VALUE=5;
  // Each trip draws its own road from the booking, so it can't be learned by heart.
  // Ten rows: the gaps shrink toward the end, five rows carry a fuel can, and
  // every row leaves at least one clear lane that is reachable in time.
  const ROW_TIMES=[2.9,4.75,6.5,8.15,9.7,11.15,12.5,13.75,14.9,16.4];
  const FUEL_ROWS=5;
  function seeded(seed){
    let a=(seed*2654435761+97)>>>0;
    return ()=>{a=(a+0x6D2B79F5)>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
  }
  function layout(variant){
    const rnd=seeded(variant), pick=list=>list[Math.floor(rnd()*list.length)];
    const fuelAt=new Set();
    // Never two fuel rows in the opening pair, and always one in the fast last stretch.
    fuelAt.add(8+Math.floor(rnd()*2));
    while(fuelAt.size<FUEL_ROWS)fuelAt.add(1+Math.floor(rnd()*9));
    let clear=0;
    return ROW_TIMES.map((at,i)=>{
      const lanes=[-1,0,1];
      // Late rows like to put the gap on the far side of where you just were.
      const far=lanes.filter(l=>Math.abs(l-clear)===2);
      const open=i>=6 && far.length && rnd()<.6 ? pick(far) : pick(lanes);
      clear=open;
      const others=lanes.filter(l=>l!==open), cells=[];
      if(fuelAt.has(i)){
        cells.push([open,'fuel']);
        const blocked=rnd()<.5 ? others : [pick(others)];
        blocked.forEach(l=>cells.push([l,rnd()<.5?'car':'ute']));
      }else others.forEach(l=>cells.push([l,rnd()<.5?'car':'ute']));
      return [at,cells];
    });
  }
  const MAX_SAVING=FUEL_ROWS*CAN_VALUE;
  function create(variant=0) {
    return {t:0,lane:0,from:0,shift:0,fuel:FUEL_START,cans:0,contacts:0,arrival:null,events:[],
      traffic:layout(variant).flatMap(([at,cells])=>cells.map(([lane,kind])=>({at,lane,kind,done:false})))};
  }
  function position(s) {
    const p=Math.min(1,(s.t-s.shift)/.13);
    return s.from+(s.lane-s.from)*(1-(1-p)**2);
  }
  function steer(s,step) {
    if(s.arrival!==null || ![-1,1].includes(step))return;
    const next=Math.max(-1,Math.min(1,s.lane+step));
    if(next===s.lane)return;
    s.from=position(s);s.shift=s.t;s.lane=next;
  }
  function advance(s,seconds) {
    if(s.arrival!==null||!(seconds>0))return;
    const end=Math.min(LENGTH,s.t+seconds);
    function burnTo(at){
      const elapsed=Math.max(0,at-s.t), drain=elapsed*BURN;
      if(drain>=s.fuel){
        s.t+=s.fuel/BURN;s.fuel=0;s.arrival=false;return false;
      }
      s.fuel-=drain;s.t=at;return true;
    }
    for(const obj of s.traffic){
      if(obj.done||obj.at>end)continue;
      if(!burnTo(obj.at))return;
      obj.done=true;
      if(Math.abs(position(s)-obj.lane)>.4)continue;
      if(obj.kind==='fuel'){
        s.cans++;s.fuel=Math.min(100,s.fuel+FILL);s.events.push('fuel');
      }else{
        s.contacts++;s.fuel=Math.max(0,s.fuel-CRASH);s.events.push('traffic');
        if(!s.fuel){s.arrival=false;return;}
      }
    }
    if(burnTo(end)&&end===LENGTH)s.arrival=true;
  }
  function projectedSaving(s){
    return Math.min(MAX_SAVING,s.cans*CAN_VALUE);
  }
  function saving(s){return s.arrival===true ? projectedSaving(s) : 0;}
  const W=880,H=398,HORIZON=116,PLAYER=332,VIEW=4.2;
  function point(s,p,l=0){
    const bend=52*Math.sin(s.t*.42)*(1-p)**2;
    const y=HORIZON+(PLAYER-HORIZON)*p;
    const half=15+345*p;
    return [W/2+bend+(half*2/3)*l,y,half];
  }
  function poly(g,points,fill,stroke=null,width=2){
    g.beginPath();g.moveTo(...points[0]);points.slice(1).forEach(p=>g.lineTo(...p));g.closePath();
    g.fillStyle=fill;g.fill();
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke();}
  }
  function shape(g,x,y,k,fill,player=false){
    g.save();g.translate(x,y);g.scale(k,k);
    const ink='#231719';
    if(k<.15){g.restore();return;}
    if(fill==='fuel'){
      g.fillStyle='#ffe5a5';g.beginPath();g.ellipse(0,-21,23,26,0,0,Math.PI*2);g.fill();
      poly(g,[[-15,-7],[-15,-37],[-10,-42],[11,-42],[16,-32],[16,-7]],'#e89639',ink,3);
      poly(g,[[-9,-37],[4,-37],[4,-32],[-9,-32]],ink);
      poly(g,[[-10,-24],[-7,-28],[11,-14],[8,-11]],'#ffde82');
      poly(g,[[-9,-13],[8,-28],[11,-24],[-6,-9]],'#ffde82');
      g.restore();return;
    }
    g.fillStyle='#180e1870';g.beginPath();g.ellipse(0,2,51,9,0,0,Math.PI*2);g.fill();
    g.fillStyle=ink;g.fillRect(-42,-17,13,25);g.fillRect(29,-17,13,25);
    const isUte=fill==='ute';
    const body=player?'#247296':isUte?'#a04c3a':'#e3a15f';
    poly(g,[[-44,-2],[-48,-28],[-31,-40],[-22,-63],[24,-63],[34,-41],[48,-30],[44,-2]],body,ink,3);
    poly(g,[[-25,-43],[-18,-58],[20,-58],[27,-43]],'#26323f',ink,2);
    poly(g,[[-18,-55],[-9,-55],[2,-44],[-8,-44]],'#80959c');
    if(isUte) poly(g,[[-37,-37],[39,-37],[43,-21],[-40,-21]],'#493133',ink,2);
    else poly(g,[[-43,-29],[42,-29],[38,-21],[-38,-21]],player?'#8fcad3':'#fcd28c',ink,2);
    poly(g,[[-44,-8],[44,-8],[42,0],[-42,0]],'#756163',ink,2);
    g.fillStyle=player?'#ffad8a':'#ff8868';g.fillRect(-41,-23,13,7);g.fillRect(28,-23,13,7);
    g.fillStyle='#ffe0a3';g.fillRect(-9,-13,18,6);
    if(player){g.fillStyle='#2b303d';g.fillRect(-5,-11,10,2);}
    g.restore();
  }
  function draw(canvas,s,reduced=false) {
    const g=canvas.getContext('2d');
    const sky=g.createLinearGradient(0,0,0,155);sky.addColorStop(0,'#50304a');sky.addColorStop(1,'#ed9970');
    g.fillStyle=sky;g.fillRect(0,0,W,H);
    g.fillStyle='#ffc184';g.beginPath();g.arc(645,85,43,0,Math.PI*2);g.fill();
    for(let row=0;row<3;row++){
      const hills=Array.from({length:18},(_,i)=>[i*58-48,103+row*8+Math.sin(i*1.7+row)*11]);
      poly(g,[...hills,[W,H],[0,H]],['#785466','#634552','#62483f'][row]);
    }
    g.fillStyle='#694c3f';g.fillRect(0,135,W,H);
    for(let i=0;i<20;i++){
      const y=HORIZON+15+i*17;
      for(let j=0;j<36;j++){
        g.fillStyle=(i+j)%3===0?'#e5a56b43':'#281f3248';
        g.fillRect(j*26+(i%2)*8,y,2+i/7,2+i/7);
      }
    }
    for(let i=0;i<24;i++){
      const p=i/16,q=(i+1)/16,a=point(s,p),b=point(s,q);
      poly(g,[[a[0]-a[2]-8*p,a[1]],[a[0]+a[2]+8*p,a[1]],[b[0]+b[2]+8*q,b[1]],[b[0]-b[2]-8*q,b[1]]],'#cda578');
      poly(g,[[a[0]-a[2],a[1]],[a[0]+a[2],a[1]],[b[0]+b[2],b[1]],[b[0]-b[2],b[1]]],'#332d3e');
    }
    for(let i=0;i<13;i++){
      const z=((i+(reduced ? 0 : s.t*4.6))%13)/12,p=z*z,q=(z+.042)**2;
      for(const l of [-.5,.5]){
        const [x,y]=point(s,p,l),[u,v]=point(s,q,l),w=1+3*p;
        poly(g,[[x-w,y],[x+w,y],[u+w,v],[u-w,v]],'#f5d5aa');
      }
    }
    for(let i=0;i<12;i++){
      const z=((i/12+(reduced?0:s.t*.24))%1),p=z*z;
      const [x,y,half]=point(s,p), side=i%2?1:-1, far=x+side*(half+27+40*p);
      const size=6+45*p;
      if(far<0||far>W)continue;
      poly(g,[[far-2,y],[far+4,y],[far+2,y-size],[far-4,y-size]],'#342535');
      for(let k=0;k<3;k++){
        g.fillStyle=k===1?'#353f39':'#414841';g.beginPath();
        g.ellipse(far+(k-1)*size*.25,y-size*(1-.09*k),size*.31,size*.22,0,0,Math.PI*2);g.fill();
      }
    }
    const left=LENGTH-s.t;
    if(left<VIEW && s.arrival!==false){
      const p=(1-left/VIEW)**2, [x,y,half]=point(s,p);
      g.fillStyle='#caa179';g.fillRect(x-half-3,y-65*p,5,y-(y-65*p));g.fillRect(x+half-2,y-65*p,5,65*p);
      g.fillStyle='#482833';g.fillRect(x-half-6,y-71*p,half*2+12,20*p+5);
      g.fillStyle='#ffdf93';g.textAlign='center';g.font='900 '+Math.max(5,23*p)+'px system-ui';g.fillText('TERNHAVEN →',x,y-55*p);
    }
    for(const obj of [...s.traffic].sort((a,b)=>b.at-a.at)){
      const d=obj.at-s.t;
      if(d>VIEW||d<-.38||obj.done&&Math.abs(obj.lane-position(s))<.41)continue;
      const p=(1-d/VIEW)**2,[x,y]=point(s,p,obj.lane);
      shape(g,x,y,.12+p*.93,obj.kind);
    }
    const [px,py]=point(s,1,position(s));
    shape(g,px,py+2,1.09,'car',true);
    if(s.arrival!==null){
      g.fillStyle='#231725a8';g.fillRect(0,0,W,H);
      g.textAlign='center';g.font='italic 900 58px system-ui';
      g.lineWidth=8;g.strokeStyle='#261921';g.fillStyle=s.arrival?'#ffe19d':'#ffab8e';
      const stamp=s.arrival?'AT THE VENUE':'OUT OF FUEL';
      g.strokeText(stamp,W/2,H*.54);g.fillText(stamp,W/2,H*.54);
    }
  }
  return {create,steer,advance,saving,projectedSaving,draw,LENGTH,W,H,CAN_VALUE,MAX_SAVING};
})();
if(typeof module==='object')module.exports=RoadArcade;
