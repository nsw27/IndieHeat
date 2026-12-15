/* Comic match display. All values are derived from the current bout;
   these drawings never change heat, available moves or the booked result. */
const ComicHud = (() => {
  const base='assets/comic-buttons/';
  const keys={
    'side-kick':/^body-rebound$/,
    'double-team':/^pair-double$/,
    'lock-up':/^lock$/,
    'sell-bump':/^(sell|turn-sell|cut-sell|party-big-bump|feed-his-reel)$/,
    'party-kid':/^(party-chop|party-kid-help)$/,
    'camera-call':/^(frame|frame-open)$/,
    'time-bell':/^bell$/,
    'party-hat':/^party-hat$/,
    crowd:/^(play|party-high-five|party-chant|known-chant|heel|showboat)$/,
    nearfall:/^(take-two|give-two|heel-close-two)$/,
    suplex:/^suplex$/,
    powerbomb:/^merc-powerbomb$/,
    crossbody:/^expo-crossbody$/,
    pin:/^(booked|pair-finish|heel-finish-booked|steal|centre-cover)/,
    cover:/^(safe-singles|pair-simple|heel-finish-simple|injury-adjust)/,
    regroup:/^(audible|turn-centre|back-to-hold|go-home|wrap)$/,
    'ref-reset':/^(signal-steward|ask-ref|tell-ref|let-ref-see|pair-stop-shortcut)$/,
    forearm:/forearm|^(catch-showboat|fire-stiff|stiff-out|turn-counter|quick-counter|strike)$/,
    breath:/^(breath|wait-crowd|heel-listen|cut-rest|concede-cut)$/,
    lift:/slam|powerbomb|suplex|extra-finish|big-bump/,
    strike:/kick|counter|rebound|strike|forearm|chop|crossbody|rush/,
    stop:/refuse|walkout|call-off|signal-steward|ask-ref|tell-ref/,
    rope:/rope|corner-escape/,
    tag:/tag|pair-(double|blind|five|hot)/,
    reset:/^(flash|steady-comeback|trained|skill-chain|rehearsed-comeback)$|lock|hold|reset|audible|chain|rehears|safe/,
    rest:/breath|rest|wait/,
    guard:/guard|block|absorb|brace|sell/
  };
  const weekArt={
    work:'work', collect:'payment', gym:'drill', timing:'drill', practice:'drill', comeback:'drill',
    weights:'weights', mobility:'mobility', light:'drill', rest:'rest', physio:'rest',
    promo:'promo', media:'reel', tape:'tape', corner:'backstage', lawn:'crew', errand:'backstage'
  };
  function artStrip(key, cls='comic-move-art'){
    const ink=document.createElement('span');ink.className=cls;ink.dataset.ink=key;
    ink.setAttribute('aria-hidden','true');
    const img=document.createElement('img');img.alt='';img.draggable=false;
    img.src=artworkURL(base+key+'.webp');ink.append(img);
    return ink;
  }
  function mountArt(container,key,cls){
    const tile=artStrip(key,cls);
    if(key==='gesture-clap'){
      const hit=document.createElement('img');hit.alt='';hit.draggable=false;
      hit.src=artworkURL(base+'gesture-contact.webp');hit.className='comic-clap-contact';
      tile.append(hit);
    }
    container.replaceChildren(tile);
  }
  function moveInk(key,bout) {
    if(bout?.tag && key==='extra-finish') return 'double-team';
    // Nate throws a hip toss, not the generic scoop slam. Leave it plain
    // until that specific throw has a clean illustration.
    if(key==='npc-receive-slam' && bout?.opponentStyle==='nate') return null;
    return Object.keys(keys).find(id=>keys[id].test(key)) || null;
  }
  function moveArt(key,bout) {
    const ink=moveInk(key,bout);
    return ink ? artStrip(ink) : document.createDocumentFragment();
  }
  function careerArt(button,key){
    const family=weekArt[key]||key;
    button.append(artStrip(family,'comic-career-art'));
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
      mountArt(crowd.querySelector('.comic-crowd-gesture'),'gesture-'+pose,'comic-gesture');
      crowd.querySelector('.comic-crowd-caption').textContent=caption;
      mountArt(mini,'gesture-'+pose,'comic-gesture');
    }
    for(const [i,segment] of [...crowd.querySelector('.comic-crowd-stack').children].entries())segment.classList.toggle('on',i<b.heat);
    lastCue=b.last;
    let damage=ring.querySelector('.comic-damage');
    if(!damage) {
      damage=document.createElement('button');damage.className='comic-damage';damage.type='button';damage.setAttribute('aria-haspopup','dialog');
      damage.innerHTML='<svg viewBox="0 0 90 64" aria-hidden="true"><path class="ink-speed" d="M14 37h14l8-15 9 30 9-17h26"/></svg>'+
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
  return {moveArt,moveInk,careerArt,crowdRead,render};
})();
