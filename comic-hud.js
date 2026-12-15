/* Comic match display. All values are derived from the current bout;
   these drawings never change heat, available moves or the booked result. */
const ComicHud = (() => {
  const svg=(body, cls='')=>`<svg viewBox="0 0 100 70" class="${cls}" aria-hidden="true" focusable="false">${body}</svg>`;
  const star='<path class="ink-flare" d="M5 52 17 37 5 25l22 1 2-19 15 13L61 5l4 20 26-9-9 18 15 11-23 5 5 17-22-8-13 10-6-13-23 7z"/>';
  const mat='<path class="ink-speed" d="M12 56h76M20 61h50m8 0h8"/>';
  const type={
    pin:'<path class="ink-other" d="m16 49 10-8 19 2 11 5 12-20 8 2-6 22-9 4H17z"/><circle class="ink-other" cx="19" cy="40" r="6"/><path class="ink-you" d="m26 43 9-19 21-2 14 10-8 6-14-7-7 13 15 5-1 6-23-4z"/><circle class="ink-you" cx="47" cy="15" r="7"/>',
    cover:'<path class="ink-other" d="m14 49 15-9 13 3 24 1 13 6-4 5H14z"/><circle class="ink-other" cx="21" cy="36" r="6"/><path class="ink-you" d="m31 37 18-14 15 3 13 15-5 7-15-12-13 7-1 12-7 1-6-13z"/><circle class="ink-you" cx="67" cy="17" r="7"/>',
    lift:'<path class="ink-you" d="m42 30 20-4 7 8-6 12 7 11-9 2-13-14-6 13-11-1 8-20-10-2-6-16 6-4 8 13z"/><circle class="ink-you" cx="55" cy="22" r="6"/><path class="ink-other" d="m15 21 12-9 20 0 14-5 19 4-1 7-18-2-18 8-19 3z"/><circle class="ink-other" cx="17" cy="11" r="6"/><path class="ink-speed" d="M78 27l8 2m-9 5 13 5"/>',
    strike:'<path class="ink-you" d="m22 34 12-12 13 3 16-8 6 7-22 13-6 11 11 10-8 2-15-12-8 10-8-3 9-17z"/><circle class="ink-you" cx="36" cy="13" r="6"/><path class="ink-other" d="m72 28 11 7-1 13 10 10-9 3-9-11-6 8-7-4 6-17z"/><circle class="ink-other" cx="82" cy="25" r="6"/><path class="ink-speed" d="M67 13l4-6m2 12 6-3m-8 9 5 3"/>',
    tag:'<path class="ink-you" d="M13 50l20-15 2-14q1-4 5-3l5 11 10-7 4 5-13 18-23 15z"/><path class="ink-other" d="m90 12-20 23-9 4-8-4 9-13 18-18z"/><path class="ink-speed" d="m47 13 1-7m7 11 5-7m-7 38 1 7"/>',
    rope:'<path class="ink-speed" d="M10 18h82M10 29h82"/><path class="ink-you" d="m23 49 11-13 10 2 14 4 17-18q5-4 9 0l-5 9-16 20-26-1-9 6H14z"/><circle class="ink-you" cx="49" cy="32" r="6"/>',
    reset:'<path class="ink-you" d="m42 30 15-4 13 7-6 9-7-4 6 18-10 1-7-12-9 13-10-2 11-17-9 3-4-8z"/><circle class="ink-you" cx="49" cy="19" r="7"/><path class="ink-speed" d="M15 35c0-12 9-20 20-23m-16 3 16-3-8 9M81 27c5 11 2 20-8 28m1-11-1 11 12-5"/>',
    stop:'<path class="ink-you" d="M35 52V38l9-11h12l9 11v14z"/><circle class="ink-you" cx="50" cy="17" r="8"/><path fill="none" stroke="#301e24" stroke-width="8" stroke-linecap="round" d="m33 31 33 20m0-20L33 51"/><path fill="none" stroke="#ffe2ad" stroke-width="4" stroke-linecap="round" d="m33 31 33 20m0-20L33 51"/><path class="ink-speed" d="M22 18l4 6m51-6-4 6"/>',
    crowd:'<path class="ink-you" d="M30 56v-17l-9-14 6-5 13 13h20l13-13 6 5-9 14v17z"/><circle class="ink-you" cx="50" cy="20" r="8"/><path class="ink-speed" d="m17 13-6-4m29 1-2-7m22 7 2-7m21 10 6-4"/>'
  };
  const thumb='<path d="M25 31h13v28H25z" class="glove-cuff"/><path class="glove-skin" d="M39 32l11-11 4-13q1-5 6-3 6 2 5 10l-2 12h15q6 0 7 5 1 4-3 6 4 5-2 9 3 5-3 8 0 5-7 6H50l-11-4z"/><path class="ink-speed" d="M70 37h11m-11 9h9m-10 9h7"/>';
  const palms='<path class="glove-cuff" d="m8 49 15-9 9 16-18 10z"/><path class="glove-skin" d="M22 43l3-14 8-18q3-4 6-1 2 2 0 6l-4 12 8-17q2-4 6-2 3 2 1 6l-5 14 4-8q2-4 5-2 3 2 1 6l-5 15-5 7-13 11z"/>';
  const gestures={
    clap:svg(star+`<g class="clap-left">${palms}</g><g class="clap-right" transform="translate(100 0) scale(-1 1)">${palms}</g><path class="ink-speed clap-rays" d="m50 4 0 8m-18-5 5 7m31-7-5 7"/>`,'comic-gesture'),
    up:svg(star+thumb,'comic-gesture'),
    down:svg(star+'<g transform="translate(0 69) scale(1 -1)">'+thumb+'</g>','comic-gesture'),
    watch:svg('<path class="ink-speed" d="M14 37h14m9 0h17m9 0h19"/>','comic-gesture')
  };
  const keys={
    pin:/^(booked|take-two|give-two|pair-finish|heel-finish-booked|steal|centre-cover)/,
    cover:/^(safe-singles|pair-simple|heel-finish-simple|injury-adjust)/,
    lift:/slam|powerbomb|suplex|extra-finish|big-bump/,
    strike:/kick|counter|rebound|strike|forearm|chop|crossbody|rush/,
    stop:/refuse|walkout|call-off|signal-steward|tell-ref/,
    rope:/rope|corner-escape/,
    tag:/tag|pair-(double|blind|five)/,
    reset:/lock|hold|reset|breath|audible|chain|rehears|safe|rest|wait/
  };
  function moveArt(key) {
    const family=Object.keys(keys).find(id=>keys[id].test(key)) || 'crowd';
    const ink=document.createElement('span');
    ink.className='comic-move-art';ink.dataset.ink=family;ink.setAttribute('aria-hidden','true');
    ink.innerHTML=svg(star+mat+type[family]);
    return ink;
  }
  function crowdRead(b) {
    const hit=b.last, delta=hit ? (b.heat-(hit.heatBefore??b.heat)) : 0;
    if (hit?.result?.method==='medical') return ['watch','The room goes quiet'];
    if (hit?.result?.method==='countout') return ['down','Crowd let down'];
    if (b.mask && b.heat>=2 && !(b.heelCued && b.heelSupport>=2)) return ['down','They’re booing the heel'];
    if (hit?.result?.won && !hit.result.fumbled) return ['up','They’re behind you'];
    if (delta<0) return ['down','Crowd let down'];
    if (delta>0 && b.heat>=4 || b.heat>=5) return ['up','They’re behind you'];
    if (delta>0 || b.heat>=2) return ['clap','Claps are building'];
    return ['watch','The crowd is watching'];
  }
  let vsShown=null, lastCue=null;
  function render(it, careerBody, openInjuries, pendingCount=false) {
    const b=it.b, ring=document.getElementById('ringFrame');
    let crowd=ring.querySelector('.comic-crowd');
    if(!crowd) {
      crowd=document.createElement('aside');crowd.className='comic-crowd';crowd.setAttribute('aria-label','Crowd reaction');
      const title=document.createElement('b');title.textContent='Crowd';
      const count=document.createElement('span'); count.className='comic-crowd-count';
      const art=document.createElement('span');art.className='comic-crowd-gesture';
      const stack=document.createElement('span');stack.className='comic-crowd-stack';stack.setAttribute('aria-hidden','true');
      for(let i=0;i<6;i++) stack.append(document.createElement('i'));
      const caption=document.createElement('strong'); caption.className='comic-crowd-caption';caption.setAttribute('aria-live','polite');
      crowd.append(title,count,art,stack,caption);ring.append(crowd);
    }
    const [pose,caption]=pendingCount ? ['watch','Waiting for the count'] : crowdRead(b);
    const reactionChanged=crowd.dataset.reaction!==pose;
    crowd.dataset.reaction=pose;
    crowd.querySelector('.comic-crowd-count').textContent=b.heat+'/6';
    const chant=document.getElementById('crowdBar');
    let mini=chant.querySelector('.comic-crowd-mini');
    if(!mini){
      mini=document.createElement('span');mini.className='comic-crowd-mini';
      mini.setAttribute('aria-hidden','true');chant.append(mini);
    }
    mini.dataset.reaction=pose;
    mini.title=caption;
    if(reactionChanged || lastCue!==b.last) {
      crowd.querySelector('.comic-crowd-gesture').innerHTML=gestures[pose];
      crowd.querySelector('.comic-crowd-caption').textContent=caption;
      mini.innerHTML=gestures[pose];
    }
    for(const [i,segment] of [...crowd.querySelector('.comic-crowd-stack').children].entries())segment.classList.toggle('on',i<b.heat);
    lastCue=b.last;
    let damage=ring.querySelector('.comic-damage');
    if(!damage) {
      damage=document.createElement('button');damage.className='comic-damage';damage.type='button';damage.setAttribute('aria-haspopup','dialog');
      damage.innerHTML=svg('<path class="ink-speed" d="M14 37h14l8-15 9 30 9-17h26"/><path class="ink-speed" d="M33 10h-4m-15 45h14m47 0h13"/>')+
        '<span><b>Body <span data-body></span></b><small data-wear></small><small data-region></small></span>';
      ring.append(damage);
    }
    damage.onclick=openInjuries;
    const wear=Math.max(0,b.wear||0);
    const regions=[...new Set([...Object.keys(b.regional||{}),...Object.keys(b.strain||{})])].map(k=>[
      k,Math.min(12,(b.regional?.[k]||0)+(b.strain?.[k]||0))
    ]).filter(([,load])=>load>0).sort((a,z)=>z[1]-a[1]);
    const areaName=site=>({tailbone:'Tailbone',hamstring:'Hamstring',shoulder:'Shoulder'}[site]||site[0].toUpperCase()+site.slice(1));
    damage.querySelector('[data-body]').textContent=Math.max(0,Math.min(100,careerBody||0))+'/100';
    damage.querySelector('[data-wear]').textContent=wear?'Wear this match +'+wear:'No wear this match';
    const fresh=Object.entries(b.last?.moveStrain||{}).sort((a,z)=>z[1]-a[1])[0];
    damage.querySelector('[data-region]').textContent=fresh ? areaName(fresh[0])+' +'+fresh[1]+' strain' :
      regions.length ? areaName(regions[0][0])+' strain '+regions[0][1]+'/12' : 'No marked strain';
    damage.title='Open injury map. Body is your starting career stat; match wear settles after the bell.';
    damage.dataset.wear=wear>0?'yes':'no';
    if(b.drill || b.heelLed || b.tag || b.format==='rumble' || b.interruptions || b.storySpot) {
      ring.removeAttribute('data-comic-shot');
    } else ring.toggleAttribute('data-comic-shot',true);
    const badge=document.querySelector('#vn .pr-slot');
    if(vsShown!==it && badge) {
      badge.classList.remove('comic-vs-pop');void badge.offsetWidth;badge.classList.add('comic-vs-pop');vsShown=it;
    }
  }
  return {moveArt,crowdRead,render};
})();
