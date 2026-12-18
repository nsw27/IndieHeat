/* Comic match display. All values are derived from the current bout;
   these drawings never change heat, available moves or the booked result. */
const ComicHud = (() => {
  const base='assets/comic-buttons/';
  // Named calls own their artwork. Matching words like “kick” used to
  // turn a kick-out into a flying strike, and unmatched cards came up blank.
  const moveFamilies={
    'lock-up':'pair-hot-drag lock heel-lock heel-heat-hold cut-quiet back-to-hold call-receipt framehouse-short slow-ash mentor-short-call mentor-recover mentor-full-call war-let-lead daybreak-pace kick-settle turn-centre payoff-ground',
    reset:'rehearsed-comeback flash steady-comeback trained skill-chain skill-redirect squeeze-slow squeeze-ok rocco-switch payoff-wrist torch-reversal clean-johnny heel-shine-arm',
    regroup:'go-home wrap audible return-stall ask-opening rep-opening quiet-call keep-sequence retry-spot shorten-spot take-spot mentor-follow war-find-the-cue daybreak-reset kick-keep-cue call-owner work-dog check-watcher keep-watcher hold-steward pair-recall-finish rocco-talk',
    'ref-reset':'ask-ref tell-ref let-ref-see return-ref signal-steward swerve-witness pair-ref injury-adjust heel-go-home',
    forearm:'cutoff turn-counter catch-showboat fire-stiff stiff-out quick-counter shane-steal-focus hope-flurry call-comeback give-hope face-aisle trade-his-reel reel-take-back mentor-comeback mentor-rehearsed daybreak-stiff framehouse-return',
    'sell-bump':'sell turn-sell cut-sell rep-cue cut-stick vet-extend eat-stiff feed-spot feed-his-reel rocco-stand mentor-feed-cut hope-feed heel-feed heel-take-come-back heel-call-big heel-call-steady party-big-bump sell-chop kick-sell-turn pair-cutoff-sell',
    lift:'slam extra-finish cover-it declan-give give-ash-finisher declan-yield-finish daybreak-bait heel-heat-slam npc-receive-slam',
    rope:'ropes hope-reach hope-tease mentor-hope declan-break skin-the-rope two-rope return-rope return-leverage ride-boos heel-crawl-rope heel-take-powder heel-fake-break copy-johnny dump-out daybreak-rope',
    breath:'breath wait-crowd cut-breathe cut-rest crowd-breathe shane-feed-focus gabe-wait gabe-reset concede-cut heel-listen sell-through pair-stay pair-cutoff-ground',
    crowd:'play heel known-chant crowd-ride payoff-crowd show-ash-boos war-show-the-room party-high-five party-chant hold-front-row play-intrusion rally-shirts stay-in kick-play-rail torch-let-it-breathe daybreak-listen pair-encore pair-rush pair-wait',
    tag:'pair-start pair-johnny pair-reach pair-hot pair-fresh-finish pair-hope-reach pair-hope-signal pair-stop-shortcut pair-use-shortcut pair-blind reset-dog',
    'double-team':'pair-double pair-screen-save',
    nearfall:'take-two give-two give-cradle heel-close-two war-give-the-nearfall daybreak-kickout',
    pin:'booked pair-finish heel-finish-booked steal last-pin',
    cover:'safe-singles pair-simple heel-finish-simple centre-cover technical-cover swerve-counter swerve-give pair-near-save pair-bait-save war-cradle war-payoff return-cover daybreak-outwork',
    'party-kid':'party-chop party-kid-help',
    'party-hat':'party-hat',
    'camera-call':'frame frame-open framehouse-slip reel-let-go',
    'time-bell':'bell bell-hold',
    'side-kick':'body-rebound',
    strike:'pair-hot-kick rush rebound-clothesline rebound-dropkick payoff-ropes shine heel-cutoff heel-heat-shortcut',
    guard:'cover-up',
    suplex:'suplex',
    powerbomb:'merc-powerbomb',
    crossbody:'expo-crossbody'
  };
  const callInk=new Map(Object.entries(moveFamilies).flatMap(([ink,ids])=>ids.split(' ').map(id=>[id,ink])));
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
  // Short, one-shot accents on the art and labels. Never move a button,
  // cover the reading pane or restart a timed challenge to sell a transition.
  const motionProfiles={
    ink:{frames:[{opacity:.62,transform:'translateX(-12px) rotate(-.8deg)'},{opacity:1,transform:'translateX(2px)',offset:.66},{opacity:1,transform:'none'}],duration:310},
    rise:{frames:[{opacity:.72,transform:'translateY(8px)'},{opacity:1,transform:'none'}],duration:310},
    stamp:{frames:[{opacity:.64,transform:'scale(.94) rotate(-1.7deg)'},{opacity:1,transform:'scale(1.035)',offset:.60},{opacity:1,transform:'none'}],duration:380},
    light:{frames:[{opacity:.78,filter:'saturate(.8)'},{opacity:1,filter:'none'}],duration:400},
    beat:{frames:[{opacity:.67},{opacity:1,offset:.57},{opacity:1}],duration:270}
  };
  const sceneMotionTickets=new WeakMap();
  function sceneMotion(scope,key,cues,{each=false}={}) {
    if(!scope || typeof requestAnimationFrame!=='function')return;
    const prior=sceneMotionTickets.get(scope);
    if(!each && prior?.key===key)return;
    const ticket={key};
    sceneMotionTickets.set(scope,ticket);
    requestAnimationFrame(()=>{
      if(sceneMotionTickets.get(scope)!==ticket || !scope.isConnected ||
        !scope.getClientRects().length || matchMedia('(prefers-reduced-motion: reduce)').matches)return;
      for(const [selector,profile,delay=0] of cues){
        [...scope.querySelectorAll(selector)].filter(el=>el.getClientRects().length && typeof el.animate==='function').slice(0,4)
          .forEach((el,i)=>{
            const id='comic-'+profile;
            el.getAnimations().filter(a=>a.id===id).forEach(a=>a.cancel());
            const {frames,duration}=motionProfiles[profile];
            const effect=el.animate(frames,{duration,delay:delay+i*42,easing:'cubic-bezier(.21,.76,.36,1)',fill:'backwards'});
            effect.id=id;
          });
      }
    });
  }
  const screenMotionCues={
    title:[['.logo','stamp'],['.poster-art','light'],['.cover-mode-caption','rise',55]],
    name:[['#nameTitle','ink'],['#nameIntro','rise',50]],
    chapter:[['#chNum','ink'],['#chTitle','stamp',40],['#chapterMoment img','light']],
    circuitMenu:[['.circuit-marquee span','ink'],['.circuit-attract-copy h2','stamp',45],['.circuit-intro-panels li b','rise',75]],
    end:[['#endHeroArt','light'],['#endKick','ink'],['#endTitle','stamp',65]],
    kayfabe:[['.ktv-mast strong','ink']]
  };
  function screenMotion(id){
    if(screenMotionCues[id])sceneMotion(document.getElementById(id),id,screenMotionCues[id],{each:true});
  }
  function storyMotion(key) {
    const vn=document.getElementById('vn'), family=vn.dataset.issueFamily;
    if(vn.classList.contains('in-bout'))return;
    const major=family==='payoff'||family==='work'||family==='medical'||family==='bookings';
    sceneMotion(vn,key,[
      ['#loc','ink'],['#promotionIntro strong','stamp'],['#speaker:not(.narr)','beat'],
      ['#deskHeading,#resultHeading,#storyBeat strong',major?'stamp':'rise',40],
      ['#momentPanel:not(.slam) img,#storyRoomPrint img','light'],['.wage strong,.show-envelope .pay-amt','stamp',65]
    ]);
  }
  function artStrip(key, cls='comic-move-art', src=base+key+'.webp'){
    const ink=document.createElement('span');ink.className=cls;ink.dataset.ink=key;
    ink.setAttribute('aria-hidden','true');
    const img=document.createElement('img');img.alt='';img.draggable=false;
    img.src=artworkURL(src);ink.append(img);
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
    if(key==='npc-receive-slam' && bout?.opponentStyle==='nate' && storyBushido && !bout.mask) return 'nate-hip-toss';
    if(key==='read-opening') return {veteran:'sell-bump',bully:'rope',showboat:'forearm'}[bout?.caller] || 'regroup';
    if(key==='party-gentle') return 'lock-up';
    if(key==='payoff-push') return bout?.matchThread==='ropes' ? 'forearm' : 'strike';
    if(key==='pair-ref' && bout?.tag?.lane) return 'breath';
    if(key==='pair-wait' && !bout?.firstTag) return 'sell-bump';
    if(key==='declan-reverse' || key==='declan-read-finish') return 'reset';
    if(['bushido-360','kick-booked-pin'].includes(key)) return 'side-kick';
    if(key==='merc-chokeslam') return 'lift';
    if(key==='heel-handshake' || key==='heel-shine-cheat') return 'regroup';
    if(key==='rebound-send') return 'rope';
    if(key==='rebound-catch') return 'lock-up';
    if(key==='gabe-catch' || key==='cut-visible') return 'forearm';
    if(key==='crowd-cue') return 'crowd';
    return callInk.get(key) || null;
  }
  // Full-bleed artwork is separate from the ring sprite library. Generic
  // variants keep the illustrated move family rather than borrow an actor.
  const panelArt='assets/comic-moves/';
  function movePicture(key,bout,storyBushido=false) {
    const bushido=storyBushido && !bout?.mask && bout?.bushidoGear!==false;
    const ink=moveInk(key,bout,bushido);
    let panel;
    if(key==='pair-hot') panel=bushido ? bout?.tag?.legal==='you' ? 'bushido-to-robby' :
      bout?.tag?.legal==='johnny' ? 'robby-to-bushido' : 'hot-tag' : 'hot-tag';
    else if(bushido && ['bushido-360','kick-booked-pin'].includes(key)) panel='bushido-heel-kick';
    else if(key==='chest-chop') panel='bushido-chest-chop';
    else if(['ground-leg-drop','ground-elbow-drop'].includes(key)) panel='bushido-'+key.slice(7);
    else if(key==='party-high-five') panel='front-row-high-five';
    else if(key==='merc-chokeslam') panel='merc-chokeslam';
    else if(bushido && key==='rebound-catch') panel='bushido-rebound-catch';
    else if(bout?.mask && ['heel-heat-shortcut','heel-cutoff'].includes(key)) panel='merc-big-boot';
    else if(bushido && (['rush','rebound-dropkick','payoff-ropes','pair-hot-kick'].includes(key) || key==='payoff-push' && bout?.matchThread!=='ropes')) panel='bushido-dropkick';
    else if(['lock-up','nearfall','cover'].includes(ink)) panel=ink;
    return panel ? {ink,src:panelArt+panel+'.webp',scene:true} :
      {ink:ink || 'regroup',src:base+(ink || 'regroup')+'.webp',standIn:!ink};
  }
  function moveArt(key,bout,storyBushido=false) {
    const art=movePicture(key,bout,storyBushido);
    const tile=artStrip(art.ink,'comic-move-art',art.src);
    if(art.src===panelArt+'bushido-heel-kick.webp') tile.dataset.heelFinisher='';
    if(key==='party-high-five')tile.dataset.focal='high-five';
    tile.dataset.callArt=art.scene?'scene':'plate';
    tile.style.setProperty('--call-plate','url("'+artworkURL(art.src)+'")');
    return tile;
  }
  // Character-neutral comic thumbnails. Each cel shows the action, not a
  // roster member's face. The left/blue figure is the player throughout.
  const choicePoses={
    advance:[[[50,23],'M44 38 66 47 77 44 M39 43 36 55 52 55 M40 65 57 75 63 96 M40 65 30 80 19 94',[44,36,39,60]],[[97,25],'M94 41 81 50 74 47 M100 45 89 62 M100 65 86 77 84 95 M100 65 108 78 117 94',[99,39,100,63]],'M11 41h17M5 50h17M15 59h10'],
    counter:[[[46,26],'M45 41 61 49 80 37 M42 47 58 60 81 53 M44 65 60 80 69 96 M44 65 25 77 17 95',[45,40,43,64]],[[92,28],'M97 43 86 48 78 62 M92 45 105 56 112 46 M101 65 98 77 91 94 M101 65 112 78 124 89',[96,42,101,65]],'M79 19l-1 11m-10-4 5 7m11-3 5-9'],
    hold:[[[58,29],'M56 40 70 55 61 67 M51 43 41 57 69 60 M49 66 38 82 25 96 M49 66 65 80 67 95',[54,41,49,63]],[[94,37],'M87 48 75 56 53 56 M89 50 104 55 103 67 M96 65 105 80 121 92 M96 65 84 79 83 95',[89,51,96,64]],'M35 42q-8 9 0 18m-5-26q-14 13-6 27'],
    strike:[[[47,28],'M48 42 65 49 89 38 M40 43 34 60 47 57 M42 66 57 78 68 94 M42 66 26 76 16 93',[44,42,41,65]],[[102,23],'M98 42 108 49 121 39 M95 45 83 53 76 51 M100 64 91 79 85 96 M100 64 109 75 116 95',[98,41,99,65]],'M87 23l3 7m-11 4 6 2m5 8-3 8'],
    trade:[[[42,27],'M43 41 63 42 83 34 M37 45 33 57 48 55 M40 66 54 81 56 95 M40 66 25 82 18 95',[41,40,40,65]],[[101,33],'M97 45 73 54 60 51 M104 49 112 62 101 60 M101 67 86 81 84 95 M101 67 113 81 123 95',[100,48,101,66]],'M75 15q20 3 17 13M49 71q4-9 16-9m23-36 6 3 3-6m-45 43-4 6 8 1'],
    recover:[[[57,31],'M54 44 64 50 66 37 M51 47 46 58 52 45 M53 65 69 76 65 96 M53 65 43 83 38 96',[54,45,52,66]],null,'M79 35h12m-8 8h15m-12 8h11'],
    pin:[[[58,43],'M68 51 74 68 87 71 M63 48 59 65 49 68 M85 55 99 60 111 74 M85 55 81 73 67 83',[66,52,85,56]],[[26,78],'M42 80 54 86 67 83 M42 76 50 68 58 70 M72 76 94 72 109 80 M72 76 91 85 121 85',[42,79,70,77]],'M19 57l7 10m-16-4 9 10m101-4 8-5'],
    kickout:[[[31,69],'M45 69 55 57 64 46 M47 74 59 84 70 83 M73 76 85 61 91 47 M73 76 92 75 110 85',[47,71,72,77]],[[95,35],'M99 45 87 54 68 50 M103 47 112 57 124 58 M104 63 95 75 89 83 M104 63 115 72 127 75',[101,47,104,63]],'M13 64 7 56m26-6 2-10m42-9 6-9m34 10 11-7'],
    rope:[[[52,73],'M63 77 81 70 109 49 M60 82 84 87 94 83 M85 82 99 85 116 85 M85 82 92 72 102 70',[63,79,85,80]],null,'M106 26h23M106 49h23M106 61h23M128 19v48'],
    down:[[[31,78],'M46 78 63 84 78 83 M45 76 53 70 63 72 M72 77 94 77 115 82 M72 77 95 86 124 85',[48,78,72,78]],null,'M56 54h23m-17-8h13'],
    drag:[[[43,37],'M46 51 58 58 73 77 M45 52 48 65 71 77 M42 66 30 79 16 95 M42 66 47 85 64 96',[43,50,42,66]],[[119,78],'M107 79 94 87 80 83 M106 75 93 70 83 75 M82 78 73 74 65 74 M82 78 72 83 58 82',[107,78,84,78]],'M37 25H16l8-6m-8 6 8 6'],
    lift:[[[64,37],'M64 51 75 31 82 29 M60 53 48 37 51 26 M62 70 48 84 38 98 M62 70 76 86 91 97',[63,52,62,70]],[[38,20],'M51 22 43 40 40 52 M52 21 49 11 34 14 M80 24 98 28 113 22 M80 24 97 37 113 39',[54,21,80,24]],'M17 41v31m6-21v32m97-35v27'],
    kick:[[[40,31],'M43 44 33 38 24 44 M47 46 55 58 67 58 M58 63 78 46 92 38 M58 63 49 76 48 97',[44,43,57,63]],[[104,32],'M105 44 113 50 126 47 M100 46 92 55 81 54 M107 63 96 81 92 96 M107 63 117 78 124 96',[104,45,107,64]],'M54 31q19-12 35-7m1 4 2-9m1 20 5 5'],
    dive:[[[49,29],'M60 37 76 46 89 47 M59 34 81 35 93 37 M41 36 29 39 18 32 M41 36 34 50 24 50',[59,36,43,37]],[[35,80],'M49 78 59 70 71 70 M49 81 61 88 77 86 M74 80 94 81 119 85 M74 80 94 73 112 79',[50,80,74,80]],'M6 19l18 9m-18 7 12 6m72 13 7 11m12-12-3 12'],
    rally:[[[37,26],'M39 38 47 48 60 32 M34 40 28 50 24 43 M36 63 26 80 20 96 M36 63 53 79 58 96',[37,40,37,62]],[[96,28],'M98 41 109 52 116 48 M93 42 83 51 79 43 M98 64 89 80 85 95 M98 64 109 78 115 96',[96,43,98,64]],'M63 18l8-7 8 7-8 8zm-18 3 8 4m30-1 8-6']
  };
  function choiceSilhouette(pose){
    const [blue,red,lines]=choicePoses[pose] || choicePoses.rally;
    const draw=(data,color)=>{
      if(!data)return '';
      const [[x,y],limbs,[x1,y1,x2,y2]]=data;
      return '<g stroke="#191b2a" stroke-linecap="round" stroke-linejoin="round">'+
        '<path d="'+limbs+'" fill="none" stroke-width="13"/>'+
        '<path d="'+limbs+'" fill="none" stroke="'+color+'" stroke-width="8"/>'+
        '<path d="M'+x1+' '+y1+' '+x2+' '+y2+'" stroke-width="25"/>'+
        '<path d="M'+x1+' '+y1+' '+x2+' '+y2+'" stroke="'+color+'" stroke-width="20"/>'+
        '<path d="M'+(x1-5)+' '+(y1+3)+' '+(x2-5)+' '+(y2-4)+'" stroke="#fff6d2" stroke-opacity=".65" stroke-width="2.5"/>'+
        '<circle cx="'+x+'" cy="'+y+'" r="9.5" fill="'+color+'" stroke-width="3"/></g>';
    };
    const art=document.createElement('span');
    art.className='choice-silhouette';art.dataset.pose=pose;
    art.setAttribute('aria-hidden','true');
    art.innerHTML='<svg viewBox="0 0 136 110" focusable="false"><path d="M12 101H124" stroke="#788da3" stroke-width="2"/>'+
      draw(red,'#ff9c80')+draw(blue,'#65d4f5')+
      '<path d="'+lines+'" fill="none" stroke="#ffe87b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    return art;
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
  // Heat is engagement, not approval. The beat tells us what that
  // engagement looks like; the rating tells us how much of the room joins in.
  function crowdMood(rating,{heel=false,under=false,counted=false,party=false,cooling=false}={}) {
    const heat=Math.min(6,Math.max(0,Number(rating)||0));
    const level=heat<=1?'quiet':heat<=3?'building':heat<=4?'loud':'roar';
    const panel='assets/crowd-inserts/', hands=pose=>base+'gesture-'+pose+'.webp';
    if(under && !heel) return {level,pose:'watch',art:panel+(heat>=2?'worried.webp':'declan-one-clap.webp'),detail:hands('watch'),
      text:counted?(heat>=4?'They go quiet.':heat>=2?'A crestfallen front row.':'A quiet finish.'):
      heat>=5?'KICK OUT!':heat>=3?'COME ON…':heat>=2?'They hold their breath.':'Eyes on the count.',cue:null};
    if(cooling && !heel && heat>=2) return {level,pose:'down',art:panel+'declan-one-clap.webp',detail:hands('down'),
      text:'The noise fades.',cue:null};
    if(heat<=1) return {level,pose:'watch',art:panel+'declan-one-clap.webp',detail:hands('watch'),
      text:'Eyes on the ring.',cue:null};
    if(heel) return {level,pose:'down',art:panel+'boos.webp',detail:hands('down'),
      text:heat>=4?'BOOO!':'A few jeers.',cue:heat>=4?'boo':null};
    return {level,pose:heat>=4?'up':'clap',art:panel+(party?'birthday.webp':'front-row.webp'),detail:hands(heat>=4?'up':'clap'),
      text:heat>=5?'ON THEIR FEET!':heat>=4?'LET’S GO!':heat===3?'The rail comes alive.':'A few hands go up.',
      cue:heat>=5?'ringRoar':heat>=4?'ringRise':heat===3?'clap':null};
  }
  // Each cut chooses once, not on every repaint. The old cheering and
  // booing panels share faces, so they cannot follow one another immediately.
  const crowdShots=Object.freeze({
    cheer:[['front-row','rail-pair'],['cheer-crew','cheer-crew']],
    boo:[['boos','rail-pair'],['boo-crew','boo-crew']],
    party:[['birthday','birthday'],['kid-chant','birthday-kid']]
  });
  const crowdPicks=new WeakMap(), crowdCursor={cheer:0,boo:0,party:0};
  let lastCrowdCast='';
  function crowdArt(mood,token,venue='hall') {
    const group=!mood.art || mood.pose==='watch' ? '' : mood.pose==='down'
      ? (mood.art.endsWith('/boos.webp')?'boo':'')
      : venue==='yard'||mood.art.endsWith('/birthday.webp')?'party':'cheer';
    if(!group || !token || (typeof token!=='object' && typeof token!=='function'))return mood.art;
    let picks=crowdPicks.get(token);
    if(!picks){picks=new Map();crowdPicks.set(token,picks);}
    const key=group+':'+venue;
    if(picks.has(key))return picks.get(key);
    const shots=crowdShots[group], offset=venue==='tv' && group!=='party'?1:0;
    let index=(crowdCursor[group]+offset)%shots.length;
    if(shots[index][1]===lastCrowdCast)index=(index+1)%shots.length;
    crowdCursor[group]=(index+1+shots.length-offset)%shots.length;
    const [asset,cast]=shots[index];
    const src='assets/crowd-inserts/'+asset+'.webp';
    lastCrowdCast=cast;picks.set(key,src);
    return src;
  }
  // The reaction strip sits to camera-right. Mirror only the painted
  // right-facing cuts, never the captions or the wide venue plates.
  const rightLookingCrowd=new Set([
    'crowd-inserts/boo-crew.webp','crowd-inserts/cheer-crew.webp','crowd-inserts/chop-wince.webp',
    'crowd-inserts/declan-one-clap.webp','crowd-inserts/fan-thumbs-up.webp','crowd-inserts/kid-chant.webp',
    'story-moments/saltline-front-row.webp'
  ]);
  function aimCrowdAtRing(node,path) {
    const art=path?.replace(/^assets\//,'');
    node.toggleAttribute('data-crowd-mirror',rightLookingCrowd.has(art));
    node.toggleAttribute('data-crowd-boo-close',art==='crowd-inserts/boo-crew.webp');
  }
  function matchCrowd(b,{under=false,counted=false}={}) {
    const heel=!!(b.mask || b.heelLed || b.heelCharacter || b.circuitPersona==='heel');
    const hit=b.last, cooling=b.heat<(hit?.heatBefore??b.heat);
    if(hit?.result?.method==='medical')return {...crowdMood(0),text:'The room goes quiet.'};
    if(hit?.result?.method==='countout')return crowdMood(b.heat,{heel,cooling:true});
    if(heel && b.heelCued && !under) return crowdMood(b.heelSupport,{party:b.carny==='party'});
    return crowdMood(b.heat,{heel,under,counted,party:b.carny==='party',cooling:!under && cooling});
  }
  function crowdRead(b) {
    const mood=matchCrowd(b);
    return [mood.pose,mood.text];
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
    const pinMood=pendingCount ? matchCrowd(b,{under:b.last?.result?.won===false}) : null;
    const [pose,caption]=pinMood ? [pinMood.pose,pinMood.text] : crowdRead(b);
    const reactionChanged=crowd.dataset.reaction!==pose || crowd.querySelector('.comic-crowd-caption').textContent!==caption;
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
      const bodyBlocks=document.createElement('span');
      bodyBlocks.className='stat-blocks match-body-blocks';bodyBlocks.setAttribute('aria-hidden','true');
      for(let i=0;i<10;i++)bodyBlocks.append(document.createElement('i'));
      damage.append(bodyBlocks);damage.dataset.meterTone='body';
      meters.append(damage);
    }
    damage.onclick=openInjuries;
    const info=matchConditionReadout(it,state,pendingCount);
    const injuryRead=renderBodyMapMini(damage,info.injuries,info.latest,damage.querySelector(':scope > span:not(.stat-blocks)'));
    damage.querySelector('[data-body]').textContent=info.body+'/100';
    const bodyRail=damage.querySelector('.match-body-blocks');
    const priorBody=bodyTotals.get(it);
    paintMeterPips(bodyRail,10,info.body/10,animate && priorBody!=null ? priorBody/10 : info.body/10);
    bodyTotals.set(it,info.body);
    damage.querySelector('[data-condition]').textContent=info.ready!=null && info.ready!==info.body ? 'Match-ready '+info.ready+'/100' : '';
    damage.querySelector('[data-wear]').textContent=info.wear?'At bell: −'+info.wear+' Body':'No Body wear yet';
    const regions=Object.entries(info.injuries).sort((a,z)=>z[1]-a[1]);
    const strains=regions.map(([site,n])=>INJURIES[site].name+' '+n+'/12');
    const [site,from,to]=info.latest[0]||[];
    const delta=site ? INJURIES[site].name+' '+from+' → '+to+(info.latest.length>1?' · +'+(info.latest.length-1)+' more':'')
      : info.addedWear && !pendingCount ? 'Last exchange −'+info.addedWear+' Body' : '';
    const cue=damage.querySelector('[data-body-delta]');
    cue.textContent=delta;
    damage.toggleAttribute('data-region-delta',!!site);
    damage.querySelector('[data-region]').textContent=delta?'':strains.length
      ? strains.slice(0,2).join(' · ')+(strains.length>2?' · +'+(strains.length-2)+' more':'') : 'No marked strain';
    damage.title=strains.length?'Current strain: '+strains.join(' · '):'No marked strain';
    damage.setAttribute('aria-label',[
      'Injury map','Overall Body '+info.body+' out of 100',
      info.ready==null?'':'Match-ready Body '+info.ready+' out of 100',
      info.wear?'Body wear at bell '+info.wear:'No Body wear yet',injuryRead,delta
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
  // All ringside meters share the same ink. Only the changed segments
  // react, and the displayed total always represents the resolved state.
  const meterPulses=new WeakMap();
  const bodyTotals=new WeakMap();
  function paintMeterPips(rail,count,value,before=value) {
    const portion=n=>Math.max(0,Math.min(1,n));
    const previous=meterPulses.get(rail);
    if(previous && previous.count===count && previous.value===value && previous.before===before)return;
    meterPulses.set(rail,{count,value,before});
    if(rail.children.length!==count)
      rail.replaceChildren(...Array.from({length:count},()=>document.createElement('i')));
    rail.dataset.inkPips='';
    const pulse=before!==value && !matchMedia('(prefers-reduced-motion: reduce)').matches;
    const nodes=[...rail.children];
    for(const pip of nodes)delete pip.dataset.pipShift;
    if(pulse && previous)void rail.offsetWidth;
    for(const [i,pip] of nodes.entries()){
      const old=portion(before-i),next=portion(value-i);
      pip.style.setProperty('--pip-portion',(next*100)+'%');
      pip.classList.toggle('filled',next>0);
      if(pulse && next!==old){
        pip.dataset.pipShift=next>old?'gain':'spent';
        pip.style.setProperty('--pip-from',(Math.min(old,next)*100)+'%');
        pip.style.setProperty('--pip-to',(Math.max(old,next)*100)+'%');
        const origin=next>old?Math.floor(before):Math.ceil(before)-1;
        pip.style.setProperty('--pip-wait',Math.min(6,Math.abs(i-origin))*24+'ms');
      }
    }
  }
  // One bounded burst, no random game state, no input interception and no
  // frozen particles when reduced motion is active.
  function celebrate(target, kind) {
    if ((kind!=='entrance' && kind!=='victory') ||
        !target?.classList || typeof matchMedia!=='function' ||
        matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const layer=document.createElement('div');
    layer.className='comic-confetti';
    layer.dataset.cue=kind;
    layer.setAttribute('aria-hidden','true');
    const colors=['#ffc743','#fff1a0','#41c6ff','#ff6f84','#ed83d9'];
    for(let n=0;n<24;n++){
      const piece=document.createElement('i');
      const t=(n*37)%101;
      piece.style.setProperty('--x',(7+(n*31)%86)+'%');
      piece.style.setProperty('--drift',((n*27)%103-51)+'px');
      piece.style.setProperty('--twist',(170+(n*49)%460)*(n%2?-1:1)+'deg');
      piece.style.setProperty('--wait',(n===23?550:t*4)+'ms');
      piece.style.setProperty('--fall',(n===23?1450:1020+t*4)+'ms');
      piece.style.setProperty('--chip',colors[n%colors.length]);
      if(n===23)piece.addEventListener('animationend',()=>layer.remove(),{once:true});
      layer.append(piece);
    }
    target.append(layer);
  }
  return {celebrate,sceneMotion,screenMotion,storyMotion,moveArt,choiceSilhouette,moveInk,movePicture,careerArt,crowdArt,aimCrowdAtRing,crowdMood,matchCrowd,crowdRead,render,badge,mountStatusArt,screenIssue,paintMeterPips};
})();

