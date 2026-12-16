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
    'time-bell':/^bell(?:-hold)?$/,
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
  // Hand-inked silhouettes use the same heavy outline and keyline as the meters.
  const badgePaths={
    skill:'<path d="M2 9 16 3l14 6-14 6z"/><path d="M7 13v9q9 8 18 0v-9M29 10v12"/><circle cx="29" cy="25" r="2"/>',
    money:'<path d="M3 19v6c0 5 17 5 17 0v-6m0 1c0 4-17 4-17 0"/><ellipse cx="11.5" cy="18" rx="8.5" ry="4"/><path d="M13 9v5m0-5c0 4 16 4 16 0m0-2v12c0 2-4 4-8 4"/><ellipse cx="21" cy="7" rx="8" ry="4"/>',
    body:'<path d="M8 14h16v4H8zM2 12h3v8H2zm3-5h5v18H5zm17 0h5v18h-5zm5 5h3v8h-3z"/>',
    rep:'<path d="m16 1 4.5 9.2L31 12l-7.4 7 1.5 11L16 25l-9.1 5 1.5-11L1 12l10.5-1.8z"/><path d="m16 5-3 8-8 1" fill="none" stroke="#fff6cd" stroke-width="1.8"/>',
    crowd:'<path d="M10 29v-6a6 6 0 0 1 12 0v6zM2 27v-5a5 5 0 0 1 7-5l-1 10zm28 0v-5a5 5 0 0 0-7-5l1 10z"/><circle cx="16" cy="10" r="5"/><circle cx="6" cy="12" r="3.5"/><circle cx="26" cy="12" r="3.5"/>',
    pull:'<path d="m9 7 6-5 7 3 8 9-4 7-5-2-6 10-5-2 2-6-8-4-2-5z"/><path d="m11 9 3 4 6-1" fill="none" stroke="#fff6cd" stroke-width="1.7"/>',
    fuel:'<path d="M3 28h18v3H3zm2-25h14v26H5z"/><path d="M8 7h8v8H8z" fill="#141623"/><path d="M21 17h3v9q0 5 5 2V12l-4-6-3 2 4 7" fill="none"/>',
    goal:'<path d="M9 4h14v10a7 7 0 0 1-14 0zm5 15h4v7h-4zm-5 7h14v4H9zM9 8H3v5q0 5 7 5m13-10h6v5q0 5-7 5"/><path d="m16 7 1 3 3 .5-2 2 .4 3-2.4-1.4-2.4 1.4.4-3-2-2 3-.5z" fill="#151721"/>',
    injury:'<circle cx="16" cy="16" r="14"/><path d="M13 7h6v6h6v6h-6v6h-6v-6H7v-6h6z" fill="#fff2db"/>',
    week:'<rect x="4" y="6" width="24" height="24" rx="3"/><path d="M4 12h24M10 2v8M22 2v8M9 18h3m3 0h3m3 0h3M9 23h3m3 0h3m3 0h3" fill="none"/>',
    stamina:'<path d="M19 1 5 18h10l-2 13 14-18H17z"/>',
    trust:'<path d="m1 13 7-7 6 4-4 5 3 3 7-6 9 8-3 4-3-1-2 3-3-1-2 3-4-1zm18-7 5-2 7 8-2 6-8-7-5 4-3-2z"/>'
  };
  function badge(key) {
    const icon=document.createElement('i');icon.className='ink-badge';icon.dataset.icon=key;
    icon.setAttribute('aria-hidden','true');
    icon.innerHTML='<svg viewBox="0 0 32 32" focusable="false">'+(badgePaths[key]||'')+'</svg>';
    return icon;
  }
  function mountStatusArt() {
    for(const [row,art] of Object.entries({sk:'skill',mon:'money',bod:'body',rp:'rep',ca:'crowd',ow:'pull'}))
      document.getElementById('row-'+row).prepend(badge(art));
    for(const [key,icon] of Object.entries({boutHeat:'crowd',boutWind:'stamina',boutTrust:'trust'})){
      const heading=document.getElementById(key)?.closest('.bout-meter')?.firstElementChild;
      if(!heading)continue;
      const name=heading.firstElementChild, mark=document.createElement('span');
      mark.className='ink-meter-label';
      name.before(mark);mark.append(badge(icon),name);
    }
    const ink='url("'+artworkURL('assets/comic-planner/ink.webp')+'")';
    document.body.style.setProperty('--issue-ink',ink);
    document.getElementById('play').style.setProperty('--ink-plate',ink);
  }
  const issueArt={
    work:'work',gym:'drill',weights:'weights',mobility:'mobility',light:'timing',
    timing:'timing',rest:'rest',promo:'promo'
  };
  const issueFamilies={
    story:['line','choice','res','backstage','tag-plan','clip-rematch','entrance-rib','corner-night',
      'redgum-poster-reply','redgum-bell','favour-choice','duty','circuit-standby','circuit-crew'],
    bookings:['board','gap','call','door','return-date'],
    work:['ot','wage','collect'],
    training:['tnt-intro','course','gym-call','comeback-practice','tape-study'],
    media:['promo-cut','self-promo','ringside-promo','reel-cut'],
    medical:['injury-review','recovery-story'],
    arena:['bout'],
    payoff:['pay','env','bills','match'],
    counter:['merch-table','canteen-shift']
  };
  function screenIssue(kind) {
    const name=Object.keys(issueFamilies).find(family=>issueFamilies[family].includes(kind))||'story';
    document.getElementById('vn').dataset.issueFamily=name;
    document.getElementById('vn').dataset.issueScreen=kind||'story';
  }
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
  function moveInk(key,bout,storyBushido=false) {
    if(bout?.tag && key==='extra-finish') return 'double-team';
    if(key==='framehouse-slip') return 'camera-call';
    if(key==='framehouse-return') return 'forearm';
    if(key==='framehouse-short') return 'lock-up';
    // The illustrated receiver is Bushido, not Merc or a Circuit slot.
    if(key==='npc-receive-slam' && bout?.opponentStyle==='nate') return storyBushido && !bout.mask ? 'nate-hip-toss' : null;
    return Object.keys(keys).find(id=>keys[id].test(key)) || null;
  }
  function moveArt(key,bout,storyBushido=false) {
    if(key==='merc-chokeslam'){
      const tile=artStrip('lift');
      tile.firstElementChild.src=artworkURL('assets/action-poses/merc-chokeslam-lift.webp');
      tile.firstElementChild.style.objectFit='contain';
      return tile;
    }
    if(key==='bushido-360'){
      const tile=artStrip('side-kick');
      tile.dataset.heelFinisher='';
      tile.firstElementChild.src=artworkURL('assets/action-poses/bushido-heel360.webp');
      return tile;
    }
    const ink=moveInk(key,bout,storyBushido);
    return ink ? artStrip(ink) : document.createDocumentFragment();
  }
  function careerArt(button,key,issue=false){
    if(issue && issueArt[key]){
      const tile=artStrip(issueArt[key],'comic-career-art');
      tile.dataset.issueArt='true';
      tile.firstElementChild.src=artworkURL('assets/comic-planner/'+issueArt[key]+'.webp');
      button.append(tile);return;
    }
    const family=weekArt[key]||key;
    button.append(artStrip(family,'comic-career-art'));
  }
  function crowdRead(b) {
    const hit=b.last, delta=hit ? (b.heat-(hit.heatBefore??b.heat)) : 0;
    if (hit?.result?.method==='medical') return ['watch','The room goes quiet'];
    if (hit?.result?.method==='countout') return ['down','Crowd let down'];
    if (b.mask && b.heat>=2 && !(b.heelCued && b.heelSupport>=2)) return ['down','They’re booing the heel'];
    if (hit?.move==='bushido-360' && !hit.result?.heelKick && delta<0) return ['down','The room cools at the short cover'];
    if (hit?.result?.won && !hit.result.fumbled) return ['up','They’re behind you'];
    if (delta<0) return ['down','Crowd let down'];
    if (delta>0 && b.heat>=4 || b.heat>=5) return ['up','They’re behind you'];
    if (delta>0 || b.heat>=2) return ['clap','Claps are building'];
    return ['watch','The crowd is watching'];
  }
  let vsShown=null, lastCue=null;
  function render(it, state, openInjuries, pendingCount=false, animate=false) {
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
    const meters=ring.closest('.ring-board').querySelector('.bout-meters');
    let damage=meters.querySelector('.comic-damage');
    if(!damage) {
      damage=document.createElement('button');damage.className='comic-damage';damage.type='button';damage.setAttribute('aria-haspopup','dialog');
      damage.innerHTML='<svg viewBox="0 0 90 64" aria-hidden="true"><path class="ink-speed" d="M14 37h14l8-15 9 30 9-17h26"/></svg>'+
        '<span><b>Body <span data-body></span></b><small data-condition></small><small data-wear></small><small data-region></small><small data-body-delta></small><strong>Injury map ↗</strong></span>';
      meters.append(damage);
    }
    damage.onclick=openInjuries;
    const info=matchConditionReadout(it,state,pendingCount);
    damage.querySelector('[data-body]').textContent=info.body+'/100';
    damage.querySelector('[data-condition]').textContent=info.ready!=null && info.ready!==info.body ? 'Match-ready '+info.ready+'/100' : '';
    damage.querySelector('[data-wear]').textContent=info.wear?'At bell: −'+info.wear+' Body':'No Body wear yet';
    const regions=Object.entries(info.injuries).sort((a,z)=>z[1]-a[1]);
    const strains=regions.map(([site,n])=>INJURIES[site].name+' '+n+'/12');
    const [site,from,to]=info.latest[0]||[];
    const delta=site ? INJURIES[site].name+' '+from+' → '+to+(info.latest.length>1?' · +'+(info.latest.length-1)+' more':'')
      : info.addedWear && !pendingCount ? 'Last exchange −'+info.addedWear+' Body' : '';
    const cue=damage.querySelector('[data-body-delta]');
    cue.textContent=delta;
    damage.querySelector('[data-region]').textContent=delta?'':strains.length
      ? strains.slice(0,2).join(' · ')+(strains.length>2?' · +'+(strains.length-2)+' more':'') : 'No marked strain';
    damage.title=strains.length?'Current strain: '+strains.join(' · '):'No marked strain';
    damage.setAttribute('aria-label',[
      'Injury map','Overall Body '+info.body+' out of 100',
      info.ready==null?'':'Match-ready Body '+info.ready+' out of 100',
      info.wear?'Body wear at bell '+info.wear:'No Body wear yet',delta
    ].filter(Boolean).join(' · '));
    damage.dataset.wear=info.wear>0?'yes':'no';
    cue.removeAttribute('data-impact');
    if(delta && animate && !pendingCount) {
      void cue.offsetWidth;
      cue.setAttribute('data-impact','');
    }
    if(b.drill || b.heelLed || b.tag || b.format==='rumble' || b.interruptions || b.storySpot) {
      ring.removeAttribute('data-comic-shot');
    } else ring.toggleAttribute('data-comic-shot',true);
    const badge=document.querySelector('#vn .pr-slot');
    if(vsShown!==it && badge) {
      badge.classList.remove('comic-vs-pop');void badge.offsetWidth;badge.classList.add('comic-vs-pop');vsShown=it;
    }
  }
  return {moveArt,moveInk,careerArt,crowdRead,render,badge,mountStatusArt,screenIssue};
})();
