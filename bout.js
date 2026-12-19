/* The match is worked. Heat, wind and trust determine how cleanly you reach the
   booked finish. An unagreed pin has its own risk. */
const BOUT_CALLERS = {
  veteran: {
    cue: 'He whispers “feed me”. He wants you to step in so he can meet you with the forearm you talked through before the bell. Take the fall and give the crowd a second to react.',
    best: 'sell',
    payoff: 'You step in on his cue and go down on the forearm. You stay down just long enough for the boos, and he checks you’re all right before he picks you up.'
  },
  bully: {
    cue: 'He backs you into the buckles and cocks his arm for another chop. The bottom rope is under your boot, right where the ref can see it.',
    best: 'ropes',
    payoff: 'The ref sees your boot and counts loud. Your opponent argues at four, and the room starts counting with him.'
  },
  showboat: {
    cue: 'He turns his back to tell the front row how good he is. You can see his head turning back before his feet do.',
    best: 'cutoff',
    payoff: 'You cut him off mid-sentence. The front row laughs at him. He takes the bump and tells you to keep going.'
  }
};

const BOUT_PHASES = ['The shine', 'The heat', 'The comeback', 'The finish', 'The near fall', 'The hope spot', 'The cutoff'];
const TAG_PHASES = ['First man in', 'Cut off', 'The hot tag', 'The finish', null, 'The hope spot', 'The cutoff'];
const INTERRUPTION_CALLS = {
  'call-owner': { trust:1, wind:1, text:'You call to the owners. One finally comes over with the leash. Your partner gets up when you nod. At least neither of you had to guess when the match had stopped.' },
  'reset-dog': { trust:2, text:'You help your partner to the corner. One of the trainees holds the ropes while the owner calls the dog down. Your partner asks you where you want to start again.' },
  'work-dog': { trust:-1, wear:1, wind:-1, text:'You try to pick the match back up and have to pull out of the exchange when the dog comes back. Your partner tells you to wait for the owner. The owners are still laughing.' },
  'check-watcher': { trust:1, wind:1, heat:-1, text:'You stop and check that he’s all right. He gets back to his chair. The trainer still tells you to watch the ropes, even after the bloke says he moved while you were running.' },
  'ask-ref': { trust:2, text:'You send the trainee counting the falls over to check on him. He waves that he’s fine. You and your partner agree to stay off the ropes. The trainer says you should’ve seen him.' },
  'keep-watcher': { trust:-1, wear:1, text:'You try to carry on while the trainer gets him a chair. Your partner misses your call because he’s still checking whether the bloke got up. The trainer blames you anyway.' },
  'hold-steward': { trust:2, wind:1, heat:-1, text:'You and your opponent back off together. The steward gets the visitor down and moves the barrier back into place. A few people drift away. Your opponent gives you a nod before the referee restarts.' },
  'signal-steward': { trust:1, text:'The ref gets between the ring and the apron while you both move away. The steward takes over. You’ve still got time to give Marlowe the shot he wanted.' },
  'play-intrusion': { heat:1, trust:-1, wind:-1, text:'You play to the row that’s laughing. The steward gets the bloke down, but your opponent asks why you gave him a bigger audience. It takes a beat to get your match back.' }
};
const GABE_COMEBACK = {
  cue:'Gabe opens his hand: “Now.” Take the clothesline he’s giving you, or tell him you need a shorter finish.',
  moves:{
    'gabe-catch':{label:'Take the opening',heat:2,wind:-1,trust:1,motion:'strike',position:'centre',
      text:'You catch his cue and send him down with a clothesline. He gets up to a room that wants to see you do it again.'},
    'gabe-wait':{label:'Wait for the crowd',heat:1,wind:1,trust:-1,position:'ropes',
      text:'You wait for the clap to spread. Gabe closes his hand and steers you to the ropes. You get a breath, but that clothesline isn’t on anymore.'},
    'gabe-reset':{label:'Keep it simple',heat:-1,trust:1,wind:1,position:'centre',
      text:'You tell him to keep it short. He takes the hold and nods for the finish. The crowd settles, but you both know what comes next.'}
  }
};
function gabeComeback(b) {return b.hallAudition && b.phase===2 && !b.inRingInjury && !b.drill && !b.tag &&
  !b.careerAccess?.restricted && b.controlLostAt==null && !b.liberty;}
const STORY_EXCHANGES = {
  framehouseScramble:{phase:1,cue:'Lucky asks what you want next. You’ve agreed who wins, not how to get there.',
    moves:{
      'scramble-call':{label:'Call one simple exchange',trust:2,wind:1,position:'centre',
        text:'Lucky takes the hold and asks what you want him to give you back. It’s the first time either of you has had a second to stop and listen.'},
      'scramble-crowd':{label:'Give the front row a comeback',heat:2,wind:-1,motion:'strike',position:'centre',
        text:'You hear one person clap and give them something to clap for. Lucky sees the front row come up and goes with you.'}
    }},
  torch:{phase:2,cue:'Crimson gives you the same wrist he used at the first lesson. This time he doesn’t tell you what comes next.',
    moves:{
      'torch-reversal':{label:'Turn the wrist and use the reversal he taught you',heat:2,wind:1,trust:1,
        text:'He doesn’t have to tell you to look up. You show the hold to the whole room, turn it back on him, and wait until they see what you’ve done. He has to grin before he reaches for the rope.'},
      'torch-let-it-breathe':{label:'Give the room one beat to come to you',heat:1,wind:2,
        text:'You don’t rush to fill the silence. A trainee at the rail starts clapping. Crimson gives you the wrist again when the rest of the room joins in.'}
    }},
  recoveryHeel: {
    0:{cue:'You agreed to keep it on the mat and on your feet. Let the babyface win the first exchange without asking them to throw you.',
      moves:{
        'return-stall':{label:'Keep pulling out of the lock-up and argue with the front row',heat:2,wind:1,trust:1,
          text:'You back away twice and accuse them of pulling your hair. There isn’t enough hair for anybody to believe you. The front row hates it. When you finally offer the wrist, your opponent takes it clean.'},
        'return-rope':{label:'Claim the ropes the second they take your wrist',heat:1,trust:2,
          text:'You get one heel on the rope and shout for the ref like you’re stuck in a trap. Your opponent lets go. The kids at the rail are already telling him not to fall for it again.'}
      }},
    1:{cue:'Make the crowd boo the shortcut. You don’t need to ask your opponent for a bigger fall to get them there. Leave the fan favourite a way back into it without having to lift you.',
      moves:{
        'return-leverage':{label:'Reach for the rope behind the ref’s back',heat:2,trust:1,
          text:'The second the ref looks at your opponent, you take the rope for leverage. Half the room stands to point it out. You let go just as the ref turns. Your partner gives them one short rally.'},
        'return-ref':{label:'Complain to the ref and leave the opening you called',heat:1,wind:1,trust:2,
          text:'You demand a warning and spend so long arguing for it that your partner has time to get free. A bloke near the door laughs before he starts clapping.'}
      }},
    3:{cue:'Bring it home with the small cover you planned. There’s no reason to add a lift.',
      moves:{'return-cover':{label:'Call the agreed mat cover and give them the pin'}}}
  },
  merch: { phase:1, cue:'Rocco catches sight of a kid in your shirt and calls for the same chop again. He’s still holding your wrist. The front row can see enough from where they’re sitting.',
    moves:{
      'sell-chop':{ label:'Take the chop and show the front row how hard it lands', heat:2, trust:1, wind:-1, wear:1, text:'You take the chop and need a second to stand up straight. The kid in your shirt tells Rocco to give you a chance. Rocco finally gives you the wrist.' },
      'skin-the-rope':{ label:'Get a rope break and ask him for a hold', trust:2, wind:1, position:'ropes', text:'The ref makes him let go. You ask for a hold where only he can hear. It takes a moment, but he gives you one.' },
      'rally-shirts':{ label:'Let the fans in your shirts start the comeback', heat:3, trust:-1, wind:-1, motion:'strike', position:'centre', text:'You turn towards the chant and work the comeback while they’re with you. Rocco follows you into the middle. “You’d better be there for my finish,” he says.' }
    }},
  grudge: { phase:1, cue:'He pulls you down into the same cradle you used on him. The front row starts counting before the ref gets down. You still have to work the rest of the match together.',
    moves:{
      'give-cradle':{ label:'Give him a close two with your old cradle', heat:2, trust:2, wind:-1, motion:'near-you', position:'centre', text:'You wait until the last beat before lifting a shoulder. He gives your wrist a quick squeeze to check you’re all right. You squeeze back. The crowd keeps counting.' },
      'ride-boos':{ label:'Get to the ropes and milk the boos', heat:2, trust:-1, wind:1, position:'ropes', text:'You take the rope and let them let you have it. He waits for the break, then tells you to leave his finish alone this time.' },
      'call-receipt':{ label:'Offer him a straight exchange in the middle', heat:-1, trust:3, position:'centre', text:'He lets the cradle go and takes the hold you offer. The front row quietens down. Now he’s listening to what you call.' }
    }},
  reset: { phase:1, cue:'Your partner stops in the middle of the sequence. He looks past you for the running order. Crimson Star stays quiet.',
    moves:{
      'back-to-hold':{ label:'Go back to a hold you both know', trust:2, text:'You give him the wrist. He takes it, looks up and remembers where you’re both meant to go.' },
      'quiet-call':{ label:'Call the next move where only he can hear', trust:1, text:'He catches the second word and follows your hand. You’re back in the match before he has to ask.' },
      'cover-it':{ label:'Fill the gap with a bigger move', trust:-1, wind:-2, wear:1, text:'You move before he’s ready. The trainees see you both reach for different things. He gets up and asks to start again.' }
    }},
  expo: { phase:1, cue:'The PA calls the costume group to the other end of the hall. Half the people at the rail turn towards the voice. Your opponent asks where you want to take the next exchange.',
    moves:{
      'face-aisle':{ label:'Turn the exchange so the aisle can see it', heat:2, wind:-1, trust:1, motion:'strike', text:'You work the exchange across the ring. People in the aisle see a face and a raised fist. A father moves his kid up where he can see the cover.' },
      'hold-front-row':{ label:'Give the kids at the rail someone to cheer', heat:1, text:'The front row takes up the chant while the rest go looking for their group. Your partner gives you time to let the chant catch.' },
      'keep-sequence':{ label:'Run the sequence you agreed on', heat:-2, trust:1, text:'You land everything where you said you would. When you look up, there are three gaps in the row that were full a minute ago.' }
    }},
  johnny: { phase:2, cue:'Robby reaches back for the rope while he stacks you. You know that trick from your own corner. The ref is about to turn.',
    moves:{
      'let-ref-see':{ label:'Show the ref what Robby is doing', heat:2, wind:-1, text:'You peel a shoulder off and point. The ref catches Robby with his hand still on the rope. The front row is on him before you stand.' },
      'copy-johnny':{ label:'Give him a taste of his own shortcut', heat:2, trust:-1, wind:-1, motion:'strike', text:'Robby catches what you’re trying and grins. The crowd sees both of you pull at the ropes. It gets loud, but they don’t know who to get behind.' },
      'clean-johnny':{ label:'Get clear and work the comeback clean', heat:1, trust:1, motion:'strike', text:'You get a shoulder up and pull the comeback into the middle. Robby gives you the exchange. The kids in the row he used to play to are chanting for you.' }
    }},
  firstFramehouse:{ phase:1, cue:'The forearm lands harder than you agreed. The light is still on your side of the ring. You can give Marlowe one clear exchange and still let the regular take the fall.',
    moves:{
      'framehouse-slip':{label:'Slip the next shot into the light',heat:2,trust:1,wind:-1,motion:'strike',position:'centre',
        text:'You duck under the next forearm into the lit corner. The regular follows you. For a second they think you’ve got him, and the camera sees both faces. You steer back to centre for his pin.'},
      'framehouse-return':{label:'Answer him with a stiff shot',heat:3,trust:-1,wind:-2,wear:2,motion:'strike',
        text:'The room hears the reply. He rushes you away from the light and stops listening. The crowd is louder, but it’ll be harder to get him to the finish.'},
      'framehouse-short':{label:'Keep it on the mat and call it short',trust:1,wind:1,position:'centre',
        text:'You take away the space for another shot. He settles into the hold and you get enough breath to agree on the cover. The room doesn’t rise, but you’re still on your feet when you need to be.'}
    }},
  ash: { phase:1, cue:'Declan calls a second finisher. He knows how to slow down and make the first one matter. Instead, he’s watching the front row for anyone who boos.',
    moves:{
      'slow-ash':{ label:'Slow it down. Make the hold matter.', heat:1, trust:1, text:'Declan actually sells the hold. The front row leans in to see if he can get out. He waits for your next call instead of insisting on another finish.' },
      'give-ash-finisher':{ label:'Give him the next finisher', heat:-1, trust:2, wind:-2, wear:2, text:'The slam lands. One bloke claps once and goes back to his phone. Declan thanks you under his breath. He’ll listen to your next call, even if the room won’t.' },
      'show-ash-boos':{ label:'Give the front row time to boo him', heat:2, trust:-1, text:'You leave a beat of silence. The boos roll in. Declan glares at you for not drowning them out.' }
    }},
  veteran: { phase:2, cue:'The veteran wants to cut you off again. The front row starts clapping for you to get up. You’ve got time for one call before he reaches you.',
    moves:{
      'call-comeback':{ label:'Call the comeback while they’re asking for it' },
      'give-hope':{ label:'Take the one hope spot he agreed to', heat:1, trust:1, motion:'strike', text:'You get a hand up and give them one good reason to believe it. He takes you straight back down before they get out of their seats.' },
      'sell-through':{ label:'Stay down and get your breath back', heat:-1, wind:2, text:'He gets the heat he wanted. You get a breath. Two people in the front row go back to talking to each other.' }
    }}
};
const BOUT_FORMATS = {
  standard: { label:'Singles match', call:'Work the exchanges and keep the agreed finish.' },
  sprint: { label:'Short slot', call:'Keep the exchanges tight. Give them a glimpse of a way out before the comeback. No extra near fall unless you’ve got room.' },
  feature: { label:'Featured bout', call:'The booker has left room for a near fall before the finish. You can use the time or bring it home if either of you is spent.' },
  timed: { label:'Time limit', call:'The booker has called for a draw at the time limit. The bell ends it wherever you are in the count.' },
  tag: { label:'Tag match', call:'Robby has the wrist tape ready. Only the wrestler the ref saw tag in can take the fall.' },
  rumble: { label:'Rumble', call:'Your name is on the poster so the ring looks full. They mentioned a shine. Nobody wrote it down.' }
};
const boutLimit = (n, max) => Math.max(0, Math.min(n, max));
const RING_POSITIONS = {centre:'Centre ring', ropes:'At the ropes', corner:'In the corner', floor:'Outside the ring'};

function nearRopes(b) {
  return !b.tag && !b.drill && (b.position === 'ropes' || b.position === 'corner');
}

function bookedFinishReady(b) {
  if (b.tag) return b.tag.sync > 0 && (b.tag.legal === 'you' ? b.wind : b.tag.wind) >= 2;
  return b.trust > 0 && (b.wind > 0 || b.rehearsed);
}

function extraFinishChance(b) {
  if (b.tag) return b.tag.sync >= 2 && b.wind >= 2 && b.tag.wind >= 2 ? Math.min(90, 45 + b.tag.sync * 8 + Math.min(b.wind, b.tag.wind) * 3) : 0;
  if (nearRopes(b) || b.trust < 2 || b.wind < 3 || b.ring === 'soft' && !b.checked) return 0;
  return Math.min(90, 40 + b.wind * 5 + b.trust * 5);
}

function workExtraFinish(b) {
  b.pinRoll ??= Math.floor(Math.random() * 100);
  const landed = b.pinRoll < extraFinishChance(b), tag = b.tag;
  const result = { won:landed && b.finish === 'win', draw:b.format === 'timed', rep:landed ? 3 : -2,
    fumbled:!landed, extraSpot:landed ? 'landed' : 'missed' };
  b.wind -= 2;
  b.heat += landed ? 2 : -1;
  b.wear += landed ? 3 : 4;
  if (tag) {
    tag.wind = boutLimit(tag.wind - 2, 6);
    tag.sync = boutLimit(tag.sync + (landed ? 1 : -2), 4);
    if (!landed) Object.assign(result, {method:'dq', changedFinish:true, rep:-3});
  } else {
    b.trust += landed ? 0 : -1;
    b.position = 'centre';
  }
  if (landed && b.production === 'curfew') b.delivered = false;
  const text = landed ? tag ? 'You get the double-team in just before the ref makes you clear the ring. The front row comes up as the legal wrestlers go to the booked pin.' :
    result.draw ? 'The extra slam brings the crowd to their feet. The bell goes as you both get back up. The time-limit draw stands.' :
    'The extra slam brings the front row to their feet. You take a second to get your wind back, then work the pin you agreed on.' :
    tag ? 'You’re still both in the ring when the ref reaches five. He waves off the match and awards it to the other team.' :
    result.draw ? 'The lift comes apart. You land awkwardly and spend the last seconds getting your breath back. The bell saves the draw.' :
    'The lift comes apart and you hit the mat awkwardly. Your opponent waves off the sequence, gets you in position and takes the pin.';
  return {text, motion:landed ? 'slam' : 'bump', result};
}

function surprisePinChance(b) {
  if (nearRopes(b) || b.wind < 2) return 0;
  if (b.tag) return b.tag.lane && b.heat >= 3 ? 45 + (b.heat - 3) * 10 + (b.wind - 2) * 5 : 0;
  if (b.format === 'timed' && (b.trust < 2 || b.heat < 3)) return 0;
  if (b.heat < 3 && b.trust < 2) return 0;
  return Math.min(90, 35 + b.heat * 5 + (b.wind - 2) * 5 + b.trust * 5);
}

function surprisePinLands(b) {
  b.pinRoll ??= Math.floor(Math.random() * 100);
  return b.pinRoll < surprisePinChance(b);
}

function surprisePinRep(won) {
  return won ? -2 : -3;
}

/* IDs 0–4 are persisted in older saves. Add new IDs without renumbering. */
function shortMatchPsychology(b) {
  return b.sixBeat === true && b.format==='sprint' && !b.trainingDebut && !b.coverOpener && !b.drill && !b.tag && !b.mask
    && !b.storySpot && !b.lastLocal && !b.restricted && (b.carny==='party' || !b.careerAccess?.restricted)
    && !b.interruptions && !b.liberty && !b.politics;
}
function hasTagPsychology(b) {
  return b.sixBeat === true && !!b.tag && !b.drill && !b.firstTag && !b.johnnyAngle && !b.restricted && !b.careerAccess?.restricted;
}
function hasPlannedCutoff(b) {
  return b.sixBeat === true && !b.tag && !b.interruptions && (!b.drill || b.tutorial)
    && b.format!=='rumble' && (b.format!=='sprint' || shortMatchPsychology(b)) && (!b.mask || b.heelCharacter);
}
// The first two backyard bouts use the normal match controls and meters.
const EARLY_YARD_DRILLS = Object.freeze({
  opening:{phase:0,title:'First lock-up', calls:[['lock','Lock up and settle into the hold'],['play','Turn to the trainees for a clap']]},
  pressure:{phase:1,title:'Under pressure', calls:[['ropes','Reach for the bottom rope'],['sell','Let your partner lead and save your breath']]}
});
function earlyYardDrill(b) {
  return b.drill && b.tutorial && Object.hasOwn(EARLY_YARD_DRILLS,b.yardLesson) ? EARLY_YARD_DRILLS[b.yardLesson] : null;
}
function yardDrillCalls(b) {
  const lesson=earlyYardDrill(b);
  return b.phase===lesson.phase ? lesson.calls :
    b.phase===3 ? [['booked','Time the agreed pin'],['safe-singles','Give your partner the simple cover']] : [];
}
function yardDrillTip(b) {
  const last=b.last;
  if(last?.result) return last.move==='booked'
    ? 'The timing changes how the crowd reacts, not who gets the three.'
    : 'That’s the finish you agreed on. You can give someone the pin and still make it a good match.';
  if(last?.move==='lock') return 'Trust went up. A hold can build a reaction without spending any Stamina.';
  if(last?.move==='play') return 'Watch Crowd rise while Stamina holds. You got their attention without taking a fall.';
  if(last?.move==='ropes') return b.position==='ropes'
    ? 'The break bought you a breath. Move back to centre before the pin.'
    : 'You missed the rope. There’s no restart. Your partner brought it back to centre for the finish.';
  if(last?.move==='sell') return 'Giving your partner room to lead builds Trust. You don’t have to fight for every exchange.';
  if(b.phase===3) return b.yardLesson==='pressure'
    ? 'Your partner gets the pin. Try the gold timing window, or take the simple cover and move on.'
    : 'You agreed before the bell that your partner gets the three. Hit gold for a crowd reaction, or choose a simple cover.';
  return b.yardLesson==='opening'
    ? 'You call the action, not the winner. Crowd is their reaction; Trust is how closely your partner follows your calls.'
    : 'Touch the bottom rope to make the ref break the hold. Tap quickly to reach it, or let your partner lead without the scramble.';
}
function resolveYardDrill(b,move,delivery,preview) {
  const heatBefore=b.heat, windBefore=b.wind, trustBefore=b.trust, wearBefore=b.wear;
  let motion='lock', result=null, text='';
  if(move==='lock'){ b.heat++; b.trust++; text='You take the hold slowly. Your partner finds the grip you agreed on. A trainee at the ropes leans in.'; }
  if(move==='play'){ b.heat+=2; text='You look over at the trainees and clap once. A couple clap back. Your partner waits till they’re looking at both of you.'; }
  if(move==='sell'){ b.trust++; b.wind++; b.position='centre'; motion='reset'; text='You give him room to lead the exchange. He brings you back to centre and waits till you nod.'; }
  if(move==='ropes'){
    const clean=delivery?.quality==='hit';
    const untimed=delivery?.quality==='untimed';
    if(clean || untimed){ b.wind+=clean?2:1; b.position='ropes'; motion='rope-break'; text='You get to the bottom rope. The ref steps between you and gives you a breath.'; }
    else if(!delivery && preview){ b.position='centre'; }
    else { b.wind--; b.position='centre'; motion='bump'; text='You miss the rope. Your partner brings you back to centre. There’s no second take; you can still give him the finish.'; }
  }
  if(b.phase===3){
    const timed=move==='booked' && delivery?.kind==='timing';
    const clean=timed && ['hit','perfect'].includes(delivery.quality);
    if(timed) b.heat+=clean?1:-1;
    b.position='centre'; motion='pin-loss'; result={won:false,rep:0};
    text=timed&&!clean ? 'You miss the cue. Your partner keeps it simple and the ref counts three.'
      : clean ? 'You catch your partner’s cue. They’re all watching when the ref counts three.'
      : 'You move to the middle. Your partner takes the cover you agreed on. The ref counts three.';
  }
  b.heat=boutLimit(b.heat,6);b.wind=boutLimit(b.wind,6);b.trust=boutLimit(b.trust,4);
  if(preview==='choice')return {risk:null,regional:null,delta:{Crowd:b.heat-heatBefore,Stamina:b.wind-windBefore,Trust:b.trust-trustBefore,'Body wear':0}};
  if(preview)return null;
  b.last={move,motion,result,text,heatBefore,windBefore,trustBefore,wearBefore,holdPhase:false};
  return true;
}

function boutPhaseOrder(b) {
  const lesson=earlyYardDrill(b);
  if(lesson)return [lesson.phase,3];
  // Rehearse different parts of a match, not two versions of the same bout.
  if(b.walPractice==='opening')return [0,1,3];
  if(b.walPractice==='called')return [1,2,3];
  if(b.trainingDebut && b.format==='sprint')return [0,1,2,3];
  if(b.expoCrowdPlan)return [0,1,2,3];
  if(b.bellPace==='power')return [0,1,4,3];
  if(['wrist','show'].includes(b.bellPace))return [0,1,3];
  if (b.redgumPilot || daybreakShowdown(b)) return [0,1,2,3];
  if (warRookieMatch(b)) return [0,1,3];
  if (hasTagPsychology(b) || b.tag && b.tagFullArc) return [0,1,5,6,2,3];
  if (b.format === 'sprint' && !shortMatchPsychology(b) || b.format === 'rumble') return [0,1,3];
  return [0,1,...(hasPlannedCutoff(b) ? [5,6] : []),2,
    ...(b.format === 'feature' && (!b.skippedNearFall || b.controlLostAt!=null) ? [4] : []),3];
}
function missedPartnerRetry(b) {
  return b.sixBeat && !b.drill && b.botchedSpot && b.spotResponse==='retry-spot' && !b.fullSpotSaved;
}
function nextBoutPhase(b) {
  if (b.phase===2 && b.tag?.hotRun==='ready' && !b.inRingInjury) return 2;
  if (b.phase===1 && missedPartnerRetry(b)) return 3;
  if (b.phase===2 && b.tag?.hotRun==='ready' && b.inRingInjury) return 3;
  if (b.controlLostAt != null && b.controlLostAt===b.phase) return 3;
  if (['lawn-cut-cake','shed-go-home'].includes(b.last?.move)) return 3;
  if (b.phase === 2 && (['wrap','reel-let-go','payoff-plant-go-home'].includes(b.last?.move) || b.cutoffState === 'conceded')) return 3;
  const order = boutPhaseOrder(b);
  return order[order.indexOf(b.phase) + 1] ?? 3;
}

const LAWN_MATCH_BEATS = {
  5:{cue:'Show the kids you nearly get free. Don’t take the whole comeback yet.', moves:{
    'lawn-hope-clap':{label:'Rise to one knee and get them clapping',heat:2,wind:-1,motion:'reset',text:'You get one knee up. A clap starts by the cake table. He has the wrist before you can stand, but now they know you can get up.'},
    'lawn-hope-reach':{label:'Reach for the rope without taking a fall',heat:1,trust:1,motion:'lock',position:'ropes',text:'Your fingers come just short of the rope. You let him walk you back in the hold. The kids get their first glimpse of you fighting free.'},
    'lawn-hope-ground':{label:'Show the struggle from one knee',heat:-1,wind:1,trust:1,motion:'lock',position:'centre',text:'You make the wrist struggle the whole story instead of trying to stand. The front row goes quieter, but you keep the next call in the middle and buy a breath.'}
  }},
  6:{cue:'He catches you again. Let the setback read before you turn it around.',moves:{
    'lawn-cut-sell':{label:'Sell the cutoff on one knee',heat:1,wind:-1,trust:1,motion:'lock',position:'centre',text:'He stops you in the middle. You stay on one knee instead of taking another fall. The lawn starts calling your name.'},
    'lawn-cut-breathe':{label:'Stay in the hold and catch your breath',heat:-1,wind:2,motion:'lock',position:'centre',text:'You give him the hold for one more breath. Some of the claps die down. He nods towards the middle: the next exchange is yours.'},
    'lawn-cut-rope':{label:'Take the bottom rope',wind:1,trust:-1,motion:'rope-break',position:'ropes',text:'You get a hand on the rope before he can reset the hold. The ref calls the break. The kids stay with you, but your partner wanted to work the cutoff in the middle.'},
    'lawn-cut-cake':{label:'Call the finish now',motion:'lock',position:'centre',text:'You see the cake coming out. You tell him to leave out the comeback and go straight to the agreed finish. The kids are still on their feet.'}
  }},
  2:{cue:'The kids want to see you get free. One clean comeback, then it’s cake time.',moves:{
    'lawn-comeback':{label:'Catch him with an arm drag',heat:2,wind:-1,motion:'strike',position:'centre',text:'You slip his grip and turn him over with an arm drag. He rolls up to his feet as the kids start shouting.'},
    'lawn-comeback-turn':{label:'Reverse the wristlock in front of the kids',heat:1,trust:-1,motion:'lock',position:'centre',text:'You turn his wrist hold so the front row sees you slip free without a lift. The kids get their comeback. Your partner has to follow an opening he didn’t call.'},
    'wrap':{label:'Turn the wrist and signal the quick finish',heat:-1,wind:1,trust:1,motion:'lock',position:'centre',text:'You turn the same hold they saw at the bell. Your opponent nods to the ref. No extra bump, no running over cake time.'}
  }}
};

const PLANNED_HOPE = {
  face: {
    cue:'He leans in. “Ready? Hope one.” He’s calling the first brief fightback you planned. Show the front row you might get out, but don’t take over yet.',
    moves:{
      'hope-flurry':{label:'Give them a quick flurry, then stop short', heat:2, wind:-1, motion:'strike', text:'You get two quick shots in and a kid on the rail calls for a third. He’s already back on your wrist. The crowd has seen you might get out.'},
      'hope-reach':{label:'Reach for the rope and make them think you’ll get there', heat:1, trust:1, motion:'lock', quietOnly:true, text:'Your fingers almost touch the rope. Then he pulls you back into the middle. People shout at the ref, even though you never reached it.'}
    }
  },
  heel: {
    cue:'Make the crowd believe the babyface is about to get away. You’re still in charge of when to shut that door.',
    moves:{
      'hope-feed':{label:'Leave them a gap for a quick flurry', heat:2, wind:-1, motion:'bump', text:'You leave the gap where everyone can see it. The babyface hits twice and the front row starts to stand. You’re still close enough to take over.'},
      'hope-tease':{label:'Let them get close enough to reach for the rope', heat:1, trust:1, motion:'lock', text:'You let the babyface’s fingers get within an inch of the rope, then pull them back. Someone at the rail starts telling the ref his job.'}
    }
  }
};
const PLANNED_CUTOFF = {
  face: {
    cue:'Here comes the cutoff you agreed on. Let the crowd feel the setback. The next opening is for your real comeback.',
    moves:{
      'cut-sell':{label:'Take the agreed cutoff and let the boos build', heat:1, trust:1, motion:'bump', text:'He takes you down before the third shot. You stay there just long enough for the boos to turn into people calling for you to get up.'},
      'cut-breathe':{label:'Sell the cutoff and take two breaths', wind:2, motion:'bump', text:'He takes you back down. You buy two breaths while he argues with the front row. Under the noise he calls the opening for your comeback.'}
    }
  },
  heel: {
    cue:'Shut down that little fightback. You’re building towards the comeback, not trying to keep them down for the rest of the match.',
    moves:{
      'cut-visible':{label:'Cut them off with a clothesline', heat:1, trust:1, motion:'strike', text:'You stop the third shot with a clothesline and take control again. The crowd boos you, then starts calling for them to get up. That’s who they want to see back in it.'},
      'cut-quiet':{label:'Take them back to the hold and buy a breath', wind:1, motion:'lock', text:'You pull the babyface back into the hold. You’ve got a breath to spare and a second to tell them where you’ll leave the opening.'}
    }
  }
};

/* A squeeze of the wrist is the in-ring check that someone is okay. It comes
   before the hope spot when you've taken knocks or came in low on Body. One
   squeeze back means "I'm fine"; two means "slow it down". Holding the phase
   keeps the authored beat order and the step indices in old saves. */
const WRIST_CHECK = {
  cue:'He squeezes your wrist inside the hold. It’s the check every worker knows: are you okay? One squeeze back means keep going. Two means slow it down.',
  moves:{
    'squeeze-ok':{label:'Squeeze once: you’re good to keep the pace', motion:'lock'},
    'squeeze-slow':{label:'Squeeze twice: slow it down for a minute', motion:'lock'}
  }
};
function needsWristCheck(b) {
  if (b.wristChecked || !hasPlannedCutoff(b) || b.phase !== 5 || b.mask || b.drill || b.rookie || b.faceCoach || b.heelLed) return false;
  const condition = b.careerAccess?.condition;
  return b.wear >= 2 || b.wind <= 2 || (Number.isInteger(condition) && condition < 50);
}
/* Veterans like to keep the heat. At the cutoff he asks for another minute of
   it, his highlight at the cost of your breath. Every answer gives something up. */
const VETERAN_ASK = {
  cue:'He gets his mouth near your ear. “Give me one more minute.” He wants another run of heat on you before your comeback. That’s his highlight, and you’ll pay for it in breath.',
  moves:{
    'vet-extend':{label:'Give him the extra minute of heat', heat:1, trust:2, wind:-1, wear:2, motion:'bump',
      text:'You let him have it. He stomps, struts and talks to the front row while you sell on the mat. The boos are all his. When he finally pulls you up, he squeezes your wrist twice: “Your turn after this. I owe you.”'},
    'cut-stick':{label:'Say no to the extra minute', heat:1, trust:-1, motion:'bump',
      text:'You take the cutoff and give him a look that says that’s all. He grunts “short, then” and drops you where the front row can see. He’ll still give you the comeback, but he won’t forget it.'},
    'cut-rest':{label:'Stay down and breathe while he plays to the crowd', heat:-1, wind:2, trust:1, motion:'bump',
      text:'You let him work the room without you. He gets his minute; you get your breath back. Nobody in the front row is watching you while he does it.'}
  }
};
function veteranAsks(b) {
  return b.phase === 6 && b.caller === 'veteran' && hasPlannedCutoff(b) && !b.mask && !b.drill && !b.rookie
    && !b.faceCoach && !b.heelLed && !b.storySpot && !b.reelAgenda && !b.politics && !b.liberty && !shortMatchPsychology(b);
}
// Leave room for a real comeback after the heel cuts off the first hope spot.
function cutoffCrowdCeiling(b,move) {
  if (['cut-wrist-switch','quick-cradle'].includes(move) || b.phase!==6 || !hasPlannedCutoff(b) || b.drill || b.mask ||
      b.rookie || b.faceCoach || b.heelLed || b.politics || b.liberty || b.reelAgenda ||
      ![undefined,null,'standard','feature'].includes(b.format) ||
      (b.storySpot && b.storySpot!=='torch')) return Infinity;
  return move==='cut-rest' ? 3 : 4;
}
function frameCutoffCrowd(b, holdPhase, result, move) {
  const ceiling=cutoffCrowdCeiling(b,move);
  if (holdPhase || result || b.heat<=ceiling) return false;
  b.heat=ceiling;
  return true;
}
/* The room cools when you stop feeding it. After the shine, an exchange that
   gives a loud crowd (4+) nothing new costs one point of noise. Choose when to
   rest, when to build Trust and when to spend Stamina while they're still up. */
function crowdDrifts(b, {heatBefore, holdPhase, result, move}) {
  return b.sixBeat === true && !b.tag && !b.drill && !b.mask && !b.heelLed && !b.faceCoach
    && b.format !== 'rumble' && !result && !holdPhase && ![0, 3].includes(b.phase)
    && heatBefore >= 4 && b.heat === heatBefore && !['audible','crowd-ride','shane-steal-focus','declan-read-finish','lawn-cut-rope','lawn-cut-cake','lawn-comeback-turn','nearfall-show','cut-wrist-switch','ground-wrist-ride'].includes(move);
}
/* Routine cooperation gets you to Trust 3. Full Trust is earned by giving
   something up: an honest wrist check, his extra minute, his near fall or
   real ring skill. It pays off in the comeback. */
const ROUTINE_TRUST_MOVES = new Set(['lock','sell','hope-reach','read-opening','flash','steady-comeback',
  'rehearsed-comeback','trained','cut-sell','cut-rest','squeeze-ok','known-chant']);
function routineTrustCapped(b, move) {
  return b.sixBeat === true && !b.tag && !b.drill && !b.mask && !b.heelLed && !b.faceCoach
    && b.format !== 'rumble' && ROUTINE_TRUST_MOVES.has(move)
    && !(partyBooking(b) && b.phase===0 && move==='lock') && ringTradeResponse(b,move)!=='shared';
}
/* The birthday party is a short booking with its own questions: win over a
   lawn full of kids, give the birthday kid his moment, and keep it gentle on a
   ring with no spring. The kid only comes up if the kids are already with you. */
const PARTY_MOVES = {
  0: [['lock','Start with a slow lock-up'],
      ['party-hat','Steal the birthday kid’s party hat'],
      ['party-high-five','Catch your breath with a high-five']],
  1: [['party-kid-help','Let the birthday kid “save” the day'],
      ['party-gentle','Keep it gentle'],
      ['party-big-bump','Give the uncle the big bump']]
};
// The normal character is a babyface. Heel beats (stealing the hat) belong on the mask.
function partyMoves(b) {
  const moves = PARTY_MOVES[b.phase].map(m => [...m]);
  if (!b.mask && b.phase === 0) {
    const hat = moves.findIndex(m => m[0] === 'party-hat');
    if (hat >= 0) moves[hat] = ['party-chop', 'Set up the kid’s chop flurry'];
  }
  if(b.phase===1 && b.partyOpenedWithKid) moves[0]=['party-chant','Let the kids lead a chant'];
  if (b.phase===1 && b.checked) moves.push(['party-rope-break','Take a clean rope break']);
  if(b.phase===1 && b.cleanStrength===true && b.bushidoGear!==false && !b.mask)
    moves.push(['party-test-strength','Challenge him to a test of strength']);
  return moves;
}
// These choices are for ordinary exchanges. Incident, practice, rivalry
// and specialist scenes keep their authored outcomes and safety rules.
function usesRingTrades(b) {
  return !b.drill && !b.tag && !b.rookie && !b.faceCoach && !b.heelLed &&
    !b.storySpot && !b.carny && !b.interruptions && !b.liberty && !b.politics &&
    !b.botchedSpot && !b.reelAgenda && b.format!=='rumble';
}
function groundedWrestlingCalls(b) {
  return b.sixBeat && !b.mask && b.bushidoGear!==false && !b.inRingInjury &&
    (usesRingTrades(b) || b.carny==='party' && !b.tag && !b.drill) &&
    !(b.restricted || b.careerAccess?.restricted) && !['timed','rumble'].includes(b.format);
}
function storyWristSetup(b) {
  // Let ordinary Story bouts build their own comeback. Do not hand off
  // from authored incidents, camera jobs, curfews or Circuit matches.
  return b.phase===6 && b.format==='feature' && !b.circuitSignature && groundedWrestlingCalls(b) &&
    usesRingTrades(b) && b.production==='local' && !b.lastLocal && !b.reelPlan && !b.ringPersona &&
    !b.cutoffState && (b.heat<6 || b.wind<6 || b.groundDropEnabled && !b.groundDrop);
}
function storyWristCalls(b) {
  if(b.phase!==2 || b.storyWrist!=='ready' || !groundedWrestlingCalls(b) || b.reboundRun || b.last) return [];
  return [
    ...(b.heat<6 || canOpenGroundDrop(b,'wrist-payoff-drag','strike')?[['wrist-payoff-drag','Turn their reach into an arm drag']]:[]),
    ...(b.wind<6?[['wrist-payoff-ride','Ride the wrist and get a breath']]:[])
  ];
}
function quickCradleAvailable(b) {
  return groundedWrestlingCalls(b) && !nearRopes(b) && [2,5,6].includes(b.phase) &&
    b.trust>=1 && b.heat<=4;
}
function ringTradeResponse(b,move) {
  if (!usesRingTrades(b) || b.phase!==1 || b.format==='sprint' && !shortMatchPsychology(b) || b.inRingInjury || isBraydenCutoff(b,move)) return '';
  return {sell:'shared',cutoff:'took',ropes:'paced'}[move] || '';
}
function partyBooking(b) { return b.carny === 'party' && !b.tag && !b.drill && (b.phase === 0 || b.phase === 1); }
function partyKidReady(b) { return b.heat >= 3 && b.trust >= 2; }
const CROWD_DRIFT_LINE = 'The noise settles while nothing new happens. A few people at the back go back to their drinks.';

const BOUT_RINGS = {
  standard: 'The mat looks sound. The first row is close enough to hear everything.',
  soft: 'Two of the boards under the canvas are split. The mat dips when you walk the middle.',
  tight: 'The bottom rope sits high and the gap to the chairs is tight.',
  cold: 'The crowd has drifted over from the other stalls. Half of them are still deciding whether to stay.'
};

function startBout({ body, finish, caller, drill = false, tutorial = false, agreed = true }) {
  return {
    phase: drill && !tutorial ? 1 : 0, heat: 0, wind: body >= 75 ? 6 : body >= 45 ? 5 : 4,
    trust: agreed ? 2 : 0, wear: 0, finish, caller, drill, tutorial, last: null,
    pinRoll: Math.floor(Math.random() * 100)
  };
}

function startTag(b, sync, plan, previousShortcut) {
  b.format = 'tag';
  b.tag = { legal:'you', wind:plan === 'steady' ? 6 : 5, sync, lane:plan === 'signal', previousShortcut };
}

function prepareBout(b, approach) {
  if (approach === 'talk') {
    b.trust = boutLimit(b.trust + 1, 4);
    b.rehearsed = true;
    if (b.faceCoach) return 'You give the rookie three calls to remember, not ten moves: take over at the wrist, cut off the reach, then give you one opening. If either of you gets lost, get close and say “Back to the hold.”';
    if (b.tag) {
      b.tag.sync = boutLimit(b.tag.sync + 1, 4);
      return 'You and Robby agree who should be legal for the finish. Then you show the ref which corner you’ll be working from.';
    }
    return 'You settle who calls the comeback and walk through the finish. He leans in. “When you hear ‘comeback’, that’s your go.”';
  }
  if (approach === 'check' || approach === 'lift') {
    b.checked = true;
    if (approach === 'lift') b.wind = boutLimit(b.wind - 1, 6);
    const note = {
      standard: 'The middle is firm enough for the big spot. You press a boot against the boards and find where the seams are.',
      soft: 'You walk the mat and find a firm spot on the opposite side. You show him where to take the lift.',
      tight: 'The ref shows you where he can see a hand on the ropes. You check the reach yourself.',
      cold: 'You watch the opener. The crowd leans in when a wrestler gives them someone to chant for.'
    }[b.ring];
    return approach === 'lift' ? 'You get there in the crew van and help unload. ' + note : note;
  }
  b.heat = boutLimit(b.heat + 2, 6);
  b.wind = boutLimit(b.wind - 1, 6);
  return 'You work the aisle on the way out until one row starts a chant and the next one joins in. You’re already breathing harder when the bell goes.';
}

// A masked worker who commits to the character leads the villain's side of the match.
const HEEL_EXCHANGES = {
  0:{ cue:'The crowd doesn’t know either of you yet. Give them a reason to take the other wrestler’s side.', moves:{
    'heel-handshake':{label:'Offer a handshake, then pull it away', heat:2, wind:-1, text:'The babyface takes a step forward. You pull your hand away so the front row can see it. They were ready to shake too, by the sound of it.'},
    'heel-lock':{label:'Start with the agreed lock-up', trust:1, text:'You show the babyface exactly where you want to take the first hold. The two of you are in step. The front row is still deciding who to cheer.'}
  }},
  1:{ cue:'The babyface gets a foot under them. The front row is waiting to see if they get back up.', moves:{
    'heel-cutoff':{label:'Cut off their comeback with a big boot', heat:2, wind:-2, wear:1, motion:'strike', position:'centre', text:'You leave them up just long enough for the front row to stand. Then the big boot wipes out the opening. You make sure everyone catches your grin.'},
    'heel-fake-break':{label:'Take a cheap shot during the rope break', heat:1, trust:-1, wind:-1, motion:'strike', position:'ropes', text:'You back off on four and take one cheap shot as the ref steps between you. The front row saw it. Your partner whispers that you’ve still got to give them time for the finish.'},
    'heel-feed':{label:'Give the babyface space to fight back', heat:1, trust:1, motion:'bump', position:'centre', text:'You call for the next shot where only your partner can hear and give them room to throw it. Someone at the rail pounds the apron when they see you go down.'}
  }},
  2:{ cue:'They want to see the babyface turn it around. You’re the one who has to give them that opening.', moves:{
    'heel-take-powder':{label:'Back off and let the boos carry the beat', heat:1, wind:1, trust:-1, position:'ropes', text:'You slide away as the crowd starts to believe the babyface has your number. You get your breath. They have to wait a little longer for the payoff.'},
    'heel-take-come-back':{label:'Let them hit their comeback and go down in centre ring', heat:2, wind:-1, trust:1, wear:1, motion:'bump', position:'centre', text:'You call the comeback, get up where the crowd can see you, and give the babyface room to take over. The crowd gets louder every time you hit the mat.'}
  }}
};
// An agreed hope spot is not the same as a heel taking away the comeback.
function heelMayCut(b) {
  return b.phase === 2 && !b.tag && !b.drill && !b.mask && !b.interruptions
    && !['sprint','rumble','timed'].includes(b.format)
    && (b.storySpot === 'veteran' || (b.heelCut === true && !b.storySpot && !b.politics && !b.liberty));
}

function heelCutHeadline(b) {
  if (!heelMayCut(b) || b.cutoffState !== 'cut') return '';
  return b.heat >= 3
    ? 'He cut you off. He wants the time. The crowd’s still calling for you.'
    : 'He cut you off. He wants the time. The room’s gone quiet.';
}

function heelCrowdRead(b) {
  return b.heelSupport >= 4 ? 'ready' : b.heelSupport >= 2 ? 'building' : 'quiet';
}
function heelLedExchange(b) {
  if (!b.heelLed) return null;
  if (b.phase === 0) return {
    cue:'You’re calling the match. Give the babyface the first clean exchange so the room has someone to get behind.',
    moves:{
      'heel-shine-arm':{label:'Call a clean escape and give them the first exchange', support:2, trust:1, motion:'bump',
        text:'You call the escape from the hold. You take the fall and let them stand where the front row can see them. The kid by the post has already picked a side.'},
      'heel-shine-cheat':{label:'Pull the handshake, then let them catch you clean', support:1, heat:2, wind:-1, motion:'bump',
        text:'You pull the handshake. They catch your next trick and drop you. The front row boos, then claps for them.'}
    }
  };
  if (b.phase === 1) return {
    cue:'Take over now. Keep an ear on whether they’re only booing you or starting to call for the babyface.',
    moves:{
      'heel-heat-hold':{label:'Take the wrist and slow it down', support:1, heat:1, wind:1, trust:1, motion:'lock',
        text:'You take the wrist and stay in the middle. You call the next opening under your breath. They can hear you; the crowd can only see them trying to reach the ropes.'},
      'heel-heat-shortcut':{label:'Cut them off with a cheap big boot', heat:2, wind:-1, trust:-1, motion:'strike',
        text:'You cut them off with a cheap boot. The front row boos you, but they’re not calling for the babyface yet.'},
      'heel-heat-slam':{label:'Plant them with a body slam',heat:3,wind:-3,wear:1,motion:'slam',position:'centre',
        text:'You call it low, set your feet and plant them in the centre. The canvas thuds. You leave them enough room to sell the fall before you close in.'}
    }
  };
  if (b.phase === 2) {
    const read = heelCrowdRead(b);
    return {
      cue:({quiet:'They’ll boo you, but nobody’s calling your partner back up yet. A clear opening can get them there.',
        building:'A few are clapping for the babyface. You can give it one beat to spread, or call the comeback now.',
        ready:'They’re already up for the babyface. Call it now and the comeback lands on their noise. Waiting can lose it.'})[read],
      moves:{
        ...(!b.heelWaited ? {'heel-listen':{label:'Hold for one beat and listen'}} : {}),
        'heel-call-steady':{label:'Call a simple comeback and move into range'},
        ...(b.wind >= 2 && b.trust >= 2 ? {'heel-call-big':{label:'Call the running comeback and sell the big fall'}} : {})
      }
    };
  }
  if (b.phase === 4) return {
    cue:'You’ve given them the comeback. Decide whether the room needs one close count or is ready for the finish.',
    moves:{
      ...(b.wind >= 1 && b.trust >= 2 ? {'heel-close-two':{label:'Let them cover and lift a shoulder just before three',
        heat:2, wind:-1, motion:'near-you', text:'You whisper “two” and let them hook the leg. Your shoulder comes up on the last beat. Someone at the rail is already yelling that it was three.'}} : {}),
      ...(b.wind <= 2 ? {'heel-crawl-rope':{label:'Crawl to the bottom rope to catch your breath',
        wind:1, position:'ropes', motion:'rope-break', text:'Still down from their comeback, you drag yourself to the bottom rope. The referee gets between you long enough for one breath. You still owe them the agreed finish.'}} : {}),
      'heel-go-home':{label:'Tell the referee you’re ready for the booked pin', wind:1, trust:1,
        text:'You call it before either of you rushes. The ref passes it on. Your partner gets to set their feet for the finish.'}
    }
  };
  if (b.phase === 3 && b.finish==='win') return {
    cue:'Your pin is booked. Put them down with the chokeslam, or take a quick cover if you’re running on empty.',
    moves:{
      'merc-chokeslam':{label:'Chokeslam into the pin'},
      'safe-singles':{label:'Use a simple cover'}
    }
  };
  if (b.phase === 3) return {
    cue:'The comeback’s done. You called it, they took over, and now the pin belongs to them.',
    moves:{
      'heel-finish-booked':{label:'Set up their finishing move and let them pin you'},
      'heel-finish-simple':{label:'Give them a simple cover without another fall'}
    }
  };
  return null;
}
function heelEarnedReturn(b, result) {
  return !!(b.heelCharacter && !result.won && !result.changedFinish && !result.fumbled &&
    b.heat >= 3 && (!b.heelLed || b.heelCued && b.heelSupport >= 3));
}
function rookieMentorExchange(b) {
  if (!b.faceCoach) return null;
  if (b.phase === 1 && b.rookieReset === 'lost') return {
    cue:'The rookie’s lost their place. Stay the babyface, but give them one call they can follow.',
    moves:{'mentor-recover':{label:'Go back to the hold and give them one clear call'},
      'mentor-follow':{label:'Let them finish the exchange on instinct'}}
  };
  if (b.phase === 1) return {
    cue:b.rehearsed ? 'You rehearsed where they take control. Let them hear the cue you agreed on.'
      : 'They’re waiting for you to tell them how to take control. Keep the call clear if you haven’t run it together.',
    moves:{'mentor-short-call':{label:'Call one simple hold so the rookie can take over'},
      'mentor-full-call':{label:'Call the full sequence and see if they can follow'}}
  };
  if (b.phase === 5) return {
    cue:'Let the crowd think you’re about to get free. Quietly tell the rookie how to stop you.',
    moves:{'mentor-hope':{label:'Reach for the ropes and quietly call the cutoff',heat:1,trust:1,motion:'lock',
      text:'You reach where the front row can see. Before you get there, you tell the rookie where to take the wrist. They’re ready for it this time.'}}
  };
  if (b.phase === 6) return {
    cue:'Give them the cutoff you just called. The crowd needs to see the rookie take it back.',
    moves:{'mentor-feed-cut':{label:'Take their cutoff and give them a second to settle',heat:1,wind:1,trust:1,motion:'bump',
      text:'You take the cutoff and stay down. They can tell it worked by the noise. You wait for them to get their feet underneath them before the next call.'}}
  };
  if (b.phase === 2) return {
    cue:'The room wants the babyface back up. Call a comeback the rookie can follow.',
    moves:{'mentor-comeback':{label:'Call a simple comeback the rookie can follow',heat:2,trust:1,motion:'strike',
      text:'You call one exchange at a time. They step into your first move on cue without having to ask what comes next. The crowd sees your comeback, not the work you’re doing to get them through it.'},
      ...(b.rehearsed && b.trust>=2 && b.wind>=2 ? {'mentor-rehearsed':{label:'Call the longer comeback you rehearsed',heat:3,wind:-2,wear:1,motion:'strike',
        text:'They hear the call you rehearsed and give you the full opening. You leave just enough room for them to get up before you hit the next beat. Both of you are in step.'}} : {})}
  };
  return null;
}
// This local show runs in four visible beats. Taking the cutoff creates a
// real wrestling opening, rather than just banking points for a later total.
function redgumExchange(b) {
  if(!b.redgumPilot || b.inRingInjury || (b.phase!==1 && b.phase!==2))return null;
  if(b.phase===1) return {
    cue:'He ignores your signal. “One more for me.” Give him the extra fall, bargain for a short exchange without it, or bring the match home.',
    moves:{
      'shed-sell':{label:'Give him the extra cutoff. Ask for your opening',heat:1,trust:1,wind:1,wear:1,motion:'bump',position:'centre',
        text:'He catches you with the forearm. You go to a knee. “You got another one. Now give me mine.” He didn’t have to ask you for that extra fall. He does have to answer you now.'},
      'shed-cut-deal':{label:'Offer him the hold, not another fall',heat:-1,trust:1,position:'centre',motion:'lock',
        text:b.redgumResetTraining
          ? 'You use the reset you practised: offer him the wrist, not another fall. He gets a chance to slow you down without dropping you again. “Make your next one quick.” The front row goes quiet while you talk.'
          : 'You offer him the wrist instead of another fall. He puts the hold on where his mates can see it. “Fine. One quick one, then we’re done.” The room waits while you get your arm free.'},
      'shed-go-home':{label:'Tell the ref to bring it home now',heat:-1,position:'centre',motion:'lock',
        text:'You tell the ref you’re going to the agreed fall now. He gets the word across. No more bumps to pad the regular’s time, but the comeback is gone.'},
      'shed-break':{label:'Take the rope break and get your breath',wind:2,position:'ropes',motion:'rope-break',
        text:'You take the bottom rope. He breaks clean and waits in the middle. You have your breath back, but he won’t give you the planned opening from here.'},
      ...(b.wind>0?{'shed-intercept':{label:'Cut him off and get the front row behind you',heat:2,trust:-1,wind:-1,motion:'strike',position:'centre',
        text:'You cut him off before he can take the hold. His mates are loud now. He tells you he’s done giving you cues. If they stay loud you can force a comeback without him.'}}:{})
    }
  };
  const accounted=b.redgumPressure==='sold';
  return {
    cue:accounted?'He finally gives you the signal. Take the comeback you agreed on.':
      b.redgumPressure==='deal'?'He’s keeping the hold on just long enough for his mates to see it. You have one quick counter before the finish.':
      b.redgumPressure==='taken' && b.heat>=4?'He turns away to soak up the noise. You can use the opening without his permission.':
      'Your planned opening is gone. You can still bring the match home safely.',
    moves:{
      ...(accounted && b.wind>0 && b.redgumPrep==='wrist'?{'shed-arm-drag':{
        label:'Catch the wrist and snap him over',wind:-1,trust:1,heat:3,motion:'strike',position:'centre',
        text:'You catch the second reach and snap him over. He rolls through the arm drag and gets right back to you. The front row can see exactly when the match turned.'}}:{}),
      ...(accounted && b.wind>0 && b.redgumPrep==='rail'?{'shed-rally':{
        label:'Rise with the claps and hit the clothesline',wind:-1,heat:3,motion:'strike',position:'centre',
        text:'The claps reach you before he does. You rise into a clothesline, then let the recoil hang. His mates are standing now, even if they still want him to win.'}}:{}),
      ...(b.redgumPressure==='taken' && b.heat>=4 && b.wind>0?{'shed-steal-back':{
        label:'Use the roar to catch him with a clothesline',heat:2,trust:-1,wind:-1,motion:'strike',position:'centre',
        text:'He turns to take the noise for himself. You catch him with the clothesline before he turns back. The crowd buys it; back by the curtain he won’t call it a favour.'}}:{}),
      ...(b.redgumPressure==='deal' && b.wind>0 ? {'shed-deal-counter':{
        label:'Slip his hold into a quick arm drag',wind:-1,heat:2,motion:'strike',position:'centre',
        text:'You wait for the second turn and snap him over. He rolls through to his feet. No second fall for you, and the front row gets the one clean exchange he said you could have.'}} : {}),
      ...(b.wind>0 && b.redgumPressure!=='deal'?{'shed-counter':{label:'Catch him with a short counter',heat:1,wind:-1,motion:'strike',position:'centre',
        text:'You turn his next reach into a short counter. It gets a reaction, but neither of you adds the rehearsed spot.'}}:{}),
      'shed-reset':{label:'Turn out of the hold and reset in centre',wind:1,trust:1,motion:'lock',position:'centre',
        text:'You turn out without taking a fall. He follows you into the middle. There’s enough left in both of you to give the room the agreed finish.'}
    }
  };
}
function boutExchange(b) {
  const shed=redgumExchange(b);if(shed)return shed;
  if (shortMatchPsychology(b) && b.carny==='party' && LAWN_MATCH_BEATS[b.phase]) return LAWN_MATCH_BEATS[b.phase];
  const mentor = rookieMentorExchange(b);
  if (mentor) return mentor;
  const heel = heelLedExchange(b);
  if (heel) return heel;
  if (needsWristCheck(b)) {
    if (b.wind>=3) return WRIST_CHECK;
    return {...WRIST_CHECK,moves:{
      'squeeze-slow':WRIST_CHECK.moves['squeeze-slow'],
      'squeeze-ok':{...WRIST_CHECK.moves['squeeze-ok'],label:'Squeeze once: push on while you’re short of breath'}
    }};
  }
  if (b.sixBeat && veteranAsks(b)) return VETERAN_ASK;
  if (hasPlannedCutoff(b) && (b.phase === 5 || b.phase === 6)) {
    const beat=(b.phase===5 ? PLANNED_HOPE : PLANNED_CUTOFF)[b.mask ? 'heel' : 'face'];
    if (!beat.moves['cut-sell'] || b.heat < cutoffCrowdCeiling(b,'cut-sell')) return beat;
    return {...beat,moves:{...beat.moves,
      'cut-sell':{...beat.moves['cut-sell'],label:'Take the agreed cutoff and let the room breathe'}}};
  }
  if (heelMayCut(b) && b.cutoffState === 'cut') return {
    cue: heelCutHeadline(b) + ' You can ask for one clear opening, call a quick counter if you have the breath, or go straight to the booked finish.',
    moves:{
      'ask-opening': {label:'Quietly ask him for one clean opening · He may give it'},
      'quick-counter': {label:'Take a quick counter while they’re still with you · Costs breath'},
      'concede-cut': {label:'Accept the short match and keep the agreed finish'}
    }
  };
  if (heelMayCut(b) && !b.storySpot) return {
    cue: 'He leans in close and whispers, “Go home.” He wants the finish already. He’s standing between you and the front row. You can ask for the comeback you planned or give him a smaller opening to work with.',
    moves:{
      'call-comeback': {label:'Call the comeback before he brings it home · He wanted the time'},
      'give-hope': {label:'Give the front row one glimpse · Then give it back'},
      'concede-cut': {label:'Accept the short match and keep the agreed finish'}
    }
  };
  if (b.mask && b.heelCharacter && HEEL_EXCHANGES[b.phase]) {
    const beat = HEEL_EXCHANGES[b.phase];
    if (b.phase === 1) return {...beat, cue:b.heat >= 3
      ? 'The front row claps as the babyface gets a foot under them. You can cut off this first attempt and build the heat, or cue the full comeback now.'
      : 'A few people are watching, but nobody’s calling for the babyface to get up yet. Show them a glimpse of a fightback, then give them a reason to want more.'};
    if (b.phase === 2) return {...beat, cue:b.heat >= 3
      ? 'The clapping has spread past the rail. Give the babyface the call and leave them an opening, or risk cooling the room by backing off.'
      : 'The rail is still quiet. Don’t wait forever for a chant. Call a clear opening and make their first shot count.'};
    return beat;
  }
  if(gabeComeback(b))return GABE_COMEBACK;
  const audience=expoAudienceBeat(b);if(audience)return audience;
  const story = STORY_EXCHANGES[b.storySpot];
  if (b.storySpot === 'recoveryHeel') return story[b.phase] || null;
  return story?.phase === b.phase ? story : null;
}

const EXPO_AUDIENCE = {
  1: {
    cue:'The PA calls the costume contest. Shoppers turn away. Lucky motions to finish the sequence you practised. Do you turn the action towards the aisle or keep it where it is?',
    moves:{
      'face-aisle':{label:'Turn Lucky into a forearm facing the aisle',heat:2,wind:-1,trust:-1,position:'centre',motion:'strike',lane:'aisle',
        text:'Lucky wants the next exchange by his corner. You turn him into the forearm facing the aisle instead. Two shoppers stop side by side. Lucky follows, late, and asks what you’re calling next.'},
      'hold-front-row':{label:'Start a chant with the kids at the rail',heat:1,position:'centre',lane:'rail',
        text:'You take one beat to get the kids pointing at Lucky. He accuses them of taking your side. The aisle keeps moving, but the kids are loud enough that somebody further back turns around.'},
      'keep-sequence':{label:'Keep Lucky’s hold and catch your breath',heat:-2,wind:2,trust:1,position:'centre',lane:'hold',
        text:'You give Lucky the hold in the corner he wanted. The ref can still see you both. A couple of shoppers walk on. Lucky gives you a breath and brings you back to centre.'}
    }
  },
  2: {
    cue:'The costume contest starts. You have one more exchange before the agreed pin.',
    moves:{
      'expo-aisle-dropkick':{label:'Hit a dropkick where the aisle can see it',heat:3,wind:-2,wear:2,motion:'strike',position:'centre',
        text:'You make Lucky turn into the open side. Your dropkick takes him off his feet in full view of the aisle. A shopper puts their bag down and leaves it there for the count.'},
      'expo-rail-clothesline':{label:'Hit the clothesline on the kids’ chant',heat:2,wind:-1,motion:'strike',position:'centre',
        text:'The kids get your name out just as Lucky turns back. You hit the clothesline on their last syllable. Half the second row says it with them. Lucky takes a beat before he gets back up.'},
      'expo-centre-drag':{label:'Pull Lucky into an arm drag in the middle',heat:1,wind:-1,trust:1,motion:'strike',position:'centre',
        text:'You turn the wrist into a clean arm drag. Lucky rolls through and comes up facing the shoppers. A couple stop for the fall. He gives you the nod for the finish.'},
      'expo-mat-reset':{label:'Work a short wrist escape and set up the pin',trust:1,wind:1,position:'centre',
        text:'You slip the wrist and give Lucky the signal for the pin. The people still at the rail can see both faces. Neither of you needs another fall to get there.'}
    }
  }
};
function expoAudienceBeat(b){
  const beat=b.expoCrowdPlan && EXPO_AUDIENCE[b.phase];
  if (!beat || b.inRingInjury || b.controlLostAt!=null) return null;
  if(b.phase!==2)return beat;
  const special=b.expoLane==='aisle'?'expo-aisle-dropkick':b.expoLane==='rail'?'expo-rail-clothesline':'';
  const moves={};
  if(special && b.heat<6)moves[special]=beat.moves[special];
  moves['expo-centre-drag']=beat.moves['expo-centre-drag'];
  moves['expo-mat-reset']=beat.moves['expo-mat-reset'];
  const lane=b.expoLane==='aisle'?'People in the aisle have stopped. Keep the next move where they can see it.':
    b.expoLane==='rail'?'The kids are calling your name. Give them something to shout for.':
    'Some shoppers left. Give the ones still here an exchange they can follow.';
  return {cue:beat.cue+' '+lane,moves};
}
function controlCutoffEnabled(b) {
  return b.sixBeat===true && !b.tag && !b.drill && !b.mask && !b.rookie && !b.storySpot &&
    !b.interruptions && !b.liberty && !b.politics && !b.heelCut && !b.faceCoach && !b.heelLed &&
    !b.botchedSpot && !b.reelAgenda && !b.lastLocal && (b.format==null || b.format==='feature');
}
function canReadComeback(b) {
  return b.phase === 2 && hasPlannedCutoff(b) && !b.mask && !b.storySpot &&
    !heelMayCut(b) && !b.liberty && b.format !== 'timed' &&
    !['curfew','camera'].includes(b.production) && (b.ring !== 'soft' || b.checked);
}

// Only ordinary shared comebacks use these reads; story, training and specialist
// match calls keep their authored payoffs.
function hasPartnerRead(b) {
  return canReadComeback(b) && !b.drill && !b.tag && !b.rookie && !b.politics &&
    !b.interruptions && !b.botchedSpot && !b.reelAgenda && !b.faceCoach &&
    ['standard','feature',undefined,null].includes(b.format);
}
function comebackPartnerTell(b) {
  if (!hasPartnerRead(b)) return '';
  if (b.caller === 'bully' && b.trust < 4) return 'You whisper, “Slam?” He plants both boots. If you call it anyway, you’re doing the lifting yourself.';
  if (b.caller === 'showboat') return 'He turns to show off for the rail. You can take that opening, but he’ll know you went off his cue.';
  if (b.trust >= 3 && b.ring !== 'soft') return 'He leans in: “I’ll jump on your count.”';
  return 'You whisper, “Slam?” He doesn’t answer. A quick turnaround on your feet doesn’t need his help.';
}
function comebackLiftWear(b) {
  const helps = !b.drill && b.sixBeat && !b.tag && b.trust >=
    (hasPartnerRead(b) && b.caller === 'bully' ? 4 : 3) && b.ring !== 'soft';
  return helps ? 0 : hasPartnerRead(b) && b.caller === 'bully' ? 2 : 1;
}
function liftChallengePlan(b) {
  if (!hasPartnerRead(b) || b.wind < 3 || b.trust < 1) return null;
  const deadweight = comebackLiftWear(b) > 0;
  const windPenalty = b.wind < 5 ? 1 : 0;
  const sorePenalty = b.careerAccess?.condition < 65 ? 1 : 0;
  return {deadweight, taps:(deadweight ? 12 : 8)+windPenalty+sorePenalty, ms:2800};
}
function chainChallengePlan(b, move) {
  if (move==='skill-redirect') return b.caller==='bully' ? ['hold','turn'] : ['wrist','turn'];
  if (move==='skill-chain') return b.caller==='showboat' ? ['hold','turn','break'] : ['wrist','turn','break'];
  return null;
}
function opponentTell(b) {
  if (!b.sixBeat || b.tag || b.drill || b.mask || b.inRingInjury || b.politics ||
      b.reelAgenda || b.liberty || b.interruptions || b.botchedSpot || b.heelLed || b.faceCoach) return '';
  if (b.ringPersona==='shane' && b.phase===2 && !b.shaneCue && hasPartnerRead(b) && b.heat<5) return 'shane';
  if (b.ringPersona==='declan' && b.phase===1 && (!b.storySpot || b.storySpot==='ash') && b.heat<4) return 'declan';
  return '';
}
function liveOpponentTactics(b) {
  return b.liveRingTactics===true && usesRingTrades(b) &&
    !b.inRingInjury && !b.careerAccess?.restricted && !b.reboundRun &&
    b.controlLostAt==null && !b.recoverySpar;
}
function ropePressureOpponent(b) {return ['rocco','pressure'].includes(b.ringPersona);}
function pressureReply(b) {
  if (!liveOpponentTactics(b)) return '';
  if (b.ringPersona==='declan' && b.phase===1 && b.declanRepeat==='pending') return 'declan';
  if (ropePressureOpponent(b) && b.phase===2 && b.roccoCutRing==='pending') return 'rocco';
  if (b.ringPersona==='lucky' && !b.mask && b.phase===2 && b.format==='feature' && b.position!=='floor') return 'lucky';
  return '';
}
function pressureCalls(b) {
  const reply=pressureReply(b);
  if(reply==='declan') return [
    ['declan-break','Get to the rope and call the ref in'],
    ['declan-reverse','Turn it around before he gets the lift'],
    ['declan-give','Give him a second lift, then get out of there']
  ];
  if(reply==='rocco') return [
    ['rocco-switch','Slip past him while he blocks the rope'],
    ['rocco-talk','Stay put and call the short comeback'],
    ['rocco-stand','Stand your ground and take his best shot']
  ];
  if(reply==='lucky') return [
    ['lucky-cut-in','Catch Lucky while he argues with the ref'],
    ['lucky-join-in','Play along and let the ref get the laugh'],
    ['lucky-reset','Wait for him to finish and save your breath']
  ];
  return [];
}
function shaneLiveRead(b) {return liveOpponentTactics(b) && opponentTell(b)==='shane';}
function shaneCueReady(b) {return b.phase===2 && b.shaneCue==='offered' && liveOpponentTactics(b);}
const OPENING_THREAD={lock:'wrist',rush:'ropes',play:'crowd','fire-up-crowd':'crowd',trained:'wrist'};
function canSetMatchThread(b) {
  return b.payoffLoop===true && usesRingTrades(b) && !b.heelCut &&
    !b.careerAccess?.restricted && !b.inRingInjury && !b.lastLocal &&
    !b.trainingDebut && !b.reelPlan && !b.comebackRehearsed &&
    boutPhaseOrder(b).includes(2);
}
function inRingPayoff(b) {
  return canSetMatchThread(b) && b.phase===2 && !!b.matchThread && !b.reboundRun &&
    !b.comebackWaited && !b.storySpot && !b.cutoffState && b.controlLostAt==null &&
    !pressureReply(b) && !opponentTell(b) && !crowdRallyCue(b);
}
// Read the actual first two exchanges, not a hidden counter roll. Specific
// authored opponents, venue spots and injury choices still take precedence.
function comebackScouting(b) {
  if(!inRingPayoff(b) || !b.ringTrade || b.storyWrist || !groundedWrestlingCalls(b) ||
     ['camera','curfew'].includes(b.production))return '';
  if(b.caller==='bully' && (b.matchThread==='ropes' || b.ringTrade==='took'))return 'planted';
  if(b.caller==='veteran' && b.matchThread==='wrist')return 'wrist';
  if(b.caller==='showboat' && (b.matchThread==='crowd' || b.ringTrade==='took'))return 'pose';
  return '';
}
const SCOUTED_COMEBACKS=Object.freeze({
  planted:[
    ['payoff-go-behind','Feint the dropkick, go behind and take him down'],
    ['payoff-plant-go-home','Take the short match and keep the booked fall']
  ],
  wrist:[
    ['wrist-payoff-drag','Turn their reach into an arm drag'],
    ['wrist-payoff-ride','Ride the wrist and get a breath']
  ],
  pose:[
    ['payoff-cut-pose','Cut the pose short with a clothesline'],
    ['payoff-share-rail','Turn his pose into a call-and-response']
  ]
});
function matchThreadCue(b) {
  const read=comebackScouting(b);
  if(read==='planted')return 'He plants both boots and waits for you to run at him. Sell the same start and change direction, or save your body and bring it home.';
  if(read==='wrist')return 'He reaches for the wrist you started with. You can turn his reach into a takedown or stay with the hold and get some breath back.';
  if(read==='pose')return 'He turns his back and tries to lead the chant himself. Cut the pose off, or make the two of you the reason the crowd answers.';
  const response=b.ringTrade==='shared' ? 'You gave him his shot. Now he feeds you the opening. ' :
    b.ringTrade==='took' ? 'You stole his spot earlier. He’s keeping the next call close. ' :
    b.ringTrade==='paced' ? 'The break gave you room. He’s waiting to see what you call next. ' : '';
  return response+(({
    wrist:'He grabs your wrist again.',
    ropes:'He’s watching the ropes for another dropkick.',
    crowd:'The front row starts calling your name.'
  })[b.matchThread] || '');
}
function payoffRingCalls(b) {
  const read=comebackScouting(b);
  if(read)return [...SCOUTED_COMEBACKS[read],
    ['payoff-ground',read==='planted'?'Take the hold and keep the match going':'Keep it grounded and give the room a breath']];
  const headline={
    wrist:['payoff-wrist','Slip the wrist hold'],
    ropes:['payoff-ropes','Pay off the opening dropkick'],
    crowd:['payoff-crowd','Bring the front row in with you']
  }[b.matchThread];
  return [headline,['payoff-push',b.matchThread==='ropes'?'Wrong-foot him with a clothesline':'Take the big opening'],
    ['payoff-ground',b.ringTrade==='took'?'Give him the next call and reset':'Keep it on the mat']];
}
function crowdRallyCue(b) {
  return b.familyRail===true && hasRopeRun(b) && b.phase===2 && !b.careerAccess?.restricted &&
    !b.rallySpent && !b.comebackWaited && !b.reboundRun && !boutExchange(b) && b.heat>=2 && b.heat<=3;
}
function threatensBookedFinish(b) {
  return b.finishSwerve===true && b.phase===3 && !b.inRingInjury && (b.trust<3 || b.heat>=5);
}
function canCatchShowboat(b) {
  return !opponentTell(b) && hasPartnerRead(b) && b.caller==='showboat' && comebackCrowd(b)==='building';
}
// He'll share the camera only when he trusts the call and can hear it working.
function reelComebackRead(b) {
  if (b.phase!==2 || !b.reelAgenda || b.reelPlan!=='trade' || b.reelDelivered) return '';
  return b.reelRecall!=='threat' && b.trust>=2 && b.heat>=2 && b.wind>0 ? 'open' : 'stolen';
}
function reelSpotNeeds(b) {
  return [[b.heat,'Crowd'],[b.wind,'Stamina']].filter(([value])=>value<3).map(([value,label])=>label+' '+value+'/3');
}
function canReclaimReelSpot(b) { return reelSpotNeeds(b).length===0; }

function comebackCrowd(b) {
  return b.heat >= 4 ? 'ready' : b.heat >= 2 ? 'building' : 'quiet';
}

function practiceSite(b) {
  return b.drill ? (b.interruptions === 'shed' ? 'shed' : 'yard') : null;
}
const LAST_CALL = {
  lock:'You kept it in the hold.', rush:'You spent the breath on the opening.',
  sell:'You gave him the lead.', slam:'The lift landed.', 'missed-slam':'You couldn’t get him over.', flash:'You took the short one.',
  cutoff:'You fought for the quick one.', ropes:'You went to the ropes.',
  'skill-redirect':'You turned with the hold.', 'skill-chain':'You chained it without the lift.',
  'steady-comeback':'You took the comeback on your feet.', 'heel-call-big':'You gave them the big fall.',
  'heel-call-steady':'You gave them the clean opening.', audible:'You asked for the reset.'
};
function lastCallEcho(b) {
  const line = LAST_CALL[b.echoMove];
  return line ? line + ' ' : '';
}
// Shared wrestling styles, not shared sprites. The match resolver decides
// the effect; each presentation selects the actual billed wrestler's art.
const KICKOUT_PROFILES=Object.freeze({
  bushido:['technical','Bushido bridges a shoulder up and comes back to a knee.'],
  merc:['power','Merc throws the cover off and squares up in the middle.'],
  cal:['power','Cal powers through the cover and plants a boot under him.'],
  shane:['ropes','Shane slips a shoulder up and rolls toward the camera-side ropes.'],
  tex:['technical','Tex turns his hips, slips the hook and comes up low.'],
  cleric:['power','Cleric sits up through the cover and stares straight back.'],
  robby:['show','Robby gets a shoulder up, then points to the front row like he meant it.'],
  damian:['ropes','Damian twists free and slides toward the ropes.'],
  crimson:['technical','Crimson Star peels the hand off the hook and turns to one knee.'],
  nate:['technical','Nate pulls his leg free first, then follows with a shoulder.'],
  rocco:['power','Rocco shoves the cover off and comes up on one knee in the middle.'],
  lucky:['show','Lucky frees a shoulder and immediately wants to argue about the count.'],
  connor:['ropes','Connor slips out sideways and scoots toward the bottom rope.'],
  duke:['power','The Duke bridges you off and plants himself back in the middle.'],
  bull:['power','The Bull throws a shoulder up and braces to come straight back.'],
  accountant:['technical','The Accountant untangles the grip one wrist at a time.'],
  clean:['technical','Mister Clean tucks an elbow, frees the shoulder and rolls through.'],
  leroy:['ropes','Leroy squirms out and backs toward the ropes, shouting about a fast count.'],
  gabe:['technical','Gabe slips the hook and turns to a steady one-knee base.']
});
const KICKOUT_FALLBACKS=Object.freeze({
  neutral:['neutral','A shoulder comes up at two.'],
  power:['power','They power the shoulder up and get ready to come back.'],
  show:['show','They kick out, then appeal to the front row.']
});
function kickoutProfile(key, fallback='neutral', ropes=true) {
  const row=Object.hasOwn(KICKOUT_PROFILES,key)?KICKOUT_PROFILES[key]:KICKOUT_FALLBACKS[fallback]||KICKOUT_FALLBACKS.neutral;
  return row[0]==='ropes'&&!ropes ? {kind:'neutral',line:'They turn a shoulder and stay in the middle. There’s no rope escape.'} :
    {kind:row[0],line:row[1]};
}
function storyKickoutProfile(b) {
  const fallback=b.caller==='bully'?'power':b.caller==='showboat'?'show':'neutral';
  return kickoutProfile(b.kickoutOpponent || (b.opponentStyle==='venom'?'damian':b.opponentStyle==='declan'?'cleric':b.opponentStyle),fallback);
}
const KICKOUT_REPLIES = Object.freeze({
  power: {
    cue:'They power up and come straight back at you. Use the rush or tie them up before the finish.',
    moves:{
      'reply-power-drag':{label:'Turn their charge into an arm drag',wind:-1,crowd:2,motion:'strike',standout:true,
        text:'They rush straight in after the kick-out. You catch the arm and turn the charge into a throw. They take a moment on the mat before getting up for the finish.'},
      'reply-power-headlock':{label:'Catch their rush in a wristlock',wind:1,trust:1,crowd:-1,
        text:'You catch them on the way in and slow them down with a wristlock. You both get a breath. The room eases back as you agree the finish.'}
    }
  },
  technical: {
    cue:'They peel your hands apart and come back up low. Follow them into another hold or change the pace.',
    moves:{
      'reply-tech-hammer':{label:'Follow the roll into a hammerlock',wind:1,trust:1,
        text:'You follow the shoulder roll and turn their wrist back into a hammerlock. You get a breath without breaking the exchange. They give you the nod for the finish.'},
      'reply-tech-line':{label:'Catch them rising with a short clothesline',wind:-1,crowd:2,trust:-1,motion:'strike',standout:true,
        text:'They reach for another grip. You change levels and take the clothesline as they rise. It wakes the room up, but you cut across the call they had ready.'}
    }
  },
  show: {
    cue:'They use the kick-out to play to the front row. Cut the pose short or use it to get your breath.',
    moves:{
      'reply-show-line':{label:'Catch the pose with a clothesline',wind:-1,crowd:2,trust:-1,motion:'strike',standout:true,
        text:'They turn to complain about the count. You step into the space they left and take them over with a clothesline. The people they were playing to get right back up.'},
      'reply-show-wrist':{label:'Let them pose, then take the wrist',wind:2,trust:1,crowd:-1,
        text:'You let them have their moment and take the wrist when they turn back. Your breath comes back. They give you a clear cue while the front row quiets.'}
    }
  },
  ropes: {
    cue:'They roll to the bottom rope after two. Clear the ropes before trying to finish.',
    moves:{
      'reply-rope-drag':{label:'Arm drag them away from the ropes',wind:-1,crowd:1,trust:1,motion:'strike',
        text:'They use the rope to pull themselves up. You catch the arm as they let go and bring them down in the middle. The ref has room for the finish now.'},
      'reply-rope-circle':{label:'Give the clean break and tie up in centre',wind:1,crowd:-1,
        text:'You let the referee make the break. They step out to meet you in a new lock-up. You get one breath and the next cover is clear of the ropes.'}
    }
  }
});
function activeKickoutReply(b) {
  return b.phase===3 && !b.inRingInjury && b.controlLostAt==null && Object.hasOwn(KICKOUT_REPLIES,b.kickoutReply)
    ? KICKOUT_REPLIES[b.kickoutReply] : null;
}
function hasKickoutReply(b,kind) {
  return Object.hasOwn(KICKOUT_REPLIES,kind) && b.sixBeat && usesRingTrades(b) &&
    !b.reelPlan && !b.awardCard && !b.lastLocal && !b.restricted && !b.careerAccess?.restricted &&
    !['curfew','camera'].includes(b.production) && ['win','loss'].includes(b.finish) &&
    [2,4].includes(b.phase) && !b.inRingInjury;
}
function kickoutReplyRows(b) {
  const plan=activeKickoutReply(b);
  if(!plan)return [];
  return Object.entries(plan.moves).filter(([key,m])=>{
    // Don't leave a cost for nothing when the room or both recovery meters
    // are already full. The regular booked finish stays on the board.
    if(key==='reply-rope-circle')return true;
    if(m.wind<0)return b.kickoutReply==='ropes' || b.heat<6 || m.standout&&!b.comebackStandout;
    return b.wind<6 || m.trust>0 && b.trust<4;
  }).map(([key,m])=>[key,m.label]);
}
// A good timed kick-out earns an opening, not a different booked winner.
function kickoutScrambleMatch(b) {
  return b.sixBeat && b.format==='feature' && usesRingTrades(b) && !b.mask &&
    !b.inRingInjury && !b.careerAccess?.restricted && !b.restricted &&
    !b.awardCard && !b.lastLocal && !b.finishSwerve && !b.reelPlan &&
    !['curfew','camera'].includes(b.production) && ['win','loss'].includes(b.finish);
}
function balanceNearFall(b) {
  return b.sixBeat && b.phase===4 && b.format==='feature' && usesRingTrades(b) &&
    !b.mask && !b.restricted && !b.careerAccess?.restricted && !b.inRingInjury &&
    !b.redgumPilot && !b.trainingDebut && !b.awardCard && !b.lastLocal && !b.reelPlan;
}
function canEarnKickoutScramble(b) {
  return b.phase===4 && kickoutScrambleMatch(b) && b.wind>=2 && b.trust>0 &&
    b.controlLostAt==null && !nearRopes(b);
}
function kickoutScrambleCalls(b) {
  if(b.phase!==3 || !b.kickoutScramble || !kickoutScrambleMatch(b))return [];
  return [
    ...(b.wind>=1 && (b.finish==='win'||b.heat<6||!b.comebackStandout)
      ? [['scramble-cradle',b.finish==='win'?'Roll through into the winning cradle':'Roll through for a surprise two-count']] : []),
    ...(b.wind<6 || b.trust<4 ? [['scramble-wrist','Come up holding the wrist']] : [])
  ];
}
function applyStoryKickout(b) {
  const {kind,line}=storyKickoutProfile(b);
  if(kind==='ropes')b.position='ropes';
  else b.position='centre';
  if(kind==='power' && b.wind>0)b.wind--;
  if(kind==='technical')b.trust++;
  if(kind==='show')b.heat++;
  if(hasKickoutReply(b,kind))b.kickoutReply=kind;
  const close={ropes:' Bring them back to the middle before the finish.',power:' The shove takes an extra breath if you have one left.',
    technical:' They give you the next call clean.',show:' The front row gives them an answer.',neutral:''};
  return {kind,line:line+close[kind]};
}
const GROUND_DROP_CALLS = {
  'ground-elbow-drop':'Elbow drop',
  'ground-leg-drop':'Leg drop',
  'ground-wrist-ride':'Keep the wrist as he gets up',
  'ground-back-off':'Let him get up',
  'ground-press-cover':'Float into a quick cover',
  'ground-centre-cover':'Pull him off the ropes and cover'
};
function groundDropWindow(b) { return b.groundDrop==='open' && !b.inRingInjury; }
function canOpenGroundDrop(b,move,motion) {
  return b.groundDropEnabled && !b.groundDrop && !b.drill && !b.tag && !b.mask && !b.heelLed &&
    !b.storySpot && !b.carny && !b.interruptions && !b.reelPlan && !b.liberty && !b.inRingInjury &&
    b.bushidoGear!==false && !b.restricted && !b.careerAccess?.restricted && !['timed','rumble'].includes(b.format) &&
    (b.phase===0 && move==='rush' && motion==='strike' ||
      b.phase===2 && ((move==='slam'||move==='suplex'&&b.wind>=1)&&motion==='slam' ||
        ['body-rebound','rebound-clothesline','rebound-dropkick','payoff-ropes','payoff-push','payoff-go-behind','payoff-cut-pose','wrist-payoff-drag','earned-bait-drag','earned-rail-clothesline'].includes(move)&&motion==='strike' ||
        move==='earned-wrist-suplex' && motion==='slam' && b.wind>=1));
}
function boutCue(b) {
  const earned=earnedComeback(b);
  if(earned && !earnedComebackReasons(b,earned.key).length)return earned.cue;
  const rhythm=bellRhythm(b);
  if(rhythm && !b.last)return b.phase===0?rhythm.cue:rhythm.response;
  if(groundDropWindow(b)) return nearRopes(b)
    ? 'He’s down by the ropes. Pull him clear for a cover, stay on his wrist, or give him space and get your breath back.'
    : 'He’s down in the middle. Press the opening, keep control of his wrist, or give him space and get your breath back.';
  if(kickoutScrambleCalls(b).length)
    return 'You’re out before three and still have the arm. Roll straight through, take the wrist, or call your planned finish.';
  const follow=activeKickoutReply(b);
  if(follow && kickoutReplyRows(b).length)return follow.cue;
  if(earlyYardDrill(b))return yardDrillTip(b);
  if (b.reboundRun==='incoming' && !b.last) return b.trust>=3
    ? 'He pushes off the far ropes. Catch him in a hold, meet him with a clothesline, or spend more breath on a dropkick.'
    : 'He comes back at a different pace than you called. Keep your feet and bring the run under control.';
  if (kickIncidentMatch(b)) return ({
    0:'He’s a lot bigger up close. Keep the opening clear for the audience and for each other.',
    1:'The timekeeper glances at the running order. You’ve got time for one more exchange before the finish.',
    3:'He gives you the agreed cue. Keep the finish you talked through before doors.'
  })[b.phase];
  if (warRookieMatch(b)) return {
    0:'The crowd knows your name. Nate has to give them a reason to learn his.',
    1:b.heat>=3 ? 'The clapping starts on his side of the ring. He looks to you for the nod.' : 'The room goes quiet on Nate’s first try. He looks at you. He’s waiting for the cue, not for you to take over.',
    3:'You’ve given them a reason to watch him. Leave Nate the last opening and take the agreed pin.'
  }[b.phase];
  if (daybreakShowdown(b) && b.phase===2)
    return b.heat>=4 ? 'Leroy grabs a quick cover near the ropes to get his mates back on his side. They start counting before the ref touches the mat.'
      : 'Leroy pulls you into a cover near the ropes, then looks at his mates to see if they’re watching. Kick out late for the crowd, or take the rope and save your breath.';
  if (b.tag) return tagCue(b);
  if (threatensBookedFinish(b)) return 'He was meant to take your cover. He pulls you in for his instead. “I’m not losing to you.” The referee is moving into position.';
  if (pressureReply(b)==='declan') return 'Declan reaches for another lift before you can get to your feet. He’s not waiting for the call this time. The bottom rope is close enough for the ref to see.';
  if (pressureReply(b)==='rocco') return (b.ringPersona==='rocco'?'Rocco':'He')+' remembers where you went to catch your breath. He blocks your route to the rope. Centre ring is open behind him.';
  if (pressureReply(b)==='lucky') return 'Lucky turns his back and begs the ref to disqualify you for a hold he asked for. The ref is already looking to the crowd for a ruling.';
  if (storyWristCalls(b).length) return 'He reaches for the wrist you just freed. Use that reach for an arm drag or keep it on the mat for a breath.';
  if (inRingPayoff(b)) return matchThreadCue(b);
  if (opponentTell(b)==='declan') return 'The claps die out. Declan reaches for the same big finish again. He’s looking at the front row, not at you.';
  if (shaneCueReady(b)) return 'The pose is over. Shane finally turns in and gives you the opening. Take it, or keep your feet and save your breath.';
  if (opponentTell(b)==='shane') return 'Shane cups a hand to his ear and turns his back. He’s waiting for his own cheer instead of watching for your comeback.';
  if (b.format === 'rumble') {
    if (b.phase === 0) return 'The bell goes and two of them start calling their own spots. Yours was meant to be next. Nobody is looking at you.';
    if (b.phase === 1) return 'He throws a forearm that was never agreed. It lands behind the ear. The ref is watching the pair who are still talking about their finish.';
    return 'The ref wants bodies out. The one who threw the shot is posing on the middle rope. Your shine already happened to somebody else.';
  }
  if (partyBooking(b)) return b.phase === 0
    ? 'The bell is a kid with a saucepan. Twenty children sit on the grass in party hats, and the birthday kid is right at the front. Give them a match they can follow.'
    : b.partyOpenedWithKid ? 'The birthday kid has had his big moment. His friends are still chanting. You can work with that without asking him to come up again.'
      : partyKidReady(b) ? 'The birthday kid is up on his knees, fists ready. Your opponent catches your eye and nods towards him. The uncle is yelling for a big bump from the plastic chairs.'
      : 'The kids are still deciding whether this is scary or funny. The birthday kid is holding his mum’s hand. The uncle is yelling for a big bump from the plastic chairs.';
  if (b.liberty && b.phase === 1 && !b.libertyDealt) return 'He was meant to step into your next move. Instead he throws a forearm you never agreed to, and it lands for real. He wants the moment. He watches to see whether you’ll let it go.';
  const exchange = boutExchange(b);
  if (exchange) return exchange.cue;
  if (b.interruptions === 'shed') {
    if (b.phase === 0) return 'The air in the shed hasn’t moved since warm-up. Your partner wipes his face and tells you he’s ready. The owners watch from the corner.';
    if (b.phase === 1) return 'Their dog hops in while your partner’s still selling on the mat and tries to mount him. He puts a hand up. The owners are laughing too hard to call the dog out.';
    if (b.phase === 2) return 'Someone watching steps away from the turnbuckle to lean on the ropes. You’re already running them when the rope snaps back and knocks him off his feet. The trainer yells at you to look where you’re going.';
    return 'The spectator’s back on a chair and the dog is out behind the roller door. Your partner asks if you can go straight to the pin.';
  }
  if (b.interruptions === 'public' && b.phase === 1) {
    return 'A bloke with a plastic cup pushes past the barrier and gets one leg onto the apron. The event steward is still making their way through the crowd. Marlowe’s camera is pointed straight at you.';
  }
  if (practiceSite(b) === 'yard') {
    if (b.phase === 0) return 'Crimson Star stands with the trainees by the apron. Your partner puts his hands up. Show them who they’d want to get behind in a real match.';
    if (b.phase === 1) return 'Your partner takes over. Crimson Star stays quiet. Give the trainees a chance to see what you’re trying to get out of.';
    if (b.phase === 2) return 'The trainees can see you getting one foot under you. Listen for your partner’s cue before you take over.';
    if (b.phase === 3) return 'Your partner starts to set his feet for the pin you agreed to give him. Crimson Star watches to see whether you can get there together.';
  }
  if (b.phase === 0 && b.production === 'local') return 'The room knows him from his Saturday job. His corner is already heckling you. You can give them somebody to boo.';
  if (b.phase === 0 && b.trainingDebut) return b.format==='sprint'
    ? 'The regular’s mates are already calling his name. You’ve got two minutes to get the front row looking your way before you give him the pin.'
    : 'Your name’s on the board. A few people look up when it’s called. Give them something to remember before the regular takes the booked pin.';
  if (b.phase === 0 && b.format === 'sprint' && b.production === 'camera') return shortMatchPsychology(b) ? 'The camera is on the lit corner. Keep the opening tight so the comeback has time to read.' : 'The camera is on the lit corner and the ref wants you home after the next two exchanges. The operator points at the mark he wants you to hit.';
  if (b.phase === 0 && b.format === 'sprint') return shortMatchPsychology(b) ? 'The ref taps his wrist. Establish the pace; you can’t afford a long opening.' : 'The ref taps his wrist before the bell. You have room to open and give them one turn before the finish.';
  if (b.phase === 0 && b.ring === 'cold') return 'People at the back are still walking past. The front row are waiting for someone to tell them who to get behind.';
  if (b.phase === 0) return lastCallEcho(b) + 'The bell goes. You have a few seconds to show the front row who they should get behind.';
  if (b.phase === 1 && b.botchedSpot) return 'Cal misses his cue, waves you back, and misses it again. He mutters, “Again,” and pulls you back into the same hold. Somebody in the front row asks if this is a rehearsal.';
  if (b.phase === 1 && b.ring === 'tight' && b.caller === 'bully') return b.checked
    ? 'He crowds you into the corner again. You know which rope the ref can see. Your hand is just in reach.'
    : 'He crowds you into the corner. The rope’s high and his body blocks the ref’s view. He points down at the mat for you to take the bump.';
  if (b.phase === 1 && b.trainingDebut && b.format==='sprint')
    return 'The regular catches your wrist and quietly says, “Give me one, then make them think you’ve got me.” You’ve got one short comeback before the pin.';
  if (b.phase === 1 && b.format === 'sprint' && !shortMatchPsychology(b)) return nearRopes(b)
    ? 'He’s still backed up against the ropes. You can use the rebound, walk the action back in, or let him take over for a beat.'
    : 'He gets close enough to whisper, “One more.” Then the ref wants you both ready for the pin.';
  if (b.phase === 1 && b.rookie) return 'Nate stops to put his feet in the right place. He’s waiting for you to give him the opening for his first proper bump.';
  if (b.phase === 1) {
    const strike=calledVeteranStrike(b);
    return lastCallEcho(b) + (strike
      ? 'He whispers “feed me”. He wants you to step in for his '+strike+'. Take the fall and give the crowd a second to react.'
      : BOUT_CALLERS[b.caller].cue);
  }
  if (b.phase === 2) {
    const reelRead = reelComebackRead(b);
    if (reelRead==='open') return 'He gets his shot, turns off the camera and murmurs, “Yours.” The front row is ready for you.';
    if (reelRead==='stolen') return 'He gets his shot, then turns back to the lens instead of giving you your cue. '+(canReclaimReelSpot(b)
      ? 'The front row is with you. You can take a short comeback without waiting for him.'
      : 'You don’t have the crowd and the breath to take the opening from him. Keep the finish simple.');
    if (b.production === 'curfew') return 'The timekeeper holds up one finger, then points at the door. The venue wants the finish now.';
    if (b.production === 'camera') return 'The camera operator has the corner shot lined up. Your opponent checks over his shoulder to see if you’ll take them towards it.';
    if (b.ring === 'soft' && !b.checked) return 'He offers to go up for the slam, but the canvas sinks under your lead boot. You can still take the wrist and stay on your feet.';
    if (canReadComeback(b)) {
      const room = {
        quiet: 'A few people are watching but nobody’s calling for you. Give them something small to get behind.',
        building: 'Two kids are clapping and a few more are picking it up. One beat might be enough for the whole row.',
        ready: 'The front row is already cheering for you. Your opponent nods to tell you it’s time to fight back. If you wait, that reaction can fade.'
      }[comebackCrowd(b)];
      const tell = comebackPartnerTell(b);
      return room + (tell ? ' '+tell : '') + (b.wind < 3 ? ' Your legs feel heavy. You don’t need a lift to turn this around.' : '');
    }
    if (b.wind < 3) return 'You can get to your feet, but your legs feel heavy. He gives you space to call the comeback.';
    if (b.heat < 3) return 'They’re watching, but nobody’s making noise yet. He holds out a wrist and waits for your call.';
    return lastCallEcho(b) + 'People are stomping the floor. He leaves a gap for your comeback.';
  }
  if (b.phase === 4) {
    if (b.wind < 2 || !b.trust) return 'You can see him looking towards the ref. You’re both a step late. There’s time to call the finish early if you need it.';
    if (b.rookie) return 'Nate starts to reach for a cover and looks up to check with you. You can give him a believable two count before you take it home.';
    return 'The front row is leaning in. Your opponent raises two fingers to check whether you still want the near fall.';
  }
  if (b.phase === 3 && b.format !== 'timed' && nearRopes(b)) {
    return 'You’re still close to the ropes. Move to the centre to give the ref room for the booked finish.';
  }
  if (b.format === 'timed') return 'The timekeeper reaches for the hammer. The ref holds up an open hand. You’ve both got seconds before the bell.';
  if (!b.trust) return 'The ref says “go home.” Your opponent won’t meet your eye. His grip tightens.';
  return lastCallEcho(b) + (b.finish === 'win'
    ? 'The ref says “go home.” Your opponent gives you the nod for the cover.'
    : 'The ref says “go home.” Your opponent gives you the nod for his pin.');
}

function resetStaminaGain(b) { return Math.min(2, 6 - b.wind); }

function hasRopeRun(b) {
  return b.ropeRunEnabled===true && b.sixBeat && !b.tag && !b.drill && !b.mask && !b.rookie &&
    !b.storySpot && !b.awardCard && !b.politics && !b.reelAgenda && !b.reelPlan &&
    !b.botchedSpot && !b.liberty && !b.interruptions && !b.carny && !b.lastLocal &&
    !b.heelLed && !b.faceCoach && !b.heelCut && !b.inRingInjury &&
    !['sprint','rumble','timed'].includes(b.format) && b.production!=='curfew';
}
function ropeRunReplyOptions(b,{includeLocked=false}={}) {
  const opts=[['rebound-catch','Catch him in a hold'],['rebound-clothesline','Meet him with a clothesline'],['rebound-dropkick','Meet him with a dropkick']];
  const entries=opts.map(([key,label])=>[key,label,matchMoveRequirements(b,key)]);
  return includeLocked?entries:entries.filter(row=>row[2].length===0).map(([key,label])=>[key,label]);
}
function canCallAudible(b) {
  return !b.tag && !b.drill && !b.storySpot && !b.botchedSpot && !b.interruptions && b.format !== 'rumble'
    && !b.audibleUsed && !(b.liberty && b.phase === 1 && !b.libertyDealt) && !heelMayCut(b) && (b.phase === 1 || b.phase === 2)
    && (nearRopes(b) || b.wind <= 2 || b.trust <= 1);
}

const MATCH_STAT_THRESHOLDS = Object.freeze({ crowd:15, rep:22, body:72, lift:56, jump:38 });
const FEATURE_THRESHOLDS = Object.freeze({ crowd:24, rep:36, skill:8, heat:5, trust:3 });
function matchStatAccess({ crowd, rep, body, restricted = false }) {
  return {
    crowd:crowd >= MATCH_STAT_THRESHOLDS.crowd,
    rep:rep >= MATCH_STAT_THRESHOLDS.rep,
    body:body >= MATCH_STAT_THRESHOLDS.body && !restricted,
    condition:boutLimit(Math.floor(body),100), restricted
  };
}

function matchStatOptions(b) {
  if (!b.careerAccess || !hasPlannedCutoff(b) || b.drill || b.mask || b.rookie || b.politics || b.liberty) return [];
  const choices = [];
  if (b.phase === 0 && b.heat < 5 && ['feature',null,undefined].includes(b.format) && !b.carny)
    choices.push(['known-chant','Start the chant they know you for']);
  if (b.phase === 6 && b.trust < 4) choices.push(['rep-cue','Take the cutoff and ask him for a clear cue']);
  if (b.phase === 2 && b.cutoffState === 'cut' && heelMayCut(b))
    choices.push(['rep-opening','Use your standing to ask for the comeback you agreed']);
  if (canReadComeback(b))
    choices.push(['body-rebound','Spring up into a jumping side kick']);
  return choices;
}

function canUseScoutedRead(b) {
  return b.sixBeat && b.scouted && b.phase===1 && !b.tag && !b.drill && !b.mask && !b.politics
    && !b.rookie && !b.botchedSpot && !b.interruptions && !b.storySpot && (!b.liberty || b.libertyDealt)
    && ['veteran','bully','showboat'].includes(b.caller);
}
function scoutedReadLabel(b) {
  return {veteran:'Give him the '+(calledVeteranStrike(b)||'forearm')+' you spotted',bully:'Get a boot to the rope before he crowds you',showboat:'Catch him turning to the front row'}[b.caller];
}
// Keep the booked result separate from the wrestler's choice of finish.
const CIRCUIT_CLOSERS = Object.freeze({
  original:'Snap suplex',nate:'Hip toss',cal:'Scoop slam',venom:'Snap suplex',
  shane:'Turning slam',tex:'Power slam',rocco:'Power slam',lucky:'Body slam',
  connor:'Sidewalk slam',bull:'Snap suplex',duke:'Heavy body slam',
  accountant:'Turning hip throw',clean:'Scoop slam',robby:'Signature cradle',crimson:'Signature cradle'
});
function ordinarySignatureFinish(b) {
  return b.phase===3 && b.sixBeat && !b.tag && !b.drill && !b.storySpot && !b.politics && !b.awardCard &&
    !b.lastLocal && !b.interruptions && !b.faceCoach && b.agreed!==false && ['win','loss'].includes(b.finish) &&
    !['timed','rumble'].includes(b.format);
}
function bushidoHeelKickCall(b) {
  return ordinarySignatureFinish(b) && b.finish==='win' && !b.mask && !b.heelLed &&
    (!b.carny || b.carny==='party') && b.bushidoGear!==false &&
    (!b.circuitSignature || b.circuitSignature==='bushido') && !boutExchange(b);
}
function mercChokeslamCall(b) {
  return b.finish==='win' && !b.carny && (b.circuitSignature==='merc' && ordinarySignatureFinish(b) ||
    b.phase===3 && b.mask && !b.tag && !b.drill && !b.storySpot && !b.politics && b.agreed!==false &&
      !['timed','rumble'].includes(b.format));
}
function careerSignatureRow(b) {
  if(bushidoHeelKickCall(b))return ['bushido-360','Finisher: 360° flying heel kick into the pin'];
  if(mercChokeslamCall(b))return ['merc-chokeslam','Finisher: Chokeslam into the pin'];
  if(!ordinarySignatureFinish(b) || b.carny || b.heelLed || boutExchange(b))return null;
  const gear=b.circuitSignature || (b.mask?'merc':b.bushidoGear===false?'':'bushido');
  if(gear==='bushido'||gear==='merc')
    return b.finish==='loss' && !b.signatureTwo ?
      [gear==='merc'?'merc-slam-two':'bushido-kick-two', (gear==='merc'?'Finisher: Chokeslam':'Finisher: 360° flying heel kick')+' for two'] : null;
  if(!Object.hasOwn(CIRCUIT_CLOSERS,gear) || b.signatureTwo)return null;
  return ['roster-signature','Finisher: '+CIRCUIT_CLOSERS[gear]+(b.finish==='win'?' into the pin':' for two')];
}
function canSimplifySingles(b) {
  return b.phase===3 && !b.tag && !b.drill && !b.politics
    && !['timed','rumble'].includes(b.format) && (!b.storySpot || b.storySpot==='daybreakDebut') && !nearRopes(b)
    && !b.heelLed && !b.faceCoach;
}
function bookedCoverLoad(b) {
  if (b.drill || !bookedFinishReady(b)) return {wear:0,site:null};
  const worn = b.careerAccess?.restricted || b.careerAccess?.condition < 30 || b.wind <= 1;
  return {wear:worn && b.flare ? 3 : 2,site:worn && b.flare ? b.flare : null};
}
// Authored branches can charge more. This only fills the missing contact
// cost on ordinary moves; a break, crowd beat or partner taking the fall
// does not spend the player's Body.
function matchBodyBill(b,{overbooked=false,result=null}={}) {
  const base=b.drill || b.storySpot==='recoveryHeel' ? 0 : 2;
  return base + (b.wear||0) + (overbooked?6:0) + (b.conditioningSlip && !b.drill && !result?.method ? 1 : 0);
}
function minimumContactWear(b,move,motion,result,playerLegal) {
  if (b.drill || b.storySpot==='recoveryHeel' || result?.method === 'medical') return 0;
  if (['safe-singles','crowd-cover','injury-adjust','heel-finish-simple','pair-simple','return-cover','bell-hold','bell-countdown'].includes(move)) return 0;
  if (b.tag) {
    if (move==='pair-finish' && playerLegal) return result?.fumbled ? 2 : 1;
    if (!playerLegal && !['pair-rush','pair-blind','extra-finish'].includes(move)) return 0;
  }
  if (['rehearsed-comeback','skill-chain','body-rebound','expo-crossbody','rush'].includes(move) && motion==='strike')
    return ['body-rebound','expo-crossbody','rush'].includes(move) ? 2 : 1;
  if (motion==='slam' || motion==='bump') return 1;
  // Giving the near fall means taking the bump. Taking the ordinary
  // cover instead costs more breath, but not a fall of your own.
  if (motion==='near-you' || motion==='near-opp')
    return ['pair-near-save','ground-press-cover','ground-centre-cover','quick-cradle','signature-cover-two','scramble-cradle','bell-wrist-two'].includes(move) || move==='take-two' && motion==='near-opp' && !b.tag ? 0 : 1;
  if (['turn-counter','cutoff','frame','heel-cutoff'].includes(move) && motion==='strike') return 1;
  return 0;
}
function canGiveCalHisFullSpot(b) {
  return b.wind >= 2 && (b.rehearsed || b.trust >= 3);
}
const RING_SKILL = { redirect:8, chain:18 };
function skillMoves(b) {
  if (!b.sixBeat || b.tag || b.drill || b.mask || b.heelLed || b.faceCoach || b.interruptions ||
      b.storySpot || b.politics || b.liberty || b.botchedSpot || b.reelAgenda || b.rookie ||
      ['rumble','sprint','timed'].includes(b.format)) return [];
  if (b.phase === 1)
    return [['skill-redirect','Redirect the hold and let him keep control']];
  if (canReadComeback(b))
    return [['skill-chain','Chain the wrist escape into a comeback']];
  return [];
}
// Apply the same gate to the buttons, number shortcuts and move resolver.
const REGIONAL_MOVES = Object.freeze({
  'expo-crossbody':'knee','merc-powerbomb':'back','merc-chokeslam':'back','bushido-360':'hamstring','merc-slam-two':'back','bushido-kick-two':'hamstring','roster-signature':'back',
  'eat-stiff':'head', 'fire-stiff':'head', 'cover-up':'head',
  'give-ash-finisher':'neck', 'retry-spot':'neck',
  rush:'knee', 'turn-counter':'knee', 'payoff-ropes':'knee','payoff-push':'knee',
  'body-rebound':'hamstring','rebound-dropkick':'knee','rehearsed-comeback':'hamstring',flash:'hamstring','npc-receive-slam':'back',
  slam:'shoulder','extra-finish':'groin','party-big-bump':'tailbone'
});
const PROTECT_ON_MOVE = Object.freeze({
  rush:['knee'], 'turn-counter':['knee'], 'body-rebound':['knee','hamstring','groin'],
  'bushido-360':['knee','hamstring','groin'], 'rebound-dropkick':['knee','hamstring'],
  'rehearsed-comeback':['hamstring'], slam:['neck','shoulder','groin'],
  suplex:['neck','shoulder','back'], 'extra-finish':['neck','shoulder','groin']
});
const REGION_LABEL = {head:'Head',nose:'Nose',neck:'Neck',shoulder:'Shoulder',elbow:'Elbow',back:'Back',
  tailbone:'Tailbone',knee:'Knee',hamstring:'Hamstring',groin:'Groin'};
function regionalMoveLoad(b,move,{windBefore,wearBefore,motion,delivery}) {
  const site=REGIONAL_MOVES[move];
  if (!site || !b.sixBeat || b.drill || b.tag) return null;
  if (move==='eat-stiff' && delivery?.kind==='tuck' && ['hit','perfect'].includes(delivery.quality)) return b.libertyDealt ? {site,load:1} : null;
  if (move==='eat-stiff' || move==='fire-stiff') return b.libertyDealt ? {site,load:3} : null;
  if (move==='cover-up' && b.format==='rumble') return {site,load:2};
  if (move==='give-ash-finisher' && (b.storySpot==='ash'||b.interruptions==='ash')) return {site,load:3};
  if (move==='merc-chokeslam' || move==='merc-slam-two') return {site,load:1};
  if (move==='bushido-360' || move==='bushido-kick-two') return {site,load:delivery?.kind==='heel360' && ['early','late','miss'].includes(delivery.quality)?2:1};
  if (move==='retry-spot') return motion==='bump' && !b.fullSpotSaved ? {site,load:2} : null;
  if (move==='party-big-bump') return b.partyRough ? {site,load:2} : null;
  if (move==='flash' && b.phase!==2) return null;
  if (b.wind<0) return null; // Overreach resolves its own roll and location.
  const poorLanding=motion==='bump' && b.wear>wearBefore;
  const failedLift=move==='slam' && delivery?.kind==='lift' && delivery.quality==='late';
  if (poorLanding && move==='npc-receive-slam') {
    const plan=incomingSlamPlan(b);
    return {site:plan.site,load:plan.load};
  }
  if (poorLanding || failedLift) return {site,load:2};
  return b.wind<windBefore && (b.wind===0 || (b.regional?.[site]||0)>=2) ? {site,load:1} : null;
}
// Match roster art by its actual portrait so tags and reused names don't
// borrow the other wrestler's strike, slam or cover.
const NPC_RING_STYLES = Object.freeze({
  lucky:{file:'bcw-thumbs.png',strike:'chest chop',word:'CHOP!',slam:'body slam'},
  rocco:{file:'bcw-brace.png',strike:'short clothesline',word:'WHAM!',slam:'power slam'},
  tex:{file:'tex-ready.png',strike:'short forearm',word:'WHAP!',slam:'body slam'},
  shane:{file:'shane-ring.png',strike:'spinning back elbow',word:'CLACK!',slam:'turning slam'},
  cal:{file:'cal-ready.png',strike:'shoulder block',word:'THUD!',slam:'scoop slam'},
  venom:{file:'mismatched-punk.png',strike:'knee lift',word:'POP!',slam:'quick scoop slam',contactY:85},
  nate:{file:'nate-ready.png',strike:'uppercut',word:'KRAK!',slam:'hip toss',contactY:59,cover:'lateral'},
  connor:{file:'connor-ring.png',strike:'discus clothesline',word:'WHAM!',slam:'sidewalk slam',contactY:51},
  bull:{file:'arrogant-red-white.png',strike:'short kick',word:'THWACK!',slam:'snap slam',contactY:78,cover:'quick'},
  duke:{file:'bcw-scarred.png',strike:'heavy forearm',word:'THUD!',slam:'heavy body slam',contactY:49,cover:'heavy'},
  accountant:{file:'royal-purple.png',strike:'palm strike',word:'SMACK!',slam:'turning hip throw',contactY:62},
  clean:{file:'k-crouch.png',strike:'low chop',word:'CHOP!',slam:'scoop slam',contactY:93},
  declan:{file:'declan-ready.webp',strike:'open-hand chop',word:'CHOP!',slam:'big slam',contactY:73},
  gabe:{file:'gabe-ready.webp',strike:'short forearm',word:'WHAP!',slam:'body slam',contactY:67}
});
function npcStyleForStance(path) {
  return Object.keys(NPC_RING_STYLES).find(k=>'assets/wrestlers/'+NPC_RING_STYLES[k].file===path) || '';
}
function npcStrikeSpot(b) {
  return b.phase===1 && NPC_RING_STYLES[b.opponentStyle] && b.format!=='rumble' &&
    !b.tag && !b.drill && !b.heelLed && !b.heelCharacter && !b.rookie && !b.faceCoach &&
    !b.storySpot && !b.liberty && !b.interruptions && !b.botchedSpot && !b.reelAgenda && !b.carny;
}
function calledVeteranStrike(b) {
  return b.caller==='veteran' && npcStrikeSpot(b) ? NPC_RING_STYLES[b.opponentStyle].strike : '';
}
function npcHeatSpot(b) {
  return npcStrikeSpot(b) && b.sixBeat && b.format==='feature' && !b.politics && b.production!=='curfew';
}
// These are ring trades, not new timing trials. The booker still owns the
// finish, and the same resolver provides both the preview and the outcome.
const INCOMING_SLAMS=Object.freeze({
  duke:{needWind:3,needTrust:2,bodyExtra:4,wind:2,crowd:4,wear:3,trust:0,site:'back',load:3},
  nate:{needWind:1,needTrust:1,bodyExtra:-8,wind:0,crowd:1,wear:1,trust:1,site:'tailbone',load:1},
  usual:{needWind:2,needTrust:2,bodyExtra:0,wind:1,crowd:3,wear:2,trust:0,site:'back',load:2}
});
function incomingSlamPlan(b) { return INCOMING_SLAMS[b.opponentStyle] || INCOMING_SLAMS.usual; }
function isBraydenCutoff(b,move) { return b.opponentStyle==='bull' && npcStrikeSpot(b) && ['sell','turn-sell'].includes(move); }

function currentRingBody(b) {
  return Number.isInteger(b.careerAccess?.condition) ? Math.max(0,b.careerAccess.condition-(b.wear||0)) : null;
}

function matchMoveRequirements(b, key) {
  if(earnedComeback(b)?.key===key)return earnedComebackReasons(b,key);
  const a = b.careerAccess, ready = currentRingBody(b);
  const missing = [];
  if (b.sixBeat && !b.tag && !b.drill && !b.mask && !b.storySpot) {
    for(const site of PROTECT_ON_MOVE[key]||[]) {
      const load=Math.min(12,(b.regional?.[site]||0)+(b.strain?.[site]||0));
      if(load>=5) missing.push(REGION_LABEL[site]+' strain '+load+'/12 · let it settle below 5');
    }
  }
  const trust = n => { if (b.trust < n) missing.push('Trust '+b.trust+'/'+n); };
  const wind = n => { if (b.wind < n) missing.push('Stamina '+b.wind+'/'+n); };
  const skill = n => { if (!(b.skill >= n)) missing.push('Skill '+(b.skill || 0)+'/'+n); };
  if(key==='extra-finish' && b.tag) {
    wind(2);
    if(b.tag.wind<2)missing.push('Robby’s Stamina '+b.tag.wind+'/2');
    if(b.tag.sync<2)missing.push('Teamwork '+b.tag.sync+'/2');
  } else if(key==='extra-finish') {
    wind(3);trust(2);
    if(nearRopes(b))missing.push('move to centre ring');
    if(b.ring==='soft' && !b.checked)missing.push('check the soft mat');
  }
  if (b.conditioningSlip && ['rush','body-rebound','heel-call-big'].includes(key))
    missing.push('Conditioning slipped · do mobility, footwork or an active gym session');
  if (key==='suplex') {
    wind(2);trust(3);
    if(b.heat>=6 && b.comebackStandout && !canOpenGroundDrop({...b,wind:b.wind-2},'suplex','slam'))
      missing.push('The crowd is full and you’ve already earned the comeback bonus');
    if (ready!=null && ready<35) missing.push('Body '+ready+'/35');
    if (b.restricted || a?.restricted) missing.push('recover from injury');
    if (b.position!=='centre') missing.push('start from centre ring');
    if (b.ring==='soft' && !b.checked) missing.push('check the soft mat');
  }
  if (key==='pair-hot-kick') {
    wind(2);
    if (b.heat>=5) missing.push('The arm drag gets the same reaction and saves your breath');
    if (b.careerAccess?.restricted || (b.regional?.knee||0)+(b.strain?.knee||0)>=5)
      missing.push('Protect your knee · take the grounded follow-up');
  }
  if (key==='rush' && usesRingTrades(b) && b.heat>=5 && !canOpenGroundDrop(b,'rush','strike'))
    missing.push('A lock-up gets the same Crowd without the landing');
  if (key==='play' && usesRingTrades(b) && b.phase===0 && b.wind>=6 && !openingCrowdGain(b))
    missing.push('Stamina full and the front row isn’t picking up a chant');
  if (key==='pair-rush' && b.heat>=5) missing.push('The simple tag opener gets the same Crowd without a fall');
  if (key==='pair-corner-slip' && b.tag) {
    if(!b.tag.cornerCue)missing.push('Agree on the corner signal in Hope');
    if(b.tag.sync<2)missing.push('Teamwork '+b.tag.sync+'/2');
    if((b.tag.legal==='you'?b.tag.wind:b.wind)<1)
      missing.push((b.tag.legal==='you'?'Robby’s Stamina ':'Stamina ')+'0/1');
  }
  const replyMove=activeKickoutReply(b)?.moves[key];
  if(replyMove?.wind<0)wind(-replyMove.wind);
  if (key==='opening-arm-drag') {
    wind(1);
    if(b.heat>=5)missing.push('A lock-up gets the same Crowd without spending Stamina');
  }
  if (key==='pair-use-shortcut') {
    if(b.tag?.lane)missing.push('The ref can see your corner; this would be caught');
    else if(b.heat>=6)missing.push('Crowd already full; this would only cost Teamwork');
  }
  if (key==='pair-double' && b.tag) {
    const own=b.tag.legal==='you', breath=own?b.wind:b.tag.wind;
    if(b.tag.sync<3)missing.push('Teamwork '+b.tag.sync+'/3');
    if(breath<2)missing.push((own?'Stamina ':'Robby’s Stamina ')+breath+'/2');
    if(b.heat>=6)missing.push('Crowd already full; save your breath');
  }
  if (key==='ground-elbow-drop') wind(1);
  if (key==='ground-leg-drop') {
    wind(2);
    if (b.heat>=5 && b.comebackStandout) missing.push('An elbow drop gets the same reaction without more wear');
  }
  if (key==='ground-press-cover') wind(1);
  if (key==='ground-centre-cover') wind(2);
  if (key==='two-rope') { wind(1); trust(1); }
  if (key==='party-test-strength') wind(2);
  if(key==='cut-wrist-switch')trust(1);
  if (key==='chest-chop') wind(1);
  if (key==='swerve-counter') { wind(2);skill(8); }
  if (['shane-steal-focus','declan-read-finish','crowd-ride'].includes(key)) wind(1);
  if (['declan-yield-finish','shane-feed-focus'].includes(key)) wind(2);
  if (key==='declan-reverse') { wind(1); skill(5); }
  if (key==='pair-hope-reach' || key==='pair-cutoff-sell') {
    const legal=b.tag?.legal==='johnny'?b.tag.wind:b.wind;
    if (legal<1) missing.push((b.tag?.legal==='johnny'?'Robby’s Stamina ':'Stamina ')+legal+'/1');
    if (b.careerAccess?.restricted && key==='pair-cutoff-sell') missing.push('injury: keep it grounded');
  }
  if (key==='gabe-catch' || key==='shane-take-cue') wind(1);
  if (key==='declan-give') wind(1);
  if (key==='rocco-switch') wind(1);
  if (key==='rocco-stand') wind(2);
  if (['lucky-cut-in','payoff-go-behind','payoff-cut-pose'].includes(key)) wind(1);
  if (['payoff-wrist','payoff-crowd'].includes(key) && b.ringTrade!=='shared') wind(1);
  if (key==='payoff-wrist') trust(2);
  if (key==='payoff-ropes' && b.ringTrade==='took') trust(3);
  if (key==='payoff-crowd' && b.heat<2) missing.push('Crowd '+b.heat+'/2');
  if (key==='payoff-ropes' || key==='payoff-push') {
    wind(key==='payoff-ropes' && b.ringTrade==='shared'?1:2);
    if (ready!=null && ready<45) missing.push('Body '+ready+'/45');
    if (b.conditioningSlip) missing.push('Conditioning slipped');
    if (key==='payoff-ropes' || b.matchThread!=='ropes') {
      for(const site of ['knee','hamstring']){
        const load=Math.min(12,(b.regional?.[site]||0)+(b.strain?.[site]||0));
        if(load>=5) missing.push(REGION_LABEL[site]+' strain '+load+'/12 · keep both feet down');
      }
    }
  }
  if (key==='declan-yield-finish' && (b.restricted || a?.restricted)) missing.push('injury: avoid another bump');
  if (key==='rebound-send') {
    wind(1);trust(1);
    if (nearRopes(b)) missing.push('start from centre ring');
  }
  if (key==='rebound-clothesline') {
    wind(1);trust(2);
    if (a?.restricted || b.restricted) missing.push('injury: take the standing hold');
  }
  if (key==='rebound-dropkick') {
    wind(2);trust(3);
    if (a?.restricted || b.restricted) missing.push('injury: keep your feet on the mat');
    else if (ready!=null && ready<40) missing.push('Body '+ready+'/40');
    if (b.conditioningSlip) missing.push('Conditioning slipped');
    if (b.ring==='soft' && !b.checked) missing.push('soft mat · use the grounded counter');
  }
  if (key === 'known-chant') {
    if (!a?.crowd) missing.push(MATCH_STAT_THRESHOLDS.crowd+' Crowd Appeal');
    wind(1);
    if (b.heat>=5) missing.push('Only one Crowd segment left; don’t pay for the full chant');
  }
  if (key === 'rep-cue' || key === 'rep-opening') {
    if (!a?.rep) missing.push(MATCH_STAT_THRESHOLDS.rep+' Rep');
    trust(1); wind(1);
  }
  if (key === 'body-rebound') {
    if (!a?.body || ready!=null && ready<MATCH_STAT_THRESHOLDS.body) missing.push(a?.restricted ? 'recover from injury' :
      ready!=null ? 'Body '+ready+'/'+MATCH_STAT_THRESHOLDS.body : MATCH_STAT_THRESHOLDS.body+' Body');
    wind(2); trust(1);
    if (nearRopes(b)) missing.push('move away from ropes');
  }
  if (key==='merc-chokeslam' || key==='merc-slam-two') {
    wind(2);
    if(a?.restricted || b.restricted) missing.push('recover from injury');
    else if(ready!=null && ready<35) missing.push('Body '+ready+'/35');
    if (b.production==='curfew') missing.push('The ref is rushing the finish');
    if (nearRopes(b) || b.position==='floor') missing.push('move to centre ring');
    for(const site of ['shoulder','back']){
      const load=Math.min(12,(b.regional?.[site]||0)+(b.strain?.[site]||0));
      if(load>=5) missing.push(REGION_LABEL[site]+' strain '+load+'/12 · let it settle below 5');
    }
    if(b.ring==='soft' && !b.checked) missing.push('check the soft mat');
  }
  if (key==='bushido-360' || key==='bushido-kick-two') {
    wind(2);
    if(a?.restricted || b.restricted) missing.push('recover from injury');
    else if(ready!=null && ready<35) missing.push('Body '+ready+'/35');
    if(b.production==='curfew' && b.carny!=='party') missing.push('The ref is rushing the finish');
    if(nearRopes(b) || b.position==='floor') missing.push('move to centre ring');
    if(b.ring==='soft' && !b.checked) missing.push('check the soft mat');
  }
  if (['merc-slam-two','bushido-kick-two','roster-signature'].includes(key))trust(2);
  if(key==='roster-signature') {
    wind(2);
    if(nearRopes(b) || b.position==='floor')missing.push('move to centre ring');
    if(b.production==='curfew')missing.push('The ref is rushing the finish');
    if(a?.restricted || b.restricted)missing.push('recover from injury');
    else if(ready!=null && ready<35)missing.push('Body '+ready+'/35');
    if(b.ring==='soft' && !b.checked)missing.push('check the soft mat');
    for(const site of ['back','shoulder']){
      const load=(b.regional?.[site]||0)+(b.strain?.[site]||0);
      if(load>=5)missing.push(REGION_LABEL[site]+' strain · Keep it grounded');
    }
  }
  if (key === 'skill-redirect') { skill(RING_SKILL.redirect); wind(1); trust(1); }
  if (key === 'skill-chain') {
    skill(RING_SKILL.chain); wind(2); trust(2);
    if (nearRopes(b)) missing.push('move away from ropes');
    if (b.ring === 'soft' && !b.checked) missing.push('check the soft mat');
  }
  if (key === 'slam' && canReadComeback(b)) wind(1);
  if (key === 'catch-showboat') wind(1);
  if (key==='npc-receive-slam') {
    const plan=incomingSlamPlan(b), condition=MATCH_STAT_THRESHOLDS.lift+plan.bodyExtra;
    wind(plan.needWind);trust(plan.needTrust);
    if (a?.restricted) missing.push('recover from injury');
    else if (ready!=null && ready<condition)
      missing.push('Body '+ready+'/'+condition);
    for(const site of ['back','neck','tailbone']) {
      const load=Math.min(12,(b.regional?.[site]||0)+(b.strain?.[site]||0));
      if(load>=5) missing.push(REGION_LABEL[site]+' strain '+load+'/12 · let it settle below 5');
    }
    if (b.position==='floor' || (nearRopes(b) && b.opponentStyle!=='nate')) missing.push('move to centre ring');
    if (b.ring==='soft' && !b.checked) missing.push('check the soft mat');
  }
  if (key==='merc-powerbomb') {
    wind(4); trust(3);
    if (a?.restricted) missing.push('recover from injury');
    else if (!(ready>=72)) missing.push('Body '+(ready||0)+'/72');
    if (nearRopes(b) || b.position==='floor') missing.push('move to centre ring');
    if (b.ring==='soft' && !b.checked) missing.push('check the soft mat');
    const back=Math.min(12,(b.regional?.back||0)+(b.strain?.back||0));
    if (back>=5) missing.push('Back strain '+back+'/12 · let it settle below 5');
  }
  if(key==='shed-cut-deal' && !b.redgumResetTraining)trust(3);
  if(key==='shed-deal-counter')wind(1);
  if (key==='face-aisle' && b.expoCrowdPlan || ['expo-rail-clothesline','expo-centre-drag'].includes(key))wind(1);
  if (key==='expo-aisle-dropkick'){
    wind(2);
    if(a?.restricted || b.restricted)missing.push('Protect the injury · use a grounded call');
    if((b.regional?.knee||0)+(b.strain?.knee||0)>=5)missing.push('Knee strain · use a grounded call');
  }
  if (key==='expo-crossbody') {
    wind(3); trust(2); skill(10);
    if (b.heat<3) missing.push('Crowd '+b.heat+'/3');
    if (b.conditioningSlip) missing.push('Conditioning slipped · do mobility, footwork or an active gym session');
    if (a?.restricted) missing.push('recover from injury');
    else if (!(ready>=55)) missing.push('Body '+(ready||0)+'/55');
    for (const site of ['knee','hamstring','groin']){
      const load=Math.min(12,(b.regional?.[site]||0)+(b.strain?.[site]||0));
      if(load>=5) missing.push(REGION_LABEL[site]+' strain '+load+'/12 · let it settle below 5');
    }
    if (b.position==='floor') missing.push('get back inside the ring');
  }
  if (key==='heel-heat-slam') {
    wind(3); trust(2);
    if (a?.restricted) missing.push('recover from injury');
    else if (ready!=null && ready<MATCH_STAT_THRESHOLDS.lift)
      missing.push('Body '+ready+'/'+MATCH_STAT_THRESHOLDS.lift);
    if (b.ring==='soft' && !b.checked) missing.push('check the soft mat');
  }
  if (['lawn-hope-clap','lawn-cut-sell','lawn-comeback'].includes(key)) wind(1);
  if (key === 'reel-take-back') missing.push(...reelSpotNeeds(b));
  if (partyBooking(b)) {
    if (['party-chop','party-kid-help'].includes(key)) {
      trust(2);wind(1);
      if (key==='party-kid-help' && b.heat<3) missing.push('Crowd '+b.heat+'/3');
    }
    if (key==='party-big-bump') wind(1);
  }
  // Keep authored incidents, drills and old mid-match saves on their existing rules.
  if (!Number.isInteger(a?.condition) || b.tag || b.drill || b.mask || b.rookie ||
    b.politics || b.storySpot || b.liberty || b.interruptions || b.lastLocal || b.botchedSpot || b.reelAgenda) return missing;
  const body = n => {
    if (a.restricted) missing.push('recover from injury');
    else if (ready < n) missing.push('Body '+ready+'/'+n);
  };
  if (key === 'rush') body(MATCH_STAT_THRESHOLDS.jump);
  if (key === 'slam' || key === 'extra-finish') { body(MATCH_STAT_THRESHOLDS.lift); trust(2); }
  if (key === 'turn-counter') trust(2);
  if (key === 'give-two') { wind(2); trust(1); }
  if (key === 'take-two') {
    wind(3);trust(3);
    if (!balanceNearFall(b) && b.heat < 3) missing.push('Crowd '+b.heat+'/3');
  }
  return missing;
}
const LOCKED_MOVE_PREVIEWS = Object.freeze({
  'swerve-counter':'Keep the booked win · Costs 2 Stamina and 1 Body. He’ll remember it',
  'catch-showboat':'Turn his pose into your opening · Costs 1 Stamina and risks Trust',
  'reel-take-back':'A comeback without a lift · Costs 2 Stamina and can lose Trust',
  'party-chop':'Big opening cheer · Costs a breath · Uses the kid’s one spot',
  'party-kid-help':'Big cheer · Costs a breath · No fall',
  'party-big-bump':'Costs Stamina, Trust and Body · Clean finish: +1 Crowd Appeal',
  rush:'A bigger opening reaction · Costs 2 Stamina',
  slam:'Big Crowd reaction if it lands · Costs 3 Stamina and adds wear',
  suplex:'A quicker throw than the big slam · Needs your opponent’s cooperation',
  'npc-receive-slam':'A bigger reaction, but you take the full bump',
  'extra-finish':'A bigger reaction if it lands · Risks the agreed ending',
  'turn-counter':'Build Crowd without taking the fall · Costs 2 Stamina',
  'give-two':'Build Trust with a kick-out · Costs 2 Stamina and a fall',
  'take-two':'Chase a close pin without taking a fall · Needs 3 Stamina',
  'known-chant':'Biggest reaction without a fall · Costs 1 Stamina and 1 Trust',
  'rep-cue':'Build Trust and get a clear call for the next opening',
  'rep-opening':'Get your agreed comeback back · Costs 1 Stamina',
  'body-rebound':'Biggest reaction without a lift · Costs 2 Stamina and Body',
  'merc-powerbomb':'−4 Stamina · −2 Body · +4 Crowd · Same booked finish',
  'expo-crossbody':'−3 Stamina · Time the leap for +3 Crowd · Same booked finish',
  'heel-heat-slam':'Trade 3 Stamina and 1 Body for a bigger crowd reaction',
  'skill-redirect':'Build Trust without taking a fall · Costs 1 Stamina',
  'skill-chain':'Big Crowd reaction without a lift · Costs 2 Stamina · He has to listen. A soft mat you didn’t check still spoils it'
});
function canAssessRingInjury(b) {
  return b.sixBeat && !!b.production && !!b.careerAccess && !b.drill && !b.tag && !b.mask && !b.storySpot &&
    !b.politics && !b.awardCard && !b.carny && !b.lastLocal && !['rumble','timed'].includes(b.format);
}
function wrestlerPressuresAfterInjury(b,alert) {
  return alert.kind==='stop' && (b.caller==='bully' || b.caller==='showboat' || b.trust<=2);
}
// The referee still ends the bout. Some partners ignore the first signal
// long enough to force an extra spot; resolve that once, with no player input.
function ignoredStoppage(b,alert) {
  if (alert.kind!=='stop') return null;
  if (b.caller==='bully') return {wear:3,wind:2,action:'slam',strain:{shoulder:2,neck:1},
    line:'He forces one last rough exchange. Your shoulder and neck take the weight before the ref pulls him away.'};
  if (b.caller==='showboat' && b.trust<=2) return {wear:2,wind:1,action:'strike',strain:{back:2},
    line:'He plays to the camera and forces the last beat anyway. Your back jars on the way down. The ref steps between you.'};
  return null;
}
function ringInjuryFor(b,delta) {
  if (!canAssessRingInjury(b)) return null;
  const sum=site=>Math.min(12,(b.regional?.[site]||0)+(b.strain?.[site]||0));
  if (delta.head && (sum('head')>=5 || delta.head>=4)) return {site:'head',kind:'stop'};
  if (delta.nose && (sum('nose')>=5 || delta.nose>=4)) return {site:'nose',kind:'stop'};
  const muscle=['shoulder','back','hamstring','groin'].find(site=>delta[site]>=2 && sum(site)>=8);
  if(muscle) return {site:muscle,kind:'stop'};
  const site=['nose','shoulder','back','knee','hamstring','groin','elbow','tailbone','neck']
    .find(site=>delta[site] && sum(site)>=3);
  return site && !b.inRingInjury ? {site,kind:'modify'} : null;
}
function daybreakShowdown(b) { return b.storySpot === 'daybreakLeroy'; }
function warRookieMatch(b) { return b.storySpot === 'warRookie'; }
function kickIncidentMatch(b) { return b.storySpot === 'kickIncident'; }
function kickIncidentCalls(b) {
  if (b.phase===0) return [
    ['kick-settle','Open with a hold and establish the pace'],
    ['kick-play-rail','Give the front row a reason to watch']
  ];
  if (b.phase===1) return [
    ['kick-keep-cue','Wait for the agreed cue'],
    ['kick-sell-turn','Let him take the lead for one more exchange']
  ];
  return [['kick-booked-pin','Work the agreed finish']];
}
function warRookieCalls(b) {
  if (b.phase===0) return [
    ['war-let-lead','Give Nate the first hold'],
    ...(b.wind>=1?[['war-show-the-room','Get the crowd looking, then let Nate turn it around']]:[])
  ];
  if (b.phase===1) return [
    ['war-find-the-cue','Slow it down. Give him the cue again'],
    ...(b.wind>=2 && !b.careerAccess?.restricted?[['war-give-the-nearfall','Give Nate a close two-count']]:[])
  ];
  return [
    ['war-cradle','Leave the opening for Nate’s cover'],
    ...(b.wind>=1 && b.trust>=2?[['war-payoff','Call back his first counter. Let him finish it']]:[])
  ];
}
const DAYBREAK_CALLS = {
  0:[['daybreak-listen','Let Leroy talk. Listen to the crowd'],['daybreak-pace','Take your time on the first hold']],
  1:[['daybreak-bait','Catch him showing off and slam him'],['daybreak-reset','Break clean. Make him start again']],
  2:[['daybreak-kickout','Let the count get to two, then kick free'],['daybreak-rope','Get a boot on the rope and use the break']],
  3:[['daybreak-outwork','Outwrestle him in front of his crew'],['daybreak-stiff','Go stiff. Make it personal']]
};
// Some opponents dictate the first exchange. You can meet them on their
// own terms and keep the long match, or use their opening to change its shape.
const BELL_RHYTHMS=Object.freeze({
  power:{
    cue:'They lean forward before the bell has stopped ringing. They want to run you off your feet.',
    response:'They hit the far ropes hard. Meet the rebound now, or catch the arm and slow the match down.',
    open:['bell-sidestep','Send the charge into the ropes'],
    fast:['bell-run-line','Catch the rebound with a clothesline'],
    steady:['bell-run-hold','Catch the rebound in a standing hold']
  },
  wrist:{
    cue:'They reach for the same wrist twice. They want to spend the opening on the mat.',
    response:'They reach back in for your wrist. Roll through for a quick two, or let them reverse and settle into the match.',
    open:['bell-bait-wrist','Let them take the wrist'],
    fast:['bell-wrist-two','Roll their wristlock into a quick two'],
    steady:['bell-wrist-trade','Trade the hold and let them lead']
  },
  show:{
    cue:'They turn your way, then cup an ear to the front row. They want the first cheer to be theirs.',
    response:'They turn their back to soak up the noise. Pull them back in before the pose gets old, or let the crowd answer again.',
    open:['bell-borrow-rail','Get the front row to answer them'],
    fast:['bell-show-line','Cut the pose off with a clothesline'],
    steady:['bell-show-share','Share the chant and trade a hold']
  }
});
function bellRhythmMatch(b) {
  return b.sixBeat && b.format==='feature' && usesRingTrades(b) && !b.mask &&
    !b.awardCard && !b.lastLocal && !b.trainingDebut && !b.finishSwerve && !b.reelPlan &&
    !b.inRingInjury && !b.careerAccess?.restricted && !b.restricted && b.agreed!==false &&
    !b.mediaBrief && !b.rematchPlan && !b.heelCut && !['curfew','camera'].includes(b.production) &&
    ['win','loss'].includes(b.finish);
}
function bellRhythm(b) {
  if(!bellRhythmMatch(b))return null;
  if(b.phase===1 && Object.hasOwn(BELL_RHYTHMS,b.bellRoute))return BELL_RHYTHMS[b.bellRoute];
  if(b.phase!==0 || b.wind<1)return null;
  return BELL_RHYTHMS[b.caller==='bully'?'power':b.caller==='showboat'?'show':'wrist'];
}
function bellResponseCalls(b) {
  const plan=b.phase===1 && bellRhythm(b);
  if(!plan)return [];
  return b.bellRoute==='show' && b.heat<2 || !b.wind ? [plan.steady] : [plan.fast,plan.steady];
}
const EARNED_COMEBACKS=Object.freeze({
  power:{
    key:'earned-bait-drag',label:'Bait the second rush and take him down',
    cue:'He comes at you the same way again. He’s expecting the standing hold. This time the arm drag can take him down.',
    preview:'Spend 1 Stamina · Take the charge to the mat'
  },
  wrist:{
    key:'earned-wrist-suplex',label:'Turn the wrist exchange into a snap suplex',
    cue:'He turns into the same wrist grip. You’ve got the opening to take him over, if you still have the breath.',
    preview:'Spend 2 Stamina · Make the hold pay off with a lift'
  },
  show:{
    key:'earned-rail-clothesline',label:'Catch the chant and hit the clothesline',
    cue:'The chant you shared comes back. He leaves you the opening while they clap. Take it right on their beat.',
    preview:'Spend 1 Stamina · Timed crowd cue · Same booked finish'
  }
});
function earnedComeback(b) {
  if(b.phase!==2 || !bellRhythmMatch(b) || b.last || b.controlLostAt!=null ||
    b.inRingInjury || b.reboundRun || pressureReply(b) || shaneCueReady(b))return null;
  return Object.hasOwn(EARNED_COMEBACKS,b.bellPromise)?EARNED_COMEBACKS[b.bellPromise]:null;
}
function earnedComebackReasons(b,key) {
  if(earnedComeback(b)?.key!==key)return [];
  if(key==='earned-wrist-suplex')return matchMoveRequirements(b,'suplex');
  return b.wind<1?['Stamina '+b.wind+'/1']:[];
}
// A full meter makes a rest call redundant. Work the room instead, at a cost.
function fullStaminaCrowdCall(b, stamina=b.wind) {
  return stamina===6 && b.heat<6 && (!b.drill || !earlyYardDrill(b) && !b.interruptions) && !b.inRingInjury && !b.heelLed;
}
function useOpeningHoldBalance(b){return b.sixBeat && usesRingTrades(b) && !b.redgumPilot && !b.trainingDebut;}
function openingCrowdGain(b) { return b.heat<6 && (b.caller==='showboat' || b.ring==='cold'); }

function boutOptions(b, {includeLocked = false} = {}) {
  if(earlyYardDrill(b))return yardDrillCalls(b).map(row=>includeLocked?[...row,[]]:row);
  if (b.inRingInjury?.kind==='stop') return [];
  if (b.inRingInjury?.kind==='modify') {
    const exit=['injury-adjust','Signal the ref and go to a short finish'];
    const choices=baseBoutOptions(b).filter(([key])=>['lock','sell','breath','play','wait-crowd','ropes'].includes(key))
      .filter(([key])=>b.phase!==3 && !matchMoveRequirements(b,key).length);
    return (b.controlLostAt==null ? [exit,...choices] : [exit]).map(row=>includeLocked?[...row,[]]:row);
  }
  const shed=redgumExchange(b);
  if(shed){
    const calls=Object.entries(shed.moves).map(([key,move])=>[key,move.label]);
    return includeLocked?calls.map(row=>[...row,[]]):calls;
  }
  if (b.phase===3 && b.signatureTwo==='cover') {
    const choices=[['signature-cover-two','Hook the leg for the close two'],['safe-singles','Give them the booked cover']];
    return includeLocked?choices.map(row=>[...row,[]]):choices;
  }
  if (groundDropWindow(b)) {
    const calls=Object.entries(GROUND_DROP_CALLS)
      .filter(([key])=>key==='ground-press-cover' ? b.phase===2&&!nearRopes(b) :
        key==='ground-centre-cover' ? b.phase===2&&nearRopes(b) :
        key==='ground-wrist-ride' ? nearRopes(b)||b.trust<4||b.heat>0||b.wind<6 : true)
      .map(([key,label])=>[key,label,matchMoveRequirements(b,key)]);
    return includeLocked ? calls.sort((a,z)=>Number(!!a[2].length)-Number(!!z[2].length)) :
      calls.filter(([, ,missing])=>!missing.length).map(([key,label])=>[key,label]);
  }
  if (threatensBookedFinish(b)) {
    const calls=[['swerve-counter','Read the grab and counter into the booked pin'],
      ['swerve-witness','Get the ref to watch. Let him take it'],['swerve-give','Save your body and take the changed finish']];
    return calls.map(([key,label])=>[key,label,matchMoveRequirements(b,key)])
      .filter(row=>includeLocked || !row[2].length).map(row=>includeLocked?row:row.slice(0,2));
  }
  if (b.phase===2 && b.reboundRun==='incoming' && hasRopeRun(b)) return ropeRunReplyOptions(b,{includeLocked});
  if (b.phase===3 && (b.reboundRun==='spent' || activeKickoutReply(b)) && nearRopes(b)) {
    const replies=kickoutReplyRows(b);
    const exits=[...replies,...(!replies.length?[['centre-cover','Move to centre for the full finish']]:[]),
      ['safe-singles','Bring them off the ropes into a simple cover']];
    const signature=careerSignatureRow(b);
    const rows=exits.map(row=>[...row,matchMoveRequirements(b,row[0])]);
    if(signature)rows.push([...signature,matchMoveRequirements(b,signature[0])]);
    return includeLocked ? rows.sort((a,z)=>Number(!!a[2].length)-Number(!!z[2].length)) :
      rows.filter(row=>!row[2].length).map(row=>row.slice(0,2));
  }
  if (kickIncidentMatch(b)) return kickIncidentCalls(b).map(row=>includeLocked?[...row,[]]:row);
  if (warRookieMatch(b)) return warRookieCalls(b).map(row=>includeLocked?[...row,[]]:row);
  if (daybreakShowdown(b)) return (DAYBREAK_CALLS[b.phase] || []).map(row=>includeLocked?[...row,[]]:row);
  if (b.phase===3 && (b.controlLostAt!=null || missedPartnerRetry(b))) {
    const safe=[['safe-singles','Work the short finish'],['crowd-cover','Let the crowd count the short cover']];
    return includeLocked ? safe.map(row=>[...row,[]]) : safe;
  }
  if (shaneCueReady(b)) {
    const calls=[['shane-take-cue','Take the clothesline Shane gives you'],['shane-bank-cue','Take the hold and save your breath']];
    const rows=calls.map(([key,label])=>[key,label,matchMoveRequirements(b,key)]);
    return includeLocked ? rows : rows.filter(row=>!row[2].length).map(row=>row.slice(0,2));
  }
  const reelRead = reelComebackRead(b);
  if (reelRead==='stolen') {
    const reclaim=['reel-take-back','Take your comeback while the crowd is with you'];
    const letGo=['reel-let-go','Let him have the clip. Go to the finish · They’ll see who wanted the lens'];
    const missing=matchMoveRequirements(b,reclaim[0]);
    // Still show the missed opening, but keep the only playable exit first.
    if (missing.length) return includeLocked ? [[...letGo,[]],[...reclaim,missing]] : [letGo];
    return includeLocked ? [[...reclaim,[]],[...letGo,[]]] : [reclaim,letGo];
  }
  const scriptedCrowd=redgumExchange(b) || expoAudienceBeat(b);
  if(scriptedCrowd){
    const rows=Object.entries(scriptedCrowd.moves).map(([key,move])=>[key,move.label,matchMoveRequirements(b,key)]);
    return includeLocked ? rows : rows.filter(row=>!row[2].length).map(row=>row.slice(0,2));
  }
  if(gabeComeback(b)) {
    const rows=Object.entries(GABE_COMEBACK.moves).map(([key,move])=>[key,move.label,matchMoveRequirements(b,key)]);
    return includeLocked ? rows : rows.filter(([, ,missing])=>!missing.length).map(row=>row.slice(0,2));
  }
  if(inRingPayoff(b)) {
    const bonus=earnedComeback(b);
    // Setting up a comeback is not a replacement for a wrestler's skill
    // or conditioning choices. Keep both paths accessible in the same deck.
    const moves=[...(bonus?[[bonus.key,bonus.label]]:[]),...storyWristCalls(b),...payoffRingCalls(b),
      ...matchStatOptions(b),...skillMoves(b)];
    if(quickCradleAvailable(b))moves.push(['quick-cradle','Catch them in an inside cradle']);
    const rows=moves.map(([key,label])=>[key,label,matchMoveRequirements(b,key)]);
    return includeLocked ? rows : rows.filter((row)=>!row[2].length).map(row=>row.slice(0,2));
  }
  const bellCalls=bellResponseCalls(b);
  if(bellCalls.length)return includeLocked?bellCalls.map(row=>[...row,[]]):bellCalls;
  const reply=pressureCalls(b);
  if(reply.length) {
    const rows=reply.map(([key,label])=>[key,label,matchMoveRequirements(b,key)]);
    return includeLocked ? rows.sort((a,z)=>Number(!!a[2].length)-Number(!!z[2].length))
      : rows.filter(([, ,missing])=>!missing.length).map(row=>row.slice(0,2));
  }
  const options = [...storyWristCalls(b),...baseBoutOptions(b)];
  const bonus=earnedComeback(b);
  const rhythm=b.phase===0 && bellRhythm(b);
  if(rhythm) options.unshift(rhythm.open);
  if(quickCradleAvailable(b))options.unshift(['quick-cradle','Catch them in an inside cradle']);
  if(b.phase===6 && groundedWrestlingCalls(b) && (b.wind<6 || nearRopes(b) || storyWristSetup(b)))
    options.unshift(['cut-wrist-switch','Reverse the hold into a hammerlock']);
  const tell=opponentTell(b);
  if (tell==='shane') options.unshift(['shane-steal-focus','Catch Shane while he’s posing'],['shane-feed-focus','Give Shane his pose, then take the cue']);
  if (tell==='declan') options.unshift(['declan-read-finish','Read the repeat and turn the hold'],
    ...(b.storySpot==='ash'?[]:[['declan-yield-finish','Give Declan the extra finisher']]));
  if (crowdRallyCue(b)) options.splice(tell==='shane'?2:0,0,
    ['crowd-ride','Get up on the chant'],...(b.wind<6?[['crowd-breathe','Catch your breath; let the chant go']]:[]));
  const finishCard=careerSignatureRow(b);
  if(finishCard && !options.some(([key])=>key===finishCard[0]))options.unshift(finishCard);
  if (mercChokeslamCall(b) && !options.some(([key])=>key==='safe-singles'))
    options.splice(1,0,['safe-singles','Use a simple cover']);
  if (b.phase===2 && !b.reboundRun && hasRopeRun(b)) options.splice(Math.min(1,options.length),0,['rebound-send','Whip him to the ropes']);
  options.push(...matchStatOptions(b),...skillMoves(b));
  if (canCallMercPowerbomb(b)) options.unshift(['merc-powerbomb','Plant Rocco with the sit-out powerbomb']);
  if (canCallExpoCrossbody(b)) options.unshift(['expo-crossbody','Go up for the top-rope crossbody']);
  if (canCallSnapSuplex(b)) options.push(['suplex','Hit a snap suplex']);
  if (b.phase===2 && b.reelPlan==='all') options.push(['feed-his-reel','Give him the run of moves he asked for']);
  if (reelRead==='open') options.unshift(['trade-his-reel','Take the comeback you agreed on']);
  if (b.comebackRehearsed && canReadComeback(b) && b.wind>0 && comebackCrowd(b)==='building') options.push(['rehearsed-comeback','Use the cue you rehearsed']);
  if (canUseScoutedRead(b)) options.push(['read-opening',scoutedReadLabel(b)]);
  if (canSimplifySingles(b) && !mercChokeslamCall(b)) {
    // On small screens the viable exit belongs alongside the planned finish,
    // not on the page after the walkout or a high-risk add-on.
    const booked = options.findIndex(([key]) => key==='booked');
    const slot = finishCard ? (matchMoveRequirements(b,finishCard[0]).length ? 0 : 1)
      : booked<0 ? 0 : booked + Number(bookedFinishReady(b));
    options.splice(slot,0,['safe-singles','Use a simple cover']);
    if (b.trust>=2 && b.wind>=1) options.splice(slot+1,0,['technical-cover','Counter into a grounded pin']);
  }
  if (!b.heelLed && !b.faceCoach && !heelMayCut(b) && b.prep?.drilled && b.format !== 'rumble' && b.phase === (b.format === 'sprint' ? 0 : 2)) {
    options.push(['trained', b.tag ? 'Use the tag drill to clear the corner' :
      b.format === 'sprint' ? 'Open with the sequence you drilled' : 'Use the escape you practised']);
  }
  if (!b.heelLed && !b.faceCoach && canCallAudible(b)) options.push(['audible', 'Ask for a reset in centre ring']);
  const scramble=kickoutScrambleCalls(b);
  if(scramble.length)options.unshift(...scramble);
  const kickoutCalls=kickoutReplyRows(b);
  if(kickoutCalls.length)options.splice(finishCard && !matchMoveRequirements(b,finishCard[0]).length?1:0,0,...kickoutCalls);
  // A tired wrestler loses access to the lift, not all control of the finish.
  // Leave medical stoppages and explicit story/safety overrides above intact.
  if (!b.tag && !b.drill && (b.phase===3 && b.carny==='party' || options.filter(([key])=>!matchMoveRequirements(b,key).length).length<2)) {
    if(b.phase===3 && b.format==='timed')options.push(['bell-countdown','Let the crowd count down to the bell']);
    else if(b.phase===3 && b.format!=='rumble' && !b.politics && !b.faceCoach)
      options.push(['crowd-cover','Let the crowd count the short cover']);
    else if(b.phase===4)options.push(['nearfall-show','Tease a cover and back off']);
  }
  if(bonus)options.unshift([bonus.key,bonus.label]);
  if (!includeLocked) return options.filter(([key]) => !matchMoveRequirements(b,key).length);
  const available = [], locked = [];
  for (const [key,label] of options) {
    const missing = matchMoveRequirements(b,key);
    (missing.length ? locked : available).push([key,label,missing]);
  }
  return [...available,...locked];
}

// Reasons are visible before the call. Use only what the wrestler knows, never its roll or a story reveal.
function matchChoiceHint(b, key) {
  if(activeKickoutReply(b)?.moves[key])return activeKickoutReply(b).moves[key].standout && !b.comebackStandout
    ? '+1 Crowd Appeal after a clean finish'
    : 'One follow-up, then the booked finish stays on';
  if (key === 'audible') {
    const gain = resetStaminaGain(b);
    return [gain ? '+' + gain + ' Stamina' : 'No Stamina needed', 'Reset in centre · Once per match',
      ...(b.heat > 0 ? ['Crowd cools'] : [])].join(' · ');
  }
  switch (key) {
    case 'ground-elbow-drop': return 'Give him room to sell it · Get back to centre together';
    case 'ground-leg-drop': return 'Bigger reaction while he’s down'+(!b.comebackStandout?' · +1 Crowd Appeal after a clean finish':'');
    case 'ground-wrist-ride': return 'Keep the crowd with you while you recover · Bring the hold to centre';
    case 'ground-back-off': return 'Get more breath back · Give him room to stand where he fell';
    case 'ground-centre-cover':
    case 'ground-press-cover': {
      return (key==='ground-centre-cover'?'Clear the ropes before the count. ':'')+'They kick out at two. The booked winner stays the same.';
    }
    case 'rebound-send': return 'One extra exchange · Choose a hold, clothesline or dropkick on the way back';
    case 'rebound-catch': return 'Recover breath and move to centre · No fall';
    case 'rebound-clothesline': return 'Grounded strike · Stay in centre for the next call';
    case 'rebound-dropkick': return 'Bigger reaction, but you land hard and need to clear the ropes for the finish';
    case 'kick-settle': return 'Build Trust without spending breath';
    case 'kick-play-rail': return 'A bigger opening reaction · Costs 1 Stamina';
    case 'kick-keep-cue': return 'Save your breath and keep the pace settled';
    case 'kick-sell-turn': return 'Build Crowd and Trust · Costs 1 Stamina and a bump';
    case 'kick-booked-pin': return 'Keep the agreed winner · No timing input';
    case 'war-let-lead': return 'Give him control early · Build Trust without a fall';
    case 'war-show-the-room': return 'A bigger opening reaction · Spend a breath';
    case 'war-find-the-cue': return 'Get your breath back · Give Nate time to reset';
    case 'war-give-the-nearfall': return 'Show the room Nate can pin you · Costs breath and Body';
    case 'war-cradle': return 'Nate wins by pinfall · No extra fall';
    case 'war-payoff': return 'Nate wins by pinfall · Pay off the opening · Costs one breath';
    case 'bell-sidestep': return 'Send them running · Next call: meet the rebound or slow it down';
    case 'bell-bait-wrist': return 'Start on the mat · Next call: quick cradle or trade holds';
    case 'bell-borrow-rail': return 'Build crowd noise · Next call: cut in or share the chant';
    case 'bell-run-line': return 'Costs Body and breath · Go straight to the near fall';
    case 'bell-show-line': return 'Take the crowd while it’s loud · Go straight to the booked finish';
    case 'bell-wrist-two': return 'Timely cover gets a bigger reaction · Then go to the booked finish';
    case 'bell-run-hold': return 'Keep the longer match · Bait a second rush later';
    case 'bell-wrist-trade': return 'Keep the longer match · Set up a snap suplex later';
    case 'bell-show-share': return 'Keep the longer match · Set up a crowd-timed clothesline later';
    case 'earned-bait-drag': case 'earned-wrist-suplex': case 'earned-rail-clothesline':
      return earnedComeback(b)?.preview || '';
    case 'scramble-cradle': return b.finish==='win'
      ? 'Turn the kick-out into the booked three · No big fall'
      : 'Earn a believable two · You still owe them the booked fall';
    case 'scramble-wrist': return 'Stay in control while you get a breath · Keep the planned finish available';
    case 'technical-cover': return 'Counter from a hold · Keep the booked winner';
    case 'bell-hold': return 'Keep the draw without the final scramble';
    case 'bell-countdown': return 'Keep the agreed draw · No fall · Trade Base Rep for a crowd reaction';
    case 'crowd-cover': return 'Keep the booked winner · No extra bump · Trade Base Rep for a crowd reaction';
    case 'nearfall-show': return balanceNearFall(b) ?
      (b.heat===6?'Keep the crowd loud':'Get the crowd watching') +
        (b.trust>0?' · Costs Trust':b.wind>0?' · Costs a breath':' · Go in without a breather') +
        ' · No extra fall' : 'Keep the crowd watching with no fall · Costs Trust · Straight to the finish';
    case 'lawn-cut-rope': return 'Get one breath without cooling the crowd · Costs Trust · Stay by the ropes';
    case 'lawn-cut-cake': return 'Skip the comeback and go straight to the booked finish · Keep the crowd with you';
    case 'injury-adjust': return 'No extra fall for you · Keep the booked winner · No big crowd spot';
    case 'skill-redirect': return '8 Skill · −1 Stamina · +1 Trust · No bump';
    case 'party-hat': return 'Give the kids a villain to scream at · Costs 1 Stamina';
    case 'party-chop': return 'Big opening cheer · Use the kid’s one big moment now';
    case 'party-high-five': return b.heat>=4 ? 'Catch your breath. The loud crowd cools.' : 'Catch your breath. No extra Crowd.';
    case 'party-kid-help': return 'Give the kid his big moment · No fall';
    case 'party-chant': return 'Keep the kids cheering without taking a fall';
    case 'party-gentle': return 'Give the parent the gentler match they asked for';
    case 'party-test-strength': return 'Make the front row think you’re about to give in. No fall.';
    case 'party-big-bump': return 'The uncle shares the clip if you keep the finish · +1 Crowd Appeal';
    case 'squeeze-ok': return b.wind >= 3 ? 'Keep the pace · He trusts your call' : 'Pushing through when tired costs Body and Trust';
    case 'squeeze-slow': return 'Get your breath back · He trusts you more · The crowd gets restless';
    case 'cut-sell':
      if(b.heat>=cutoffCrowdCeiling(b,key))return 'Leave room for your comeback · Keep working with him';
      break;
    case 'slow-ash': return 'Get them watching again without taking a bump.';
    case 'give-ash-finisher': return b.trust>=4 ? 'He’s already with you. This only gives him another big spot.' : 'Let him look strong so he follows your next call.';
    case 'show-ash-boos': return 'Biggest Crowd gain. Declan takes it personally.';
    case 'vet-extend': return 'His highlight · Big Trust gain · Costs breath and Body';
    case 'cut-stick': return 'Keep the agreed cutoff. He wanted more time.';
    case 'cut-rest': return 'Get your breath while he works · A hot crowd may cool';
    case 'skill-chain': return '18 Skill · −2 Stamina · +3 Crowd · No lift';
    case 'party-rope-break': return 'Get a breath without taking a bump';
    case 'lock': return partyBooking(b) ? 'Set the pace together and build Trust' :
      useOpeningHoldBalance(b) ? 'Build Trust without spending Stamina · Smaller reaction than a throw' : 'Settle him into a hold so he follows your next call';
    case 'chest-chop': return 'Stay on your feet · Hit the cue for a bigger crowd reaction';
    case 'rush': return 'Bigger opening reaction · Costs 2 Stamina · Hard on a sore knee';
    case 'merc-chokeslam': return 'Merc’s signature · Big boos and the booked pin';
    case 'merc-powerbomb': return '−4 Stamina · −2 Body · +4 Crowd · Give Rocco room for his comeback';
    case 'shed-cut-deal': return 'No bump · Give him his hold to unlock one quick comeback';
    case 'shed-deal-counter': return 'Counts as the comeback · Keep the agreed pin';
    case 'face-aisle': if(b.expoCrowdPlan)return 'Sets up a dropkick facing the aisle';break;
    case 'hold-front-row': if(b.expoCrowdPlan)return 'Sets up a clothesline on the chant';break;
    case 'keep-sequence': if(b.expoCrowdPlan)return 'Keep your breath and Lucky’s trust; give up the big crowd opening';break;
    case 'expo-crossbody': return 'Wait for the turn. A clean leap draws a big cheer; a miss risks your knee.';
    case 'heel-heat-slam': return 'Big Crowd reaction · Costs 3 Stamina and 1 Body · Leaves room for their comeback';
    case 'play': return usesRingTrades(b) ? 'Save your breath · He has to wait for the call' : 'Save your breath for the next exchange';
    case 'heel': return 'Draw boos from his corner · Costs 1 Stamina';
    case 'framehouse-slip': return 'Give Marlowe a clear clip · Keep the booked pin.';
    case 'framehouse-return': return 'Get a bigger reaction · He’s harder to work with.';
    case 'framehouse-short': return 'Save your body · Go to the booked pin without a big camera moment.';
    case 'frame-open': return 'Give the camera a clear opening · Costs 1 Stamina';
    case 'eat-stiff': return 'Keep the exchange going · Costs Stamina and adds wear';
    case 'fire-stiff': return 'Get a reaction · Risk the relationship and take more wear';
    case 'tell-ref': return 'Stop the stiff shots · Costs Crowd and Trust';
    case 'retry-spot': return canGiveCalHisFullSpot(b)
      ? 'Keep his full spot · +1 Rep if you finish as booked · Take a bump'
      : 'Not enough breath or timing · Awkward bump · Straight to the short finish';
    case 'shorten-spot': return 'Save his moment without taking a bump';
    case 'take-spot': return 'Get the Crowd back · Costs Trust';
    case 'turn-centre': return 'Gain Stamina and Trust · Clear the ropes';
    case 'turn-counter': return 'Chase a Crowd reaction · Needs 2 Stamina and Trust';
    case 'turn-sell': return isBraydenCutoff(b,key) ? 'His kick cuts you off and leaves you in the corner.' : 'Gain Crowd and Trust in centre · Adds wear';
    case 'sell': return isBraydenCutoff(b,key) ? 'His kick cuts you off and leaves you in the corner.' : 'Give him the lead. You take the bump. The comeback is yours to call';
    case 'npc-receive-slam': return b.opponentStyle==='nate' ? 'Let Nate lead you to centre. A light bump saves your breath.' :
      b.opponentStyle==='duke' ? 'Give the Duke his big moment, but expect a hard landing.' :
      'Give him a big moment before your comeback. The booked finish stays the same.';
    case 'ropes': return b.ring === 'tight' && !b.checked ?
      'Try to catch a breath · The ref may miss the break' : 'Recover more Stamina without taking a fall · Crowd can cool';
    case 'cutoff': return ringTradeResponse(b,key) ? 'Take the reaction, but take his spot with it' : 'Fight for a quick reaction · Risk taking the bump instead';
    case 'suplex': return 'Quick throw with a cooperative opponent · Less Stamina and Crowd than the big slam';
    case 'slam': {
      if (b.ring === 'soft' && !b.checked) return 'Unsafe on this mat · Costs 2 Stamina and 3 Body';
      if (b.wind < 3 || !b.trust) return 'You need 3 Stamina and some Trust · A failed lift hurts';
      if (b.drill) return '−3 Stamina · Practise the lift';
      const wear = comebackLiftWear(b);
      return '−3 Stamina · '+(wear ? 'He won’t help you lift' : 'He’ll jump with you')+
        ' · +1 Crowd Appeal if you keep the finish' + (b.careerAccess?.condition < 65 ? ' · Sore: the lift is harder' : '');
    }
    case 'catch-showboat': return 'Use his pose to get the crowd behind you · He won’t like losing the spotlight';
    case 'flash': return '−1 Stamina · Builds Crowd and Trust · Keeps your breath for the finish' + (b.sixBeat && !b.tag && b.trust >= 4 && canReadComeback(b) ? ' · He feeds it: extra Crowd' : '');
    case 'wait-crowd': return (b.wind < 6 ? '+1 Stamina' : 'Stamina already full') + ({
      ready:' · Crowd −2: they’re already up', building:' · Crowd +2: let the clap spread'+(!b.drill?' · Costs Trust':''), quiet:' · Crowd can cool: they aren’t with you yet'
    })[comebackCrowd(b)] + ' · Same exchange';
    case 'frame': return 'Hit the camera mark · Needs 2 Stamina and Trust';
    case 'wrap': return 'Get a breath · Go straight to the finish';
    case 'breath': return 'Get your legs back while the room settles';
    case 'fire-up-crowd': return 'Spend a breath to work the front row without taking a fall';
    case 'opening-arm-drag': return 'A quick throw for Crowd · Keep your feet and stay in centre';
    case 'quick-cradle': return 'A quick two, not the finish · No Stamina spent · Surprise costs 1 Trust';
    case 'cut-wrist-switch': return 'Save Body and get a breath · He resents losing the cutoff';
    case 'wrist-payoff-drag': return 'Keep your feet and use their reach · No Stamina cost';
    case 'wrist-payoff-ride': return 'Keep the room with you while you recover · No extra wear';
    case 'steady-comeback': return groundedWrestlingCalls(b) ?
      'A grounded throw · No Stamina spent · Builds Trust' : 'Safe way back in. No lift, no breath spent';
    case 'give-two': return 'Build Trust by taking the fall and kicking out for him';
    case 'take-two': return 'Make them think you’ve won without taking the fall yourself';
    case 'two-rope': return 'Make the room believe the pin, then force a break without another bump';
    case 'shane-steal-focus': return 'Steal his spotlight while he’s looking the other way';
    case 'shane-feed-focus': return 'Give him the spotlight. He gives you the next opening';
    case 'shane-take-cue': return 'Use the opening for a clean clothesline';
    case 'shane-bank-cue': return 'Keep both feet down and take a breath';
    case 'declan-break': return 'Ref forces a break. No new fall · You stay by the ropes';
    case 'declan-reverse': return 'Take control without another fall · Make him follow your lead';
    case 'declan-give': return 'Fastest way to get him back on the plan · Another hard landing';
    case 'payoff-go-behind': return 'Use his planted feet against him · Centre ring · Can open a mat follow-up';
    case 'payoff-plant-go-home': return 'End the struggle now · Skip the extra near fall · Same booked finish';
    case 'payoff-cut-pose': return 'Take the crowd back · He resents being cut off';
    case 'payoff-share-rail': return 'Get a breath without taking another fall · Build Trust';
    case 'payoff-wrist': return b.ringTrade==='shared'?'He feeds the escape · No Stamina spent':'Escape on your feet · No extra Body wear';
    case 'payoff-ropes': return 'Make him brace too early for the repeat · Near the ropes · +1 Crowd Appeal if you keep the finish';
    case 'payoff-crowd': return b.ringTrade==='shared'?'He feeds the comeback · No Stamina spent':'Turn the early cheer into a chant · Come back on your feet';
    case 'payoff-push': return b.matchThread==='ropes' ? 'Surprise him with the clothesline instead · Keep the action in centre' :
      'New move, bigger risk · Land near the ropes and give up the earlier setup';
    case 'payoff-ground': return b.ringTrade==='took'?'Give him the next call · Repair Trust and catch your breath':'Get a breath back · No extra wear · Give up the big reaction';
    case 'gabe-catch': return 'Take your comeback, then give Gabe the pin';
    case 'gabe-wait': return 'Catch your breath · You’ll finish by the ropes';
    case 'gabe-reset': return 'Save your breath · The room cools down';
    case 'rocco-switch': return 'Use his feet against him · Escape to centre without taking a fall';
    case 'rocco-talk': return 'Keep the next call simple and catch your breath · Stay near the ropes';
    case 'rocco-stand': return 'Biggest crowd reaction · Take the extra fall and take over';
    case 'lucky-cut-in': return 'Take the opening on your feet · The crowd gets your comeback, but Lucky loses his bit';
    case 'lucky-join-in': return 'Pop the crowd with the ref · Get Lucky back in sync without another bump';
    case 'lucky-reset': return 'Catch your breath for the finish · Lucky keeps the spotlight';
    case 'declan-read-finish': return 'Turn the repeat into a believable escape without lifting him';
    case 'declan-yield-finish': return 'Give him the big spot he wants, even if the room has had enough';
    case 'crowd-ride': return 'Turn the child’s chant into your comeback without another bump';
    case 'crowd-breathe': return 'Keep your legs for the finish. The chant won’t wait';
    case 'swerve-counter': return 'Take the booked win without his help. Don’t expect another favour';
    case 'swerve-witness': return 'Take the loss with a witness. He’ll resent being called out';
    case 'swerve-give': return 'Take his cover, no extra bump. He gets away with changing the call';
    case 'go-home': return balanceNearFall(b) ?
      (b.wind===6 ? 'Use the hold to call the finish together' : 'Save your legs for the finish') +
        (b.heat>0 ? ' · The crowd cools' : '') : 'Skip the near fall. Straight to the finish';
    case 'shine': return 'Take a moment for yourself · Costs Stamina and adds wear';
    case 'feed-spot': return 'Set him up. He owes you the next one · They’ll see who didn’t give it back';
    case 'cover-up': return 'Save your breath · Give up the opening and lose Trust';
    case 'dump-out': return 'Take the elimination. The booker sees you did the job';
    case 'stay-in': return 'Change the winner · Costs Rep and Trust';
    case 'stiff-out': return 'Force the elimination · Costs Rep, Trust and Body';
    case 'trained': return b.tag || b.phase !== 2 ? 'Use the move you practised · One use' :
      (b.wind < 6 ? '+1 Stamina · ' : '') + 'Builds Trust without a lift · Uses your practice advantage';
    case 'heel-crawl-rope': return 'Catch a breath · Still give them the booked pin';
    case 'heel-finish-booked': return 'Give them the booked win · Needs breath and Trust for a clean finish';
    case 'mentor-short-call': return 'A clear cue for the rookie · Build Trust';
    case 'mentor-full-call': return 'Use the sequence you rehearsed · Costs 1 Stamina';
    case 'mentor-follow': return 'Keep moving without a reset · The rookie has to improvise';
    case 'call-comeback': return 'Try for the full comeback · Costs 2 Stamina';
    case 'give-hope': return 'Build Crowd and Trust · Not a full comeback';
    case 'sell-through': return 'Recover up to 2 Stamina · Crowd cools';
    case 'return-cover': return 'Keep the booked loss with no big fall';
  }
  const move = boutExchange(b)?.moves[key] || (b.interruptions && INTERRUPTION_CALLS[key]);
  if (move) {
    const notes = [];
    if (move.wind) notes.push(move.wind > 0 ? 'Recover Stamina' : 'Costs ' + (-move.wind) + ' Stamina');
    if (move.support > 0) notes.push('Build babyface support');
    if (move.quietOnly && b.heat >= 4) notes.push('A hot crowd wants more than a tease');
    else if (move.heat) notes.push(move.heat > 0 ? 'Build Crowd' : 'Crowd cools');
    if (move.trust) notes.push(move.trust > 0 ? 'Build Trust' : 'Costs Trust');
    if (move.wear) notes.push('Adds wear');
    if (notes.length) return notes.join(' · ');
  }
  return '';
}

function rumblePlan(b, approach) {
  if (approach === 'claim') {
    b.trust = 1; b.heat = 1;
    return 'You say you were promised a shine. Three of them are already talking about their own. One says “yeah, after mine.” Nobody writes yours down.';
  }
  if (approach === 'feed') {
    b.trust = 3; b.heat = 0; b.fed = true;
    return 'You let them talk. Your moment gets moved, then dropped. Somebody pats your shoulder and says you’ll look good taking the first elimination.';
  }
  b.trust = 0; b.heat = 2; b.hog = true;
  return 'You tell them the elimination that gets the pop is yours. Two of them go quiet. One says “we’ll see.” The ref wasn’t in the room.';
}
// The stiff shot can be read: the first one in a liberty or rumble exchange.
function tuckReadReady(b) {
  return !b.drill && !b.tag && b.phase === 1 && !b.libertyDealt && (b.liberty || b.format === 'rumble');
}
function workLiberty(b, move) {
  b.libertyDealt = true;
  if (move === 'eat-stiff') {
    b.wear += 3; b.wind -= 2; b.heat += 1; b.impactSite = 'elbow'; b.letHim = true;
    return { motion:'bump', result:null, text:'It isn’t worked. You sell it, because if you don’t he throws another. Your ear is ringing. He nods like you passed a test you never agreed to. He keeps the moment. You keep the match. They saw who threw it.' };
  }
  if (move === 'fire-stiff') {
    b.wear += 2; b.heat += 2; b.trust -= 2; b.wind -= 1; b.impactSite = 'elbow';
    return { motion:'strike', result:null, text:'You throw one back and you don’t pull it either. The room changes. He grins like this is what he came for. The ref steps in after the second one. He wanted a fight. You gave him one. He’ll tell them you started it.' };
  }
  b.trust -= 1; b.heat -= 1;
  return { motion:'lock', result:null, text:'You get the ref between you and say it out loud. He doesn’t throw another. On the way out he tells the locker room you can’t take a shot. The match is still there. The story about you starts tonight.' };
}
function workRumble(b, move) {
  if (move === 'eat-stiff' || move === 'fire-stiff' || move === 'tell-ref') return workLiberty(b, move);
  if (move === 'shine') {
    b.heat += b.hog ? 2 : 1; b.trust += b.fed ? 1 : -1; b.wind -= 1; b.wear += 1;
    return { motion:'strike', result:null, text:b.fed
      ? 'You take the moment anyway. He cuts it off halfway and hits the move he was shouting about in the locker room. The pop is his. You were the landing.'
      : 'You get three seconds. Then someone tags himself into your spot and your shine becomes his setup. A couple of people saw you. The rest were watching him.' };
  }
  if (move === 'feed-spot') {
    b.heat -= 1; b.trust += 2; b.wear += 2; b.wind -= 1; b.letHim = true;
    return { motion:'bump', result:null, text:'You step into his move and take the fall. The crowd cheers him, and he moves on without setting up your turn. You were on the poster so he had someone to do it to. They saw who took the spot and didn’t give it back.' };
  }
  if (move === 'cover-up') {
    b.wind += 1; b.wear += 1; b.trust -= 1;
    return { motion:'bump', result:null, text:'You shell up. Somebody calls you scared on the way past and still clips you. Your shine doesn’t happen. Neither does his, and he hates you for that.' };
  }
  if (move === 'dump-out') {
    b.wear += 1;
    return { motion:'bump', result:{ won:false, rep:b.fed ? 0 : 1 }, text:'You go over the top on the elimination they kept. Two people notice it was you. The rest are already calling the next spot.' };
  }
  if (move === 'stay-in') {
    b.heat += 2; b.trust -= 2; b.wear += 1;
    return { motion:'strike', result:{ won:true, rep:-1, changedFinish:true }, text: b.mask
      ? 'It’s just the two of you left. You hold the top rope instead of going over on his call. You send him over instead. His boots hit the floor. The referee points at you, but you know what he’ll be telling the boys in the car.'
      : 'It’s just the two of you left. You ask for the shine they said you’d get. He shrugs and gives it to you, then goes over on the next call. You got your moment. He’ll tell the boys you asked.' };
  }
  if (b.mask) {
    b.wear += 3; b.trust -= 2; b.impactSite = 'elbow';
    return { motion:'strike', result:{ won:true, rep:-2, changedFinish:true }, text:'He’s the last one left with you. You send him over the top the hard way. The referee sees both his feet hit and calls for the bell. Backstage the word is that you took a liberty. You did.' };
  }
  b.wear += 1; b.trust -= 1;
  return { motion:'strike', result:{ won:true, rep:0, changedFinish:true }, text:'He’s the last one left with you. You make it look hard and pull it at the last second. He goes over clean. The referee calls it. Nobody backstage has a complaint.' };
}
function rumbleOptions(b) {
  if (b.phase === 0) return [
    ['shine', 'Take your moment before they talk over it'],
    ['feed-spot', 'Step into his big move and take the fall'],
    ['cover-up', 'Cover up. They’re not pulling anything.']
  ];
  if (b.phase === 1) return [
    ['eat-stiff', 'Eat the shot and sell it'],
    ['fire-stiff', 'Fire back. Make the next one real.'],
    ['tell-ref', 'Get the ref in and call it a liberty']
  ];
  return [
    ['dump-out', 'Take the elimination they promised'],
    ['stay-in', b.mask ? 'Refuse to go. Take his spot.' : 'Ask for the shine they promised you'],
    ['stiff-out', b.mask ? 'Throw him out for real' : 'Make it look real, but pull it']
  ];
}
function baseBoutOptions(b) {
  if (b.tag) return tagOptions(b);
  if (b.format === 'rumble') return rumbleOptions(b);
  if (b.liberty && b.phase === 1 && !b.libertyDealt) return [
    ['eat-stiff', 'Eat the stiff shot and sell it · He keeps the moment · They’ll see who threw it'],
    ['fire-stiff', 'Fire back. Don’t pull it · The room changes · Costs trust'],
    ['tell-ref', 'Get the ref in and call it · He stops · The locker room hears it']
  ];
  const exchange = boutExchange(b);
  if (exchange) return Object.entries(exchange.moves).map(([key, move]) => [key, move.label]);
  if (b.interruptions === 'shed' && b.phase === 1) return [
    ['call-owner', 'Ask the owners to call the dog out'],
    ['reset-dog', 'Help your partner up and wait in the corner']
  ];
  if (b.interruptions === 'shed' && b.phase === 2) return [
    ['check-watcher', 'Stop and check the person who fell'],
    ['ask-ref', 'Have the ref check them and reset together']
  ];
  if (b.interruptions === 'public' && b.phase === 1) return [
    ['hold-steward', 'Hold the match until the steward clears the apron'],
    ['signal-steward', 'Signal the ref and move away from the apron'],
    ['play-intrusion', 'Play to the crowd while the steward catches up']
  ];
  if (partyBooking(b)) return partyMoves(b);
  if (b.phase === 0) return [
    ['lock', 'Lock up and work the hold'],
    ...(groundedWrestlingCalls(b) ? [['opening-arm-drag','Snap them over with an arm drag']] : []),
    ...(b.chopEnabled && !b.mask && !b.drill && !b.heelLed && !b.heelCut && b.bushidoGear!==false ? [['chest-chop','Call the chest chop']] : []),
    ...(b.lastLocal && b.restricted ? [] : [['rush', 'Go straight to the dropkick']]),
    ...(b.production==='local' && b.mask ? [['heel','Give his corner a reason to boo']] :
      b.production==='camera' && b.format==='sprint' ? [['frame-open','Work the opening into the lit corner']] :
      fullStaminaCrowdCall(b) ? [['fire-up-crowd','Fire up the crowd']] :
      b.wind<6 || b.inRingInjury ? [['play',openingCrowdGain(b)?'Play to the front row':'Catch your breath']] : [])
  ];
  if (b.phase === 1 && b.botchedSpot) return [
    ['retry-spot', 'Give him one more try at his spot'],
    ['shorten-spot', 'Tell him to skip a step and set up his move'],
    ['take-spot', 'Take over and call the next exchange']
  ];
  if (b.phase === 1 && b.format === 'sprint' && !shortMatchPsychology(b)) return [
    ['turn-centre', 'Trade a hold and bring him to centre'],
    ['turn-counter', nearRopes(b) ? 'Catch him coming off the ropes' : 'Let him lead and hit a quick counter'],
    ['turn-sell', isBraydenCutoff(b,'turn-sell') ? 'Take his cutoff kick into the corner' : npcStrikeSpot(b) ? 'Sell his '+NPC_RING_STYLES[b.opponentStyle].strike : 'Give him a short flurry and sell it']
  ];
  if (b.phase === 1) return [
    ['sell', ringTradeResponse(b,'sell') ? 'Give him the shot you agreed on' : isBraydenCutoff(b,'sell') ? 'Take his cutoff kick into the corner' : npcStrikeSpot(b) ? 'Sell his '+NPC_RING_STYLES[b.opponentStyle].strike :
      b.caller === 'veteran' ? 'Step into his forearm and go down' : 'Take the hit and make it look convincing'],
    ['ropes', 'Make the ref call a rope break'],
    ['cutoff', ringTradeResponse(b,'cutoff') ? 'Cut in and take the bigger reaction' : 'Cut him off while he’s open'],
    ...(npcHeatSpot(b) ? [['npc-receive-slam',b.opponentStyle==='nate' ? 'Give him the hip toss back to centre' : 'Give him the '+NPC_RING_STYLES[b.opponentStyle].slam]] : [])
  ];
  if (canReadComeback(b)) return [
    b.wind > 0 ? ['flash', 'Slip the wristlock into a clothesline'] :
      ['steady-comeback', groundedWrestlingCalls(b)?'Turn the wristlock into an arm drag':'Keep your feet and work a simple turnaround'],
    ['slam', 'Call the big slam'],
    ...(canCatchShowboat(b) ? [['catch-showboat','Cut in while he poses']] : []),
    ...(!b.comebackWaited && !crowdRallyCue(b) && fullStaminaCrowdCall(b) ? [['fire-up-crowd','Fire up the crowd']] :
      !b.comebackWaited && b.wind<6 ? [['wait-crowd','Stay down and catch your breath']] : []),
    ...(b.wind > 0 && (b.comebackWaited || hasPartnerRead(b) && (b.wind < 3 || b.trust <= 2))
      ? [['steady-comeback', groundedWrestlingCalls(b)?'Turn the wristlock into an arm drag':'Keep your feet and work a simple turnaround']] : [])
  ];
  if (b.phase === 2) return [
    ['slam', 'Call the big slam'],
    ['flash', 'Take the wrist and chain a quick comeback'],
    ...(b.production === 'curfew' ? [['wrap', 'Take a hold straight into the finish']] :
      b.production === 'camera' ? [['frame', 'Take the comeback towards the camera']] :
      b.wind<6 ? [['breath', 'Take a knee and let the noise settle']] :
      !crowdRallyCue(b) && fullStaminaCrowdCall(b) ? [['fire-up-crowd','Fire up the crowd']] : [])
  ];
  if (b.phase === 4) return [
    ['give-two', b.rookie ? 'Give Nate a close two count' : 'Let him get a close two count'],
    ['take-two', 'Take the near fall for yourself'],
    ['go-home', balanceNearFall(b) ? 'Switch to a wrist hold and call the finish' : 'Trade a hold instead of a near fall'],
    ...(hasRopeRun(b) && b.format==='feature' && !b.restricted && !b.careerAccess?.restricted && b.reboundRun!=='spent'
      ? [['two-rope','Let him cover, then reach the rope']] : [])
  ];
  if (b.format === 'timed') return [
    ['bell', 'Work to the bell as booked'],
    ['extra-finish', 'Add a big slam before the bell'],
    ...(!b.drill && b.wind>0 && b.trust>0 ? [['bell-hold','Stay in a hold until the bell']] : []),
    ...(b.heat >= 4 && surprisePinChance(b) ? [['last-pin', 'Try to steal the pin before the bell']] : [])
  ];
  return [
    ...(nearRopes(b) && b.coverBroken ? [] : [['booked', b.storySpot==='framehouseScramble' ? 'Call the cover for Lucky' : 'Work the agreed pin sequence']]),
    ['extra-finish', 'Add a high-risk slam before the pin'],
    ...(nearRopes(b) ? [['centre-cover', 'Move to centre ring for the booked finish']] : []),
    ...(!b.drill && !b.lastLocal && !b.trainingDebut && b.finish === 'loss' && b.heat >= 4 && surprisePinChance(b) ? [['steal', 'Try to take the pin without his agreement']] : [])
  ];
}

// Use the same action resolver for preview and execution, on a detached state.
function staminaOverreach(b, move) {
  const scratch = JSON.parse(JSON.stringify(b));
  scratch.pinRoll ??= 99; // Previews never use up a roll or expose a held roll.
  return wrestleBeat(scratch, move, {preview:true}) || null;
}

function isGassed(stamina) { return stamina <= 1; }
const UNGUARDED_BREATHERS=new Set(['wait-crowd','crowd-breathe','breath','cut-rest','cut-breathe','squeeze-slow']);
function breatherRisk(b,move) {
  if (!UNGUARDED_BREATHERS.has(move) || b.tag || b.drill || b.carny==='party' || b.inRingInjury
      || b.storySpot==='recoveryHeel' || b.wind>=6) return 0;
  const base=b.caller==='bully'?35:b.caller==='showboat' && b.trust<=2?20:0;
  return base ? base+(isGassed(b.wind)?15:0) : 0;
}
function canCallSnapSuplex(b) {
  return b.phase===2 && b.sixBeat && !b.tag && !b.drill && !b.carny && !b.mask &&
    !b.storySpot && !b.liberty && !b.reelPlan && !b.interruptions && !b.rookie &&
    !['rumble','timed'].includes(b.format) && !isDamianSuplex(b);
}

function matchChoiceReadout(b,move,deliveries=[]) {
  // A selected timing challenge can land or miss. Show only effects that
  // survive every available response; never substitute the default miss for
  // a timed choice or look at the concealed roll on the live bout.
  const chance=breatherRisk(b,move);
  const preview = (pinRoll,delivery,roll) => wrestleBeat({...JSON.parse(JSON.stringify(b)),pinRoll},move,{preview:'choice',delivery,random:()=>roll});
  const choices=(deliveries.length?deliveries:[null]).flatMap(d=>[0,99].flatMap(pin=>{
    const steady=preview(pin,d,.999);
    return chance || steady?.risk?.partner ? [steady,preview(pin,d,0)] : [steady];
  })).filter(Boolean);
  if (!choices.length) return {risk:null,impacts:[],varying:[],regional:null,body:null,next:'',crowdRange:null};
  const first=choices[0];
  // Some outcomes omit Rep or a partner delta. Omission is zero, not
  // permission to put a best-case number on the card as a guarantee.
  const names=[...new Set(choices.flatMap(choice=>Object.keys(choice.delta)))];
  const ranges=names.map(name=>{
    const values=choices.map(choice=>choice.delta[name]||0);
    return {name,min:Math.min(...values),max:Math.max(...values)};
  });
  const impacts=ranges.filter(r=>r.min===r.max && r.min!==0).map(r=>({name:r.name,value:r.min}));
  const varying=ranges.filter(r=>r.min!==r.max && r.name!=='Body wear');
  const risk=choices.reduce((worst,c)=>!worst || c.risk && c.risk.chance>worst.chance?c.risk:worst,null);
  const regions=choices.map(c=>c.regional).filter(Boolean).sort((a,b)=>b.load-a.load);
  const top=regions[0];
  const regional=top ? {...top,conditional:choices.some(c=>c.regional?.site!==top.site || c.regional.load!==top.load)} : null;
  const wear=choices.map(choice=>-choice.delta['Body wear']);
  const crowd=choices.map(choice=>choice.delta.Crowd);
  const next=choices.every(choice=>choice.next===first.next)?first.next||'':'';
  const curfew=b.production==='curfew' && choices.some(choice=>choice.finish)
    ? choices.every(choice=>choice.madeCurfew) ? 'met' : choices.some(choice=>choice.madeCurfew) ? 'risk' : 'missed'
    : '';
  const stamina=choices.map(choice=>choice.delta.Stamina);
  return {impacts,varying,risk,regional,breatherChance:chance,
    staminaRange:Math.min(...stamina)!==Math.max(...stamina)?[Math.min(...stamina),Math.max(...stamina)]:null,body:{min:Math.min(...wear),max:Math.max(...wear)},next,curfew,
    fatigue:choices.every(choice=>choice.fatigue) ? 'guaranteed' : choices.some(choice=>choice.fatigue) ? 'possible' : '',
    crowdRange:Math.min(...crowd)!==Math.max(...crowd)?[Math.min(...crowd),Math.max(...crowd)]:null};
}

function canCallMercPowerbomb(b) {
  return b.mercPowerbomb===true && b.mask && b.heelLed && b.phase===1 && !b.drill && !b.tag;
}
function canCallExpoCrossbody(b) {
  return b.expoCrossbody===true && b.phase===2 && !b.mask && !b.tag && !b.drill && !b.carny
    && !b.heelLed && !b.faceCoach && !b.rookie && !b.botchedSpot
    && (!b.storySpot || b.storySpot==='expo') && !b.politics && !b.heelCut && !b.liberty && !b.reelAgenda;
}
function isDamianSuplex(b) { return b.damianSuplex===true && !b.mask && !b.tag && !b.drill && !b.carny && b.interruptions!=='public'; }
function wrestleBeat(b, move, {preview=false, random=Math.random, delivery=null} = {}) {
  if (b.last || !boutOptions(b).some(([key]) => key === move)) return false;
  if(earlyYardDrill(b))return resolveYardDrill(b,move,delivery,preview);
  const heatBefore = b.heat, windBefore = b.wind, wearBefore = b.wear, trustBefore = b.trust;
  const tagRepBefore=b.tagCraftRep||0;
  const scouted=comebackScouting(b);
  const promised=earnedComeback(b);
  if(b.phase===2 && b.storyWrist)delete b.storyWrist;
  const breatherChance=breatherRisk(b,move);
  const tradeResponse=ringTradeResponse(b,move);
  const replyMove=activeKickoutReply(b)?.moves[move];
  const earnedScramble=move==='give-two' && delivery?.kind==='nearfall' &&
    ['hit','perfect'].includes(delivery.quality) && canEarnKickoutScramble(b);
  if(b.phase===3 && b.kickoutReply)delete b.kickoutReply;
  if(b.phase===3 && b.kickoutScramble)delete b.kickoutScramble;
  const playerLegal = !b.tag || b.tag.legal === 'you';
  const tagBefore = b.tag ? {partnerWindBefore:b.tag.wind, syncBefore:b.tag.sync} : {};
  const tagCount=move==='pair-double' && delivery?.kind==='five-count' && tagFiveCountReady(b) && Number.isInteger(delivery.count) && delivery.count>=1 && delivery.count<=5 ? delivery.count : null;
  const supportBefore = b.heelLed ? b.heelSupport : undefined;
  let text, motion = 'lock', result = null, holdPhase = false, challengeMiss = false, npcAction = '', kickoutStyle = '';
  const npcOpening=npcStrikeSpot(b);
  const chopOnBeat=move==='chest-chop' && delivery?.kind==='chop' && ['hit','perfect'].includes(delivery.quality);
  const exchange = boutExchange(b)?.moves[move];
  const liftPlan = move==='slam' && delivery?.kind==='lift' ? liftChallengePlan(b) : null;
  // Read the tell: only the first stiff shot of a liberty or rumble exchange.
  const tuckShot = move==='eat-stiff' && delivery?.kind==='tuck' && tuckReadReady(b);
  if (move==='injury-adjust') {
    if(b.tag)delete b.tag.hotRun;
    b.phase=3; b.position='centre';
    result={won:b.finish==='win',rep:2};
    motion=result.won?'pin-win':'pin-loss';
    text=result.won ? 'Your opponent takes a simple cover and gives you the booked win without another fall.'
      : 'You call off the big spots and give your partner the booked pin from a simple hold.';
  } else if (move==='fire-up-crowd') {
    if (playerLegal) b.wind--; else b.tag.wind--;
    b.heat+=2;
    text=playerLegal
      ? 'You clap overhead and point to the front row. The next clap comes back much louder. You’ve used a little breath, but now they’re watching every move.'
      : 'Robby claps overhead until the front row joins in. He stays legal and takes the next call a breath down.';
  } else if(move==='bell-sidestep') {
    b.bellRoute='power';b.position='centre';b.heat++;
    text='They rush before the lock-up. You sidestep and let them take the far ropes. They’re already turning back.';
  } else if(move==='bell-bait-wrist') {
    b.bellRoute='wrist';b.position='centre';b.trust++;
    text='You give them the wrist they were reaching for. They turn it over and drop to a knee. You can feel them reaching for the same grip again.';
  } else if(move==='bell-borrow-rail') {
    b.bellRoute='show';b.position='centre';b.heat+=2;
    text='You point the front row back at them. The first row boos right over their pose. They turn their back to you to argue with one of the kids.';
  } else if(move==='bell-run-line' || move==='bell-show-line' || move==='bell-wrist-two') {
    const kind=b.bellRoute;delete b.bellRoute;
    b.bellPace=kind;b.position='centre';b.wind--;
    if(kind==='power') {
      b.heat+=3;b.wear++;motion='strike';
      text='You meet the rebound with a clothesline. They land flat and sell it. The room’s already up; you can go to the near fall without waiting for a second comeback.';
    } else if(kind==='wrist') {
      const clean=delivery?.kind==='nearfall' && delivery.quality==='hit';
      b.heat+=clean?2:1;motion='near-opp';
      text=clean?'You follow the wrist into a cradle. Two! Their shoulder comes up at the last instant. You’ve got the crowd without a big lift. Take it home.'
        :'You turn the wrist into a cradle. They get a shoulder up at two. A few people clap. You’re already in the right place for the booked finish.';
    } else {
      b.heat+=2;b.trust--;motion='strike';
      text='You cut the pose short with a clothesline. The front row gets the payoff right away. They weren’t ready for the call; you point to the ref and bring it home before they can turn back to the crowd.';
    }
  } else if(['bell-run-hold','bell-wrist-trade','bell-show-share'].includes(move)) {
    b.bellPromise=b.bellRoute;delete b.bellRoute;
    b.position='centre';b.wind++;b.trust++;
    if(move==='bell-run-hold')b.heat--;
    text=move==='bell-run-hold'?'You catch them on the rebound without throwing them. They stop fighting the hold long enough for both of you to get a breath. There’s still time to build a comeback.'
      : move==='bell-wrist-trade'?'You show the reversal, then let them take the hold back. A few people lean forward to see whether you can do it again.'
      :'You clap them back in. They take the wrist instead of calling for another pose. You let the noise settle into the longer match.';
  } else if(promised?.key===move) {
    b.position='centre';b.wind-=move==='earned-wrist-suplex'?2:1;
    const onBeat=move!=='earned-rail-clothesline' ||
      delivery?.kind==='clap' && ['hit','perfect'].includes(delivery.quality);
    if(onBeat){
      b.heat+=move==='earned-bait-drag'?2:3;
      b.delivered=true;b.comebackStandout=true;
      motion=move==='earned-wrist-suplex'?'slam':'strike';
      if(move==='earned-wrist-suplex')b.wear++;
    }else b.heat--;
    text=move==='earned-bait-drag'
      ? 'He charges into the hold he thought was coming. You sidestep and take him down with the arm drag. The front row saw the same opening turn out differently.'
      : move==='earned-wrist-suplex'
      ? 'You move with the grip as he reaches, bring him to centre and hit the snap suplex. The front row recognises the setup from the bell.'
      : onBeat?'The second row joins the chant. You hit the clothesline on their beat. He sells it big because he knew it was coming.'
      :'You come in between claps. He gets his hands back up and you take the hold instead of forcing the clothesline. The finish is still on.';
    delete b.bellPromise;
  } else if(move==='scramble-cradle') {
    b.wind--;b.position='centre';
    if(b.finish==='win') {
      b.heat++;motion='pin-win';result={won:true,rep:3};
      text='You roll their cover through without breaking contact. Their shoulders are down before they can plant a boot. The ref slides across for the booked three.';
    } else {
      b.heat+=2;b.comebackStandout=true;
      holdPhase=true;motion='near-opp';
      text='You roll their cover through. The ref has to turn around for the count. They kick out at the last inch, and both of you stay on the mat for a beat. You still owe them the fall.';
    }
  } else if(move==='scramble-wrist') {
    b.wind++;b.trust++;b.position='centre';
    holdPhase=true;
    text='You keep the wrist on the way over. They come up with you instead of piling back in. You get a breath and keep your original finish in play.';
  } else if(replyMove) {
    b.wind+=replyMove.wind||0; b.heat+=replyMove.crowd||0; b.trust+=replyMove.trust||0; b.position='centre';
    if(replyMove.standout)b.comebackStandout=true;
    holdPhase=true; motion=replyMove.motion||'lock';text=replyMove.text;
  } else if (move==='cut-wrist-switch') {
    b.wind++; b.trust--; b.position='centre'; motion='lock';
    text='You turn the wristlock into a hammerlock. They slip out of it, but you get a breath without stopping the wrestling.';
    if(storyWristSetup(b)){
      b.storyWrist='ready';
      text+=' He reaches right back for the same wrist. You can make him follow that reach on your comeback.';
    } else text+=' He gives you the next call, but he wanted his cutoff.';
  } else if (move==='wrist-payoff-drag'){
    b.heat+=2;b.position='centre';motion='strike';
    if(scouted==='wrist')b.delivered=true;
    text='He reaches for the same wrist. You slip outside and turn the reach into a clean arm drag. This time the front row sees it coming.';
  } else if (move==='wrist-payoff-ride'){
    b.wind++;b.heat++;b.position='centre';motion='lock';
    if(scouted==='wrist')b.delivered=true;
    text='You catch the reach again and keep the wrist. The front row has seen who’s in control, and you get a breath without stepping away.';
  } else if (move==='opening-arm-drag') {
    b.wind--; b.heat+=2; b.position='centre'; motion='strike';
    text='They reach for the lock-up. You turn it into a quick arm drag and let them roll through. They’re already back up when the front row claps.';
  } else if (move==='quick-cradle') {
    b.trust--; b.heat+=delivery?.kind==='nearfall' && delivery.quality==='hit'?2:1;
    b.position='centre'; motion='near-opp';
    text=b.phase===2 ?
      'You turn the hold into an inside cradle. They kick out at two and you both reset in the middle. The booked finish is still on.' :
      'You catch them in an inside cradle. Their shoulder comes up at two and they take the hold back before you can stand. Your comeback is still ahead of you.';
  } else if (groundDropWindow(b) && Object.hasOwn(GROUND_DROP_CALLS,move)) {
    b.groundDrop='spent';
    if (move!=='ground-back-off') b.position='centre';
    if (move==='ground-press-cover' || move==='ground-centre-cover') {
      const drag=move==='ground-centre-cover';
      b.wind-=drag?2:1; b.heat+=2; b.trust--; motion='near-opp';
      b.skippedNearFall=b.format==='feature' || b.skippedNearFall;
      const reply=applyStoryKickout(b);kickoutStyle=reply.kind;
      text=(drag?'You pull him clear of the bottom rope and turn into the cover. ':'')+'You get a quick two. '+reply.line;
    } else if (move==='ground-wrist-ride') {
      b.wind++; b.trust++; motion='lock';
      text='You stay on his wrist as he gets to his feet. You turn the hold back to the middle without giving up the exchange. He gives you a moment to breathe.';
    } else if (move==='ground-back-off') {
      b.wind+=2;b.heat--;
      motion='reset';
      text='You back up and take two breaths while he gets to his feet. The front row eases back too.';
    } else {
      const leg=move==='ground-leg-drop';
      b.wind-=leg?2:1;
      b.heat+=leg?3:1;
      if(leg){b.wear++;b.comebackStandout=true;}else b.trust++;
      motion='strike';
      text=leg ? 'The leg drop lands and the front row jumps. He stays down for a beat, then rolls out of reach.' :
        'You drop the elbow and the front row claps. He rolls onto his side before getting up.';
    }
  } else if (move==='rebound-send' || move==='rebound-catch' || move==='rebound-clothesline' || move==='rebound-dropkick') {
    if (move==='rebound-send') {
      b.wind--; b.reboundRun='incoming'; holdPhase=true;
      motion='lock';
      text='You take his wrist and send him into the far ropes. You plant your feet at centre ring and wait for him to come back.';
    } else if (move==='rebound-catch') {
      b.reboundRun='spent';b.wind++;b.trust++;b.position='centre';motion='lock';
      if(b.heat<4)b.heat++;
      text='You hold your ground and let him come to you. He turns into the hold and you bring it back to centre. You’ve both got time to hear the next call.';
    } else if (move==='rebound-clothesline') {
      b.reboundRun='spent';b.wind--;b.heat+=2;b.position='centre';motion='strike';
      text='He comes off the ropes and runs straight into your clothesline. He hits the canvas while you stay on your feet in the middle.';
    } else {
      b.reboundRun='spent';b.wind-=2;b.heat+=3;b.wear++;b.position='ropes';motion='strike';
      if(b.format==='feature') b.skippedNearFall=true;
      b.comebackStandout=true;
      text='The dropkick meets him on the rebound. The front row gets up with him still on the mat. Your landing takes you right up to the ropes, so you’ll have to get clear for the finish.';
    }
  } else if (kickIncidentMatch(b)) {
    if (move==='kick-settle') {
      b.trust++; b.heat++;
      text='You settle into the first hold. The front row goes quiet long enough to see him wrench control away. You can both hear the calls.';
    } else if (move==='kick-play-rail') {
      b.heat+=2; b.wind--;
      text='Someone in the front row calls him too big for you. You turn and say “I noticed.” By the time he steps in, the people behind them are looking too.';
    } else if (move==='kick-keep-cue') {
      b.wind++; b.trust++;
      text='You give him a moment and look up. He gives you the nod you talked about backstage.';
    } else if (move==='kick-sell-turn') {
      b.wind--; b.heat+=2; b.trust++; motion='bump';
      text='He gets one more moment to look in charge. The people calling for you are loud enough now that he can hear them too. He gives you the cue.';
    } else {
      b.position='centre'; motion='pin-win'; b.heat++; b.wind--;
      result={won:true,rep:2,heelKick:true};
      text='You work the kick and cover him. The referee counts three and calls for the bell. You get to your feet and make room for the next match.';
    }
  } else if (warRookieMatch(b)) {
    if (move==='war-let-lead') {
      b.heat++; b.trust++;
      text='You leave Nate’s first hold on long enough for the back row to see you’re in trouble. Somebody calls for you to get out. Nate realises they’re watching his hands now.';
    } else if (move==='war-show-the-room') {
      b.heat+=2; b.wind--;
      text='The room comes up when you wind up for your comeback. Nate sees the space you left him and takes the hold away before you can get going. That gets them looking at him.';
    } else if (move==='war-find-the-cue') {
      b.wind++; b.trust++; b.heat++;
      text='You hear Nate rush the call. You give him the same cue again, slower. This time he takes the lead, and the clapping starts from his side of the ring.';
    } else if (move==='war-give-the-nearfall') {
      b.heat+=2; b.trust++; b.wind-=2;
      motion='near-you';
      text='Nate gets a cover. You give him two full counts before you get a shoulder free. Half the front row already thought he had you.';
    } else {
      b.position='centre'; motion='pin-loss';
      const callback=move==='war-payoff';
      if (callback) { b.wind--; b.heat+=2; } else b.heat++;
      result={won:false,rep:b.heat>=5?4:2};
      text=callback
        ? 'You try the opening again. This time Nate reads it before you move. He catches you in the middle, and you can’t get a shoulder clear before three.'
        : 'Nate takes the opening and takes the cover. Both shoulders stay down through three. He doesn’t need another chance.';
    }
  } else if (daybreakShowdown(b) && move.startsWith('daybreak-')) {
    if (move==='daybreak-listen') {
      b.heat+=2; b.trust--;
      text='Leroy looks over at his mates to see if they heard him. You look at the front row. They’ve already stopped watching him and started watching you.';
    } else if (move==='daybreak-pace') {
      b.wind++; b.trust++;
      text='He wants to rush through the first hold. You slow it down until the back row can see who’s got control. He has to work at your pace.';
    } else if (move==='daybreak-bait') {
      b.heat+=2; b.wind--;
      motion='slam';
      text='Leroy turns to grin at his crew. You catch him showing off and put him flat on the canvas. The people he was playing to get up for you.';
    } else if (move==='daybreak-reset') {
      b.wind++; b.trust++;
      b.position='centre';motion='reset';
      text='Leroy points at his mates and tells you to wait. You just let go. He keeps talking as you step back to centre. When nobody answers him, he has to follow.';
    } else if (move==='daybreak-kickout') {
      b.wind=Math.max(0,b.wind-1);
      b.wear++;
      b.heat++;
      b.position='centre'; motion='near-you';
      text='The second slap lands. You turn a shoulder before the third and the front row finds its voice again. Leroy points at the ref, certain it was three. By the time he turns round, you’re planted in the middle and ready for him.';
    } else if (move==='daybreak-rope') {
      b.wind++;
      b.heat--;
      b.position='centre'; motion='rope-break';
      text='You hook the bottom rope. The ref sees the boot and waves off the count. Leroy wastes his break arguing. You use yours to breathe, then meet him in the middle before he’s done talking.';
    } else {
      b.position='centre';
      const stiff=move==='daybreak-stiff';
      if (stiff) {
        b.wind--; b.wear+=2; b.trust-=2; b.heat+=2;
        text='You make it personal. The room gasps when Leroy staggers. He reaches for his corner and nobody’s there. You cover him. At three he asks the ref if it’s over. His mates can see he’s hurt; not one of them comes to check on him.';
      } else {
        b.heat+=b.skill>=18 ? 2 : 1;
        text=(b.skill>=18
          ? 'You make the whole chain look like his idea. Every time Leroy thinks he has the next hold, the crowd can already see where you’re taking him.'
          : 'You slow the match down until the whole room can see Leroy’s getting ahead of himself. He takes the opening you leave him.') +
          ' You beat him to the cover. On three he looks straight at his crew. Not one of them looks back.';
      }
      result={won:true,rep:stiff?0:3};motion='pin-win';
    }
  } else if (b.storySpot === 'recoveryHeel' && move === 'return-cover') {
    motion = 'pin-loss';
    b.position = 'centre';
    b.trust++;
    result = {won:false,rep:3};
    text = 'You reach for a shortcut that isn’t there. They catch the wrist, and you lower into the cover the way you practised. The ref counts three. The front row got to see you get caught, and you never had to take a big fall.';
  } else if (b.faceCoach && move === 'mentor-full-call') {
    if (b.rehearsed && b.trust >= 2) {
      b.heat += 2; b.wind--; b.trust++;
      text = 'They recognise the sequence. You give the same cue you gave them before doors, and let them take control without having to ask again.';
    } else {
      b.rookieReset = 'lost'; b.heat--; b.trust--; holdPhase = true;
      text = 'They reach for the wrong arm, stop, and look down. They’ve lost their place. You haven’t moved past the exchange yet. You can still give them a way back.';
    }
  } else if (b.faceCoach && ['mentor-short-call','mentor-recover','mentor-follow'].includes(move)) {
    b.position = 'centre';
    if (move === 'mentor-short-call') {
      b.trust++; b.heat++;
      text = 'You call one hold and let them take it. They know exactly where to put their feet. From the seats it looks like they took control on their own.';
    } else if (move === 'mentor-recover') {
      b.rookieReset = 'recovered'; b.trust += 2;
      text = 'You offer your wrist for the hold and murmur, “Back to the hold.” They remember where to go from there. You let them look like the one who took control back.';
    } else {
      b.rookieReset = 'improvised'; b.heat--; b.wear++;
      text = 'They grab the first hold they can find. You take it and wait for them to get steady. It gets you through, but the first row saw you both stop.';
    }
  } else if (b.heelLed && move === 'heel-listen') {
    const read = heelCrowdRead(b);
    b.heelWaited = true;
    b.wind++;
    if (read === 'building') b.heelSupport++;
    if (read === 'ready') { b.heelSupport--; b.heat--; }
    holdPhase = true;
    text = {quiet:'You buy a breath in the hold. They’re still not calling for your partner. Don’t make them wait for noise that isn’t there.',
      building:'The clapping spreads to the next row. Your partner hears it too. When you’re close enough to be heard, you can call the next exchange.',
      ready:'You hold a beat too long. The first row starts sitting. The comeback is still yours to call, but some of the noise has gone.'}[read];
  } else if (b.heelLed && ['heel-call-steady','heel-call-big'].includes(move)) {
    const big = move === 'heel-call-big', read = heelCrowdRead(b);
    b.heelCued = true;
    b.delivered = true;
    b.position = 'centre';
    b.wind -= big ? 2 : b.wind > 0 ? 1 : 0;
    b.wear += big ? 2 : 1;
    b.trust++;
    b.heat += read === 'ready' ? (big ? 3 : 2) : read === 'building' ? 2 : 1;
    b.heelSupport += read === 'quiet' ? 1 : 0;
    motion = 'bump';
    text = (big ? 'You call the run and get upright just long enough to give them a clean target. You take the big fall in the middle.'
      : 'You give them the cue, leave a clear opening and sell the short exchange. No lift, no scramble.') +
      (read === 'ready' ? ' The clap turns into a roar when they finally get you down.'
        : read === 'building' ? ' The next row joins in when they see who’s in charge now.' : ' You hear a few people come with them on the last shot.');
  } else if (b.heelLed && ['heel-finish-booked','heel-finish-simple'].includes(move)) {
    const simple = move === 'heel-finish-simple', clean = simple || bookedFinishReady(b);
    motion = 'pin-loss';
    result = {won:false,rep:clean ? (simple ? 1 : 3) : -1,fumbled:!clean};
    if (simple) b.heat--;
    else b.wear+=2;
    text = simple ? 'You tell them to cover you without the extra move. They do. The ref counts three. You keep the finish without making your partner carry a tired exchange.'
      : clean ? 'You call the last exchange and give them room to hit the finish clean. They hook the leg and you stay down for the three.'
        : 'You’re out of step on the last move. The babyface changes the cover and gets the three, but you both feel the finish catch.';
  } else if (move === 'skill-redirect') {
    b.wind--; b.trust++; b.position = 'centre';
    text = 'You feel his weight shift before he pulls. You turn with it, give him a hold he can keep, and let the room think he trapped you. You stay on your feet without taking his control away.';
  } else if (move === 'skill-chain') {
    b.wind -= 2; b.heat += 3; b.position = 'centre'; motion = 'strike';
    text = 'You catch the wrist, slip the hold and link the next two calls without a pause. He never has to leave his feet. The front row gets up anyway.';
  } else if (move === 'known-chant') {
    b.heat += 3;
    b.wind--;
    b.trust--;
    text = 'You give the regulars the cue from the clip they keep sharing. One calls your name; the rest of the row learns it before you even lock up. Your opponent asks whether you’re ready to start the match now.';
  } else if (move === 'rep-cue') {
    b.wind--; b.trust += 2;
    b.agreedAdjustment = true;
    motion = 'bump';
    text = 'You give him the cutoff, then ask him to call the next opening clearly. He knows you’ve kept finishes before. He gives you a quick nod without breaking the hold.';
  } else if (move === 'rep-opening') {
    b.cutoffState = 'recovered';
    b.delivered = true;
    b.position = 'centre';
    b.wind--;
    b.heat += 2;
    b.trust++;
    motion = 'strike';
    text = 'You remind him quietly that you’ve still got his finish. He trusts you to get there. He gives you the opening, and the people who stood up for you finally get their comeback.';
  } else if (move === 'body-rebound') {
    b.wind -= 2;
    b.heat += comebackCrowd(b) === 'quiet' ? 3 : 4;
    b.comebackStandout = true;
    b.position = 'centre';
    motion = 'strike';
    text = 'You spring back up. The jumping side kick sends him to the mat, and you land on your feet. You get the crowd back without asking him to take a lift.';
  } else if (move === 'feed-his-reel') {
    const spent=b.wind<2;
    b.wind-=2;b.trust++;b.heat+=spent?0:2;b.wear+=spent?2:1;
    b.reelDelivered='all';motion='bump';
    text=spent
      ? 'He calls the next move before you’re set. You let him have the run he asked for, one landing at a time. He asks the camera bloke if he got it. He doesn’t ask you.'
      : 'You give him the run he asked for. He gets a cheer for the last one, then waves to the camera. The room has seen plenty of him. You haven’t had your opening.';
  } else if (move === 'trade-his-reel') {
    b.wind--;b.trust++;b.heat+=2;b.reelDelivered='trade';motion='strike';
    text='He keeps his word. You come up on his cue with the front row shouting your name. The camera follows you away from his corner.';
  } else if (move === 'reel-take-back') {
    b.wind-=2; b.heat+=2; if(b.trust>1)b.trust--;
    b.reelDelivered='trade'; b.reelOutcome='reclaimed'; b.position='centre'; motion='strike';
    text='You hear your name and go with it. You work the short comeback on your feet. He turns away from the camera just in time to catch up. He isn’t smiling, but the front row is on its feet.';
  } else if (move === 'reel-let-go') {
    b.wind++; b.trust++; b.reelDelivered='trade'; b.reelOutcome='ceded'; b.position='centre'; motion='reset'; b.letHim = true;
    text='You let him have the camera. While he plays to it, you get your breath. Then you catch his eye and call the finish you both agreed to. Your comeback is gone, but you can still bring the match home. They saw who wanted the lens.';
  } else if (move === 'rehearsed-comeback') {
    b.wind--;b.heat+=3;b.trust++;
    motion='strike';
    text='Your partner gives you the cue as the second row picks up the clap. You turn the hold around on their beat. They’re up before either of you needs to leave your feet.';
  } else if (move.startsWith('swerve-')) {
    const won=move==='swerve-counter', witness=move==='swerve-witness';
    if (won) { b.wind-=2;b.wear++;b.heat+=2;b.trust-=2; }
    else { b.trust-=witness?2:1;b.heat+=witness?-1:0; }
    b.position='centre';motion=won?'pin-win':'pin-loss';
    result=won?{won:true,rep:3}:{won:false,rep:witness?1:0,changedFinish:true,opponentChanged:true};
    text=won
      ? 'You see the grab coming, turn the scramble around and hold the booked cover. The ref counts three. He walks straight past you.'
      : witness ? 'You tell the ref that isn’t the call while he can still hear you. Your opponent quits trying to hide it and takes the cover. The ref counts the shoulders he can see. This time somebody else knows what happened.'
      : 'You stop fighting the cover before it costs you another bump. The ref counts three. Your opponent points at himself like it was always his. From the seats, it looks like you lost fair and square.';
  } else if (move==='shane-take-cue' || move==='shane-bank-cue') {
    const land=move==='shane-take-cue';
    b.shaneCue='spent';b.position='centre';
    b.wind+=land?-1:1;b.heat+=land?2:-1;
    motion=land?'strike':'lock';
    text=land ? 'This time Shane turns in on your cue. You land the clothesline and he goes with it. The people who cheered his pose are clapping for you now.'
      : 'You take the hold instead of the fall. Shane doesn’t fight the call. The clap eases off, but you get enough breath back to bring it home.';
  } else if (move==='shane-steal-focus' || move==='shane-feed-focus') {
    const steal=move==='shane-steal-focus';
    b.wind-=steal?1:2; b.heat+=steal?3:1; b.trust+=steal?-1:2;
    b.position='centre'; motion=steal?'strike':'lock';
    if(!steal && liveOpponentTactics(b)) { b.shaneCue='offered';holdPhase=true; }
    const missed=steal && delivery?.kind==='shane-tell' && ['early','late'].includes(delivery.quality);
    if(missed) {
      b.heat=heatBefore-1;b.position='corner';motion='lock';
      text=delivery.quality==='early'
        ? 'You move on his first glance. He turns straight back and walks you into the corner. He saw it coming, and the room goes quiet.'
        : 'You leave it a beat too late. Shane turns back, cuts off your comeback and walks you into the corner. His cheer fades before you get another opening.';
    } else if(steal && delivery?.kind==='shane-tell' && delivery.quality==='steady'){
      b.heat=heatBefore+1;
      text='You wait until Shane is looking at the rail and take a short opening. It gets a few cheers. Shane still knows you cut in.';
    } else text=steal?'Shane cups his ear and turns away. You take the space he left and come back on your feet. They cheer you before he can turn around. “That was my bit,” he says.'
      :'You give Shane the extra beat to play to the rail. A few cheer for him. He finally turns, gives you the agreed opening and listens when you call the next hold.';
  } else if (move==='declan-read-finish') {
    b.wind--; b.heat+=3; b.trust--; b.position='centre'; motion='strike';
    text='Declan reaches for the same finish. This time you’re already moving. You turn it into an escape on your feet. The front row forgets its phones. Declan wanted another finish, not a way out of one.';
  } else if (move==='declan-yield-finish') {
    b.wind-=2;b.heat--;b.trust+=2;b.wear+=2;motion='bump';
    if (b.opponentStyle==='declan') npcAction='slam';
    const repeats=liveOpponentTactics(b) && !b.declanRepeat && heatBefore<=3;
    if(repeats){ b.declanRepeat='pending'; b.position='ropes';holdPhase=true; }
    text=repeats
      ? 'The slam gets one clap. Declan hears the silence and follows you towards the ropes instead of letting you get up.'
      : 'You give him the big finish again. You hear one clap and then the room goes quiet. Declan squeezes your wrist: he’ll listen to your next call. Your body has to pay for that.';
  } else if (move==='declan-break' || move==='declan-reverse' || move==='declan-give') {
    b.declanRepeat='spent';
    if(move==='declan-break'){
      b.wind++;b.trust--;b.heat--;b.position='ropes';motion='rope-break';
      text='The ref sees the rope and separates you. You keep him from taking another lift, but the scattered claps die out before Declan lets go.';
    } else if(move==='declan-reverse'){
      b.wind--;b.trust--;b.heat+=3;b.position='centre';motion='strike';
      text='You turn the exchange back to centre before he can lift. The front row finally has something new to react to. Declan has to follow you.';
    } else {
      b.wind--;b.wear+=2;b.trust++;b.heat--;motion='bump';
      if(b.opponentStyle==='declan')npcAction='slam';
      text='He takes his second lift. The canvas shakes, but nobody gets up. He calls the next spot at last. You’ll feel both landings tomorrow.';
    }
  } else if (move==='rocco-switch' || move==='rocco-talk' || move==='rocco-stand') {
    b.roccoCutRing='spent';
    if(move==='rocco-switch'){
      b.wind--;b.heat+=2;b.trust--;b.position='centre';motion='strike';
      text='He steps towards the ropes before you do. You go the other way and catch him looking the wrong way. The front row laughs. He doesn’t.';
    } else if(move==='rocco-talk'){
      b.wind++;b.heat--;b.trust++;b.position='ropes';motion='reset';
      text='You call the short version while you’re close enough to be heard. He gets the better position, but you get a breath and he agrees to bring it home.';
    } else {
      b.wind-=2;b.wear+=2;b.heat+=3;b.trust++;b.position='centre';motion='bump';
      if(b.opponentStyle && NPC_RING_STYLES[b.opponentStyle]?.strike)npcAction='strike';
      text='You give him his shot and come straight back up. He follows you into centre. The front row is up with you, but you took the full bump to get there.';
    }
  } else if (move==='lucky-cut-in' || move==='lucky-join-in' || move==='lucky-reset') {
    b.position='centre';
    if(move==='lucky-cut-in'){
      b.wind--;b.heat+=3;b.trust--;motion='strike';
      text='Lucky asks the ref to turn around. The ref keeps looking at you as you catch Lucky with a clothesline. The big laugh turns into your comeback. Lucky mouths, “I wasn’t done.”';
    } else if(move==='lucky-join-in'){
      b.heat++;b.trust++;motion='lock';
      text='You ask the ref if Lucky’s allowed to disqualify himself. The ref looks him up and down. The front row laughs. Lucky rolls his eyes and walks right back into the hold you called.';
    } else {
      b.wind++;b.heat--;motion='reset';
      text='You let Lucky bring his case. He’s still pleading when the ref waves for you both to get back to work. You’ve caught your breath, but it takes a beat for the room to come back with you.';
    }
  } else if (move.startsWith('payoff-')) {
    if(move==='payoff-go-behind'){
      b.wind--;b.heat+=2;b.trust--;b.position='centre';motion='strike';
      b.delivered=true;
      text='You sell the first step of the dropkick. He plants for it. You step the other way, catch his reach and take him over in the middle.';
    } else if(move==='payoff-plant-go-home'){
      b.wind+=2;b.heat-=2;b.trust++;b.position='centre';motion='lock';
      text='You give him the hold he wants, and use it to call the short finish. You get a breath back. The room never gets the comeback it was waiting for.';
    } else if(move==='payoff-cut-pose'){
      b.wind--;b.trust--;b.heat+=3;b.position='centre';motion='strike';
      b.delivered=true;
      text='He turns to claim the chant and leaves his side open. Your clothesline brings him down where the whole room can see it. He knows you took his moment back.';
    } else if(move==='payoff-share-rail'){
      b.wind++;b.trust++;b.heat+=b.ringTrade==='shared'?2:1;b.position='centre';motion='lock';
      b.delivered=true;
      text='You wait for his chant, then answer it from the other side of the ring. The rows trade the noise between them. He turns back into the hold and gives you a breath.';
    } else if(move==='payoff-wrist'){
      if(b.ringTrade!=='shared')b.wind--;
      b.trust++;b.heat++;b.position='centre';motion='lock';
      text=b.ringTrade==='shared'?'He loosens the grip on the cue you earned. You slip it without spending a breath.':'You slip his grip and take centre ring. He turns around a step too late.';
    } else if(move==='payoff-ropes'){
      b.wind-=b.ringTrade==='shared'?1:2;b.wear++;b.heat+=3;b.position='ropes';motion='strike';
      b.comebackStandout=true;
      text='He braces early. Your dropkick lands and sends him towards the ropes.';
    } else if(move==='payoff-crowd'){
      if(b.ringTrade!=='shared'){b.wind--;b.trust--;}
      b.heat+=3;b.position='centre';motion='strike';
      text=b.ringTrade==='shared'?'He gives you the beat back and you come up on the chant. It carries into the back row.':'You come up on their chant. It carries into the back row.';
    } else if(move==='payoff-push'){
      b.wind-=2;b.wear++;b.heat+=3;b.trust--;b.position=b.matchThread==='ropes'?'centre':'ropes';motion='strike';
      if(b.sixBeat && heatBefore<=4)b.comebackStandout=true;
      text=b.matchThread==='ropes' ? 'He braces for the dropkick. You stay on your feet and take him the other way. It gets a cheer, but he wasn’t set for it.'
        : 'You leave the earlier setup behind and take the big opening. They’re up for the fall. You hit harder on the way down than you meant to.';
    } else {
      b.wind++;b.heat--;b.trust+=b.ringTrade==='took'?2:1;b.position='centre';motion='reset';
      text=b.ringTrade==='took'?'You hand him the next call. He gives you the middle and a breath once he knows you’ll listen. The crowd cools.':'You slow it down and catch your breath. The crowd cools.';
    }
  } else if (move==='crowd-ride' || move==='crowd-breathe') {
    b.rallySpent=true;
    if (move==='crowd-ride') {
      b.wind--; b.heat+=3; b.position='centre'; motion='strike';
      text='You come up on the kid’s next shout. Their row answers together. You turn the hold around on your feet and the people still sitting start to stand.';
    } else {
      b.wind+=2; b.heat-=2; b.comebackWaited=true; holdPhase=true;
      text='You stay down and take two good breaths. The kid tries another shout, but fewer people answer. Your legs are under you when you finally stand. The chant has gone.';
    }
  } else if (move === 'wait-crowd') {
    b.comebackWaited = true;
    b.wind++;
    holdPhase = true;
    const room = comebackCrowd(b);
    const delta = {quiet:-1,building:2,ready:-2}[room];
    if(room==='building' && !b.drill)b.trust--;
    b.heat += delta;
    motion = 'lock';
    text = {
      quiet:'You get one useful breath, but the room doesn’t come with you. Give them an exchange they can follow before they go back to talking.',
      building:'You hear the second row pick up the clap. He leaves you the opening, but knows you stretched out his call for another beat.',
      ready:'You wait while they’re already up. The clapping loses its beat and a few people sit down. You get your breath, but the big moment’s gone.'
    }[room];
  } else if (move === 'audible') {
    b.audibleUsed = true;
    const byRopes = nearRopes(b), gain = resetStaminaGain(b);
    b.position = 'centre';
    b.wind += gain;
    b.trust++;
    b.heat--;
    holdPhase = true;
    motion = 'reset';
    text = (byRopes ? 'He gives you a clean break. You step away from the ropes and meet again in the middle.'
      : 'He gives you a clean break. You stay in the middle and whisper the next call.') +
      (gain ? ' You catch your breath before you both go back to the same exchange.' : ' Your legs are fine. You use the break to get the next call straight.') +
      (heatBefore > 0 ? ' The front row quiets down a notch.' : '');
  } else if (b.format === 'rumble') {
    ({text, motion, result} = workRumble(b, move));
  } else if (b.liberty && b.phase === 1 && !b.libertyDealt && ['eat-stiff','fire-stiff','tell-ref'].includes(move)) {
    ({text, motion, result} = workLiberty(b, move));
  } else if (move === 'centre-cover') {
    b.position = 'centre';
    if(b.wind>0)b.wind--;
    else b.heat--;
    holdPhase = true;
    text = windBefore>0 ? 'You work the exchange a few feet in from the ropes. The referee checks there’s room for the count. The planned finish is still there.' :
      'You take the slow way back to centre. A few people sit back down, but you clear the ropes without spending another breath.';
  } else if (move === 'refuse-finish') {
    b.position = 'floor';
    b.trust = 0;
    if (b.tag) b.tag.sync = boutLimit(b.tag.sync - 2, 4);
    motion = 'walkout';
    result = {won:false, rep:-3, changedFinish:true, method:'countout'};
    text = b.tag ? 'You walk away from the ring. Robby comes after you, arguing while the ref counts to ten. The other team gets the match.' :
      b.mask ? 'You step through the ropes and keep walking. The referee gets to ten. Your opponent is still in the ring waiting for an explanation.'
      : 'You tell the referee you can’t continue. He checks you, then counts you out. Your opponent stays in the ring. Backstage nobody calls it a walkout. They call it a body that gave out.';
  } else if (move === 'read-opening') {
    b.trust++;
    if (b.caller==='veteran') {
      b.heat++; motion='bump';
      text='You recognise the '+(calledVeteranStrike(b)||'forearm')+' he uses to take over. You sell it cleanly and keep enough breath to get back up when he calls you.';
    } else if (b.caller==='bully') {
      b.wind++; b.position='ropes';
      text='You get a boot to the bottom rope before he can close the gap. The ref gets between you. You use the break to breathe, but the next exchange still starts by the ropes.';
    } else {
      b.heat+=2; b.wind--; motion='strike';
      text='He turns to mug at the front row. You catch the opening just as you saw earlier. The crowd comes with you. It costs you a step to get there.';
    }
  } else if (move==='signature-cover-two') {
    b.signatureTwo='spent'; b.heat+=delivery?.quality==='hit'?1:0; b.position='centre';
    holdPhase=true; motion='near-opp';
    text='The referee counts two. Your opponent gets a shoulder up and points to the middle. You still owe them the booked fall.';
  } else if (['bushido-kick-two','merc-slam-two','roster-signature'].includes(move)) {
    const timed=move!=='merc-slam-two', hit=!timed || ['hit','perfect'].includes(delivery?.quality);
    const name=move==='bushido-kick-two'?'360° flying heel kick':move==='merc-slam-two'?'Chokeslam':CIRCUIT_CLOSERS[b.circuitSignature];
    b.wind-=2; b.wear+=hit?2:1; b.heat+=hit?2:-1; b.position='centre';
    if(b.finish==='win') {
      result={won:true,rep:hit?4:1}; motion='pin-win';
      text=hit?name+'! You hook the leg. The referee counts the booked three.':
        'You miss the opening for the '+name.toLowerCase()+'. You take the short cover and keep the booked win.';
    } else {
      holdPhase=true;
      b.signatureTwo=hit?'cover':'spent';
      motion=hit?(move==='bushido-kick-two'?'strike':'slam'):'lock';
      if(hit)b.comebackStandout=true;
      text=hit?name+'! They’re down, but the booked win is still theirs. You can take a close two before giving them the finish.':
        'You miss the opening for the '+name.toLowerCase()+'. You won’t force another try. The booked finish is still on.';
    }
  } else if (move==='merc-chokeslam') {
    b.wind-=2; b.wear+=2; b.heat+=2; b.position='centre';
    result={won:true,rep:4}; motion='pin-win';
    text='You hold them up just long enough for the back row to see. The chokeslam shakes the canvas. You cover and the ref counts three. The room boos the result, just like the booker wanted.';
  } else if (move==='bushido-360') {
    const onBeat=delivery?.kind==='heel360' && ['hit','perfect'].includes(delivery.quality);
    b.wind-=2; b.wear+=2;
    if (delivery) b.heat+=onBeat?2:-1;
    motion='pin-win';
    result={won:true,rep:onBeat?4:1,...(onBeat?{heelKick:true}:{})};
    if(b.carny==='party' && b.production==='curfew')b.delivered=true;
    text=onBeat
      ? 'Your boots leave the mat. For one beat the room sees your back, then your blue headband whips around and the heel kick sends him flat. You land and cover. The referee counts three.'
      : 'You miss the opening for the kick. The front row sees you abandon the turn and take the short cover instead. The referee still counts the booked three.';
  } else if (move === 'crowd-cover') {
    const won=b.finish==='win';
    b.heat++;b.trust--;b.position='centre';
    result={won,rep:0};motion=won?'pin-win':'pin-loss';
    if(b.production==='curfew')b.delivered=true;
    text=won?'You show the front row the cover before you take it. They count along with the ref. Same three, no lift. Your partner has a word about making the last beat all yours.':
      'You turn toward the crowd before you go down for the cover. They count along with the ref. Same three, no lift. Your partner wanted the last beat all to himself.';
  } else if (move === 'technical-cover') {
    const won=b.finish==='win';
    b.wind--; b.wear++; b.trust++;
    result={won,rep:2}; motion=won?'pin-win':'pin-loss';
    if (b.format==='sprint' && b.production==='curfew') b.delivered=true;
    text=won ? 'He gives you the wrist. You roll through into the cover, and the crowd can follow the count. No lift, no big fall.'
      : 'He turns your wrist escape into a cradle. You keep your shoulders down for the agreed three without taking another fall.';
  } else if (move === 'safe-singles') {
    if(b.signatureTwo==='cover')b.signatureTwo='spent';
    const won=b.finish==='win';
    const afterRebound=nearRopes(b);
    if(afterRebound)b.position='centre';
    b.heat--;
    motion=won?'pin-win':'pin-loss';
    result={won,rep:1};
    if (b.production==='curfew') b.delivered=true;
    text = afterRebound ? (won
      ? 'You bring him away from the ropes and take the simple cover. No last lift. The ref counts the agreed three.'
      : 'You meet in centre ring. He takes a simple cover and you stay down for the agreed three.')
      : b.controlLostAt != null
      ? (won ? 'He calls a quick cover and goes down for you. Three. You get the agreed win without your big sequence.' :
        'He calls the quick cover in centre ring and takes the agreed three. That’s it. Your big sequence never happens.')
      : won ? 'You tell him you haven’t got the sequence in your legs. He gives you the simple cover in the middle. Same winner, no last lift.'
      : 'He hears the call. Instead of making you run it again, he gives the ref a clean, simple cover. The booked winner still gets three.';
  } else if (move === 'extra-finish') {
    ({text, motion, result} = workExtraFinish(b));
  } else if (b.phase === 3 && move === 'booked' && nearRopes(b)) {
    b.wind--;
    holdPhase = true;
    motion = 'rope-break';
    b.coverBroken = true;
    text = b.finish === 'win'
      ? 'The second count lands. Then the ref catches his boot on the rope. You have to get back up and call it again.'
      : 'Your boot is on the rope as he goes for the pin. The ref waves off the count. He looks over to ask where you want to call it again.';
  } else if (heelMayCut(b) && ['call-comeback','give-hope','sell-through','ask-opening','quick-counter','concede-cut'].includes(move)) {
    if (move === 'concede-cut') {
      b.cutoffState = 'conceded';
      b.letHim = true;
      b.position = 'centre';
      b.wind++;
      b.heat--;
      text = 'You nod to bring it home. He wanted the time. You gave it to him. The ref moves in for the agreed finish. A few people sit back before the count. They saw who asked to end it early.';
    } else if (move === 'ask-opening' || move === 'quick-counter') {
      const counter = move === 'quick-counter';
      const works = counter ? b.wind >= 2 && b.heat >= 3 : b.wind >= 1 && (b.trust >= 2 || b.heat >= 3);
      b.cutoffState = works ? 'recovered' : 'conceded';
      b.delivered = works;
      b.position = 'centre';
      if (counter) { b.wind -= 2; b.trust--; if (!works) b.wear++; }
      else if (works) { b.wind--; b.trust++; }
      b.heat += works ? 2 : -1;
      motion = works ? 'strike' : 'bump';
      text = works ? (counter
        ? 'You slip the next hold without throwing anything real. The front row gets the comeback it wanted. He follows you into the middle, but he doesn’t look pleased. You took the moment back.'
        : 'You ask him to leave you one opening. He hears the front row and gives it to you. You take the exchange in the middle, then nod for the booked finish. He wanted the time. The room made him share it.')
        : 'He keeps hold until the referee steps close to call the finish. The comeback is gone. You can still give them the ending you agreed to. He kept the time.';
    } else {
      const called = move === 'call-comeback';
      const worked = called && b.wind >= 2 && (b.trust >= 3 || b.agreedAdjustment);
      b.delivered = worked;
      b.cutoffState = worked ? 'recovered' : 'cut';
      b.position = 'centre';
      if (called) b.wind -= 2;
      else if (move === 'sell-through') b.wind += 2;
      b.heat += worked ? 3 : move === 'give-hope' ? 1 : -1;
      if (!worked && called) { b.trust--; b.wear++; }
      if (move === 'give-hope') b.trust++;
      motion = worked ? 'strike' : 'bump';
      holdPhase = !worked;
      text = worked ? 'He hears your call and gives you space. You take over where the crowd can see it, then leave him the booked finish.'
        : move === 'give-hope' ? 'You get a foot under you and the front row gets up with you. He takes you straight back down. That was a hope spot, not a comeback.'
        : move === 'sell-through' ? 'You stay down long enough to get your breath. He starts looking at the ref for the finish. If you want a comeback, this is your last opening.'
        : 'He takes you down before you finish the call and says to bring it home. You still have one chance to get the comeback back.';
    }
  } else if (move === 'squeeze-ok' || move === 'squeeze-slow') {
    b.wristChecked = move === 'squeeze-ok' ? 'ok' : 'slow';
    holdPhase = true;
    if (move === 'squeeze-slow') {
      b.wind++; b.trust++; b.heat--;
      text = 'You squeeze twice. He nods and keeps you in the hold a while longer, talking to the ref so the crowd thinks it’s part of the match. You get your breath back. The front row gets a bit restless.';
    } else if (b.wind >= 3) {
      b.trust++;
      text = 'You squeeze once, firm. He hears it in the grip: you’re fine. He picks the pace back up and trusts you with the next call.';
    } else {
      b.trust--; b.wear++;
      text = 'You squeeze once, but he can feel your arm shaking. He keeps going because you told him to, and the next bump lands on legs that weren’t ready for it.';
    }
  } else if (move==='merc-powerbomb') {
    b.wind-=4; b.wear+=2; b.heat+=4; b.heelSupport++; b.position='centre';
    motion='slam';
    text='The ring shakes under the sit-out powerbomb. Rocco stays down long enough for the boos to turn into calls for him to get up.';
  } else if (move==='expo-crossbody') {
    b.wind-=3; b.position='centre';
    if (delivery?.kind==='crossbody' && delivery.quality==='hit') {
      b.heat+=3; motion='strike';
      text='You leave the top rope as Damian turns. The crossbody lands and the fans walking past the stalls stop to look.';
    } else {
      b.wear++; b.heat--; motion='bump';
      text='Damian is out of range when you leave the corner. You land alone and need a breath. The match goes on; the booked finish hasn’t changed.';
      challengeMiss=true;
    }
  } else if (move==='nearfall-show'){
    b.heat++;
    if(balanceNearFall(b) && b.trust===0 && b.wind>0)b.wind--;
    else b.trust--;
    b.position='centre';
    motion='lock';
    text=b.heelLed||b.mask?'You make them think the babyface could take the cover, then pull the wrist back. You skip the fall but the front row gets the idea.':
      'You get close enough to make them think a cover is coming, then he pulls the wrist away. No count and no fall. He tells you to go straight to the finish.';
  } else if (exchange) {
    b.heat += exchange.quietOnly && b.heat >= 4 ? 0 : exchange.heat || 0;
    b.wind += exchange.wind || 0;
    b.trust += exchange.trust || 0;
    b.wear += exchange.wear || 0;
    if (exchange.position) b.position = exchange.position;
    if (exchange.lane && b.expoCrowdPlan) b.expoLane=exchange.lane;
    text = exchange.text;
    if (b.heelLed) b.heelSupport += exchange.support ??
      (['hope-feed','cut-visible'].includes(move) || move === 'hope-tease' && trustBefore >= 2 ? 1 : 0);
    motion = exchange.motion || (exchange.wear ? 'bump' : 'lock');
    if (move==='give-ash-finisher' && b.opponentStyle==='declan') npcAction='slam';
    if (move==='framehouse-slip') {b.delivered=true;b.reelTake='frame';}
    if(move==='shed-sell'){b.redgumPressure='sold';if(calledVeteranStrike(b))npcAction='strike';}
    if(move==='shed-intercept')b.redgumPressure='taken';
    if(move==='shed-cut-deal')b.redgumPressure='deal';
    if(['shed-break','shed-go-home'].includes(move))b.redgumPressure='changed';
    if(['shed-arm-drag','shed-rally','shed-steal-back','shed-deal-counter'].includes(move))b.redgumSpot=true;
  } else if (move === 'trained') {
    b.prep.drilled = false;
    if (b.tag) {
      b.tag.lane = true;
      ({text, motion, result} = workTag(b, 'pair-hot'));
      text = 'You make room for the tag exactly as you drilled it. ' + text;
    } else {
      b.heat++;
      b.trust++;
      if (b.phase === 2) b.wind++;
      motion = 'strike';
      if (b.format === 'sprint' && b.production === 'camera') b.delivered = true;
      text = b.format === 'sprint'
        ? (b.production === 'camera' ? 'You hit the opening sequence in the lit corner. The camera gets it, and you still have your breath.'
          : 'You hit the opening sequence clean and get through it with your breath intact.')
        : 'You recognise the hold from training. The escape gets you to your feet without having to lift anybody.';
    }
  } else if (b.tag) {
    if (move==='pair-fresh-finish' || move==='pair-recall-finish') {
      b.tagFinishReset=true;
      holdPhase=true;
      b.heat--;
      if (move==='pair-fresh-finish') {
        b.tag.legal=b.tag.legal==='you'?'johnny':'you';
        b.tag.lane=false;
        b.tag.sync=Math.max(1,b.tag.sync);
        motion='tag';
        text='You let the ref see the hand slap. The fresh wrestler gets in. The other team backs up for one hold so everyone hears the call. Same winner, new legal wrestler.';
      } else {
        b.tag.sync=1;
        motion='reset';
        text='You come back to a hold everybody knows. Robby repeats the call from the apron. The other team nods. You can go to the agreed finish now.';
      }
    } else if (move==='pair-simple') {
      const won=b.finish==='win';
      b.heat--; motion=won?'pin-win':'pin-loss';
      text=won
        ? 'You call for a simple cover instead of the sequence. The legal wrestler gets three without asking tired legs for another run.'
        : 'Robby passes the call. The other team takes a simple cover on the legal wrestler. The ref counts three for the team that was meant to win.';
      result={won,rep:1};
    } else ({text, motion, result} = workTag(b, move, delivery));
  }
  else if (partyBooking(b) && (move==='lock'||move.startsWith('party-'))) {
    if (move === 'lock') {
      b.heat++;b.trust+=2;b.wind--;
      text='You tie up slow. The front row leans in, and your opponent settles into your pace.';
    } else if (move === 'party-hat') {
      b.heat += 3; b.trust--; b.wind--; motion = 'strike';
      text = 'You pluck the paper hat off the birthday kid and put it on yourself. Twenty children scream at once. Your opponent points at you like a sheriff, and now the whole lawn knows what this match is about.';
    } else if (move === 'party-chop') {
      b.heat += 3; b.wind--;b.partyOpenedWithKid=true;
      text = 'You take him down to one knee and wave the birthday kid through. Three little chops, three enormous reactions. The lawn erupts.';
    } else if (move === 'party-high-five') {
      b.heat -= heatBefore>=4 ? 1 : 0; b.wind+=2; b.trust--;
      text = 'You walk the apron slapping every small hand that reaches up. You get your breath back.'
        + (heatBefore>=4 ? ' The front row keeps smiling, but the rest of them stop shouting while they wait for the next exchange.' :
          ' One kid comes back for a second go. You take the extra breath before getting back to the match.');
    } else if (move === 'party-kid-help') {
      b.partyKid = partyKidReady(b) ? 'hero' : 'froze';
      if (b.partyKid === 'hero') {
        b.heat += 3; b.wind--; motion = 'strike';
        text = 'You bring your opponent down to one knee and wave the birthday kid in. The kid lets three little chops fly. Your opponent sells each one bigger than the last. His mum is filming with both hands.';
      } else {
        b.heat--; b.wind--; holdPhase = false;
        text = 'You wave the birthday kid over. He looks at the ring, looks at your opponent, and hides behind his mum’s legs. Nobody had warmed him up to it. The spot dies and you get up again.';
      }
    } else if (move==='party-chant') {
      const quality=delivery?.kind==='party-clap' ? delivery.quality : 'untimed';
      const synced=['hit','perfect'].includes(quality);
      b.heat+=synced ? 3 : quality==='untimed' ? 2 : -1;
      b.trust--;
      text=synced ? 'You clap right with the kids. Their chant carries over the fence. Your opponent wants to get on with it, but the lawn is yours.'
        : quality==='untimed' ? 'You let the front row keep their chant. Your opponent has to wait for your call.'
        : 'You clap out of time. The front row tries to follow you and the chant falls apart. Your opponent taps your wrist: “Finish.”';
    } else if (move === 'party-rope-break') {
      b.wind++;b.position='ropes';b.partyGentle=true;motion='rope-break';
      text='You get a hand to the bottom rope where the ref can see it. He calls the break. You get a breath without another bump.';
    } else if (move === 'party-test-strength') {
      b.heat+=2; b.trust++; b.wind-=2; b.partyGentle=true;
      text='He leans in. One kid yells, “Push back!” The whole front row joins in.';
    } else if (move === 'party-gentle') {
      b.heat++; b.trust+=2; b.wind--; b.partyGentle=true;
      text = 'You make a meal of one big stomp. Three kids copy you. Your opponent takes the light fall you agreed on, and the parent gives you a thumbs-up.';
    } else {
      b.heat += 4; b.wind--; b.trust--; b.wear += 2; b.partyRough = true; motion = 'bump';
      text = 'You take the big back bump the uncle keeps calling for. There’s no spring in a ring on a lawn. The kids cheer, the uncle claps, and the parent puts a hand over the youngest one’s eyes.';
    }
    if (b.phase===1 && shortMatchPsychology(b) && move!=='party-big-bump')
      text+=move==='party-test-strength' ? ' He breaks the grip and catches your wrist.' :
        move==='party-rope-break' ? ' You step off the ropes and he takes the wrist again. The kids want you to get free.' :
        ' He straightens up first and takes your wrist. The kids shout for you to get free.';
  }
  else if (b.phase === 0) {
    if (move === 'lock') {
      if(useOpeningHoldBalance(b) && b.heat===6 && b.trust>=3)b.wind++;
      b.heat++; b.trust++;
      if (usesRingTrades(b) && !useOpeningHoldBalance(b)) b.wind--;
      text = 'You trade holds until the front row starts following the hands. He relaxes his grip. You can work with that.';
    } else if (move === 'chest-chop') {
      b.wind--;b.heat+=chopOnBeat?2:1;b.position='centre';motion='strike';
      text=chopOnBeat
        ? 'The chop cracks on cue. He staggers, freezes, then looks down. The front row winces in unison.'
        : 'The chop lands. He rocks back, takes a beat to shake it off, then comes up ready again.';
    } else if (move === 'rush') {
      b.heat += 3; b.wind -= 2; motion = 'strike';
      text = 'The dropkick takes him off his feet. The front row barks. You’ve spent your biggest surprise inside thirty seconds.';
    } else if (move === 'heel') {
      b.heat += 2; b.wind--;
      b.delivered = true;
      text = 'You tell his corner they can carry him back to the car. The boys he came with start the chant for him. The rest of the room picks it up.';
    } else if (move === 'frame-open') {
      b.wind--;
      b.heat += 2;
      b.delivered = true;
      motion = 'strike';
      text = 'You take the first exchange across the light. The operator stays with both of you, then the ref holds up one finger for the exchange you have left.';
    } else {
      b.heat += b.caller === 'showboat' || b.ring === 'cold' ? (useOpeningHoldBalance(b)?1:2) : 0;
      b.wind++;
      if (move==='play' && usesRingTrades(b)) b.trust--;
      text = b.caller === 'showboat'
        ? 'You get the kids pointing at him. He points right back and argues with a seven-year-old.'
        : b.ring === 'cold'
          ? 'You pick out the loudest kid and get him chanting. The people behind him stop walking.'
          : 'You cup an ear. A bloke near the door takes the opportunity to order another sausage.';
    }
  } else if (b.interruptions && Object.hasOwn(INTERRUPTION_CALLS, move)) {
    const call = INTERRUPTION_CALLS[move];
    b.heat += call.heat || 0;
    b.wind += call.wind || 0;
    b.trust += call.trust || 0;
    b.wear += call.wear || 0;
    text = call.text;
    motion = call.wear ? 'bump' : 'lock';
  } else if (b.phase === 1 && b.botchedSpot) {
    b.spotResponse = move;
    if (move === 'retry-spot') {
      b.wind -= 2;
      if (canGiveCalHisFullSpot({...b,wind:windBefore})) {
        b.fullSpotSaved=true;
        b.heat += 2;
        b.trust++;
        motion = 'bump';
        text = 'You give him a clean lane and wait for the call you heard backstage. He gets it this time. The front row cheers, even if a few of them knew exactly what was coming.';
      } else {
        b.heat--;
        b.wear++;
        motion = 'bump';
        b.position='centre';
        text = 'He misses it again and you take an awkward bump getting out of his way. Someone starts counting the attempts. Cal stops asking, catches the ref’s eye and calls the short cover. The agreed finish is still on.';
      }
    } else if (move === 'shorten-spot') {
      b.heat += b.cobraReset ? 2 : 1;
      b.trust++;
      b.wind--;
      motion = 'strike';
      text = b.cobraReset
        ? 'You use El Dragon’s reset. You tell Cal to skip the turn and move into range so he can hit the simpler version. It still looks like his idea. The room finally buys it.'
        : 'You whisper “skip the turn” and give him the opening. Cal takes it. He still gets his moment, and the front row has stopped counting.';
    } else {
      b.heat += 2;
      b.trust -= 2;
      motion = 'strike';
      text = 'You pull him into the next exchange. The crowd comes back with you. Cal goes along with the call, but he won’t look at you after the bump.';
    }
  } else if (isBraydenCutoff(b,move)) {
    b.wind--;b.heat++;b.wear++;b.position='corner';motion='bump';npcAction='strike';
    text='Brayden cuts you off with the kick before you can get going. It gets a quick pop, but you’re down in the corner and he’s still in charge.';
  } else if (b.phase === 1 && b.format === 'sprint' && !shortMatchPsychology(b)) {
    if (move === 'turn-centre') {
      b.position = 'centre';
      b.trust++;
      b.wind++;
      if (usesRingTrades(b)) b.heat--;
      text = 'You trade the wrist back and forth until he follows you into the middle. He gives the ref a nod. You’ve got room for the finish and a moment to breathe.';
    } else if (move === 'turn-counter') {
      const worked = b.wind >= 2 && b.trust > 0;
      b.wind -= worked ? 2 : 1;
      b.heat += worked ? 2 : -1;
      b.wear += worked ? 0 : 1;
      motion = worked ? 'strike' : 'bump';
      text = worked
        ? (nearRopes(b) ? 'You catch him on the rebound. The front row comes up, but you’re both still a step from the bottom rope.'
          : 'He gives you half a step and you catch him on the turn. The ref waits for the front row to sit down again.')
        : 'You get there late and take the landing yourself. He puts a hand out, then checks where the ref wants you for the finish.';
    } else {
      b.position = 'centre';
      b.trust++;
      b.heat++;
      b.wear++;
      motion = 'bump';
      text = 'You give him three quick shots and drop in the middle. One of the kids starts yelling for you to get up. Your back would happily stay down.';
    }
  } else if (b.phase === 1) {
    if (move === 'npc-receive-slam') {
      const plan=incomingSlamPlan(b);
      b.wind-=plan.wind;b.heat+=plan.crowd;b.wear+=plan.wear;b.trust+=plan.trust;
      b.position='centre';motion='bump';npcAction='slam';
      text=b.opponentStyle==='nate' ? 'Nate takes you to the middle before the hip toss. You land lightly and he leaves you room to make the next call.' :
        b.opponentStyle==='duke' ? 'The Duke puts his full weight behind the slam. The room comes up with the canvas. You stay flat a moment and catch your breath.' :
        'You give him the '+NPC_RING_STYLES[b.opponentStyle].slam+' you called. The canvas thuds, and the front row finally looks up. You stay down for a breath. The finish stays as booked.';
    } else if (move === 'ropes' && b.ring === 'tight' && !b.checked) {
      b.wind--; b.wear++; motion = 'bump';
      text = 'You reach for the rope. He’s between you and the ref, who never sees your hand. You have to take the bump anyway.';
    } else if (move === 'sell' && b.ring === 'tight' && b.caller === 'bully' && !b.checked) {
      b.heat++; b.trust++; b.wear++; motion = 'bump';
      text = 'You go down on the first shot. The ref gets between you and the next one, and the front row lets him hear about it.';
    } else if (tradeResponse==='shared') {
      b.heat++; b.trust+=2; b.wind--; b.wear++; motion='bump';
      text='You give him the shot you called. The front row buys it. It costs a bump, but he knows you’ll give him his part of the match.';
    } else if (tradeResponse==='took') {
      b.heat+=2; b.trust--; b.wind--; b.wear++; motion='strike';
      text='You cut in before his shot and get the bigger cheer. He keeps working, but he knows you took the moment he was promised.';
    } else if (tradeResponse==='paced') {
      b.wind+=2; b.heat--; motion='lock';
      text='The ref gets the break. You take two good breaths without another bump, but the crowd quiets while you reset.';
    } else if (move === BOUT_CALLERS[b.caller].best) {
      b.heat += 2; b.trust++; b.wind += move === 'cutoff' ? -1 : move === 'ropes' ? 2 : 1;
      b.wear += move === 'sell' ? 1 : 0;
      motion = move === 'sell' ? 'bump' : move === 'cutoff' ? 'strike' : 'lock';
      text = BOUT_CALLERS[b.caller].payoff;
    } else if (move === 'ropes') {
      if (!b.checked) b.heat--;
      b.wind += 2;
      text = b.checked ? 'The ref sees the rope straight away. Your opponent backs off long enough for you to get two good breaths.'
        : 'The ref gets the break. You get two good breaths, but the crowd goes quiet waiting for him to let go.';
    } else {
      b.wind--; b.trust--; b.wear += 2; motion = 'bump';
      text = move === 'sell'
        ? 'You go down, but he’s already on top of you calling for another fall. That one lands a little harder.'
        : 'He sees you coming and takes you straight back down. On the way past he says, “Listen.”';
    }
  } else if (b.phase === 2) {
    if (move === 'suplex') {
      b.wind-=2;b.heat+=heatBefore<2?2:3;b.wear++;b.position='centre';motion='slam';
      b.comebackStandout=true;
      text='You take the grip. He gives you the lift, hangs for a beat, then you both snap down to the canvas. The front row jumps at the landing.';
    } else if (move === 'steady-comeback') {
      b.heat++;
      b.trust++;
      motion = 'strike';
      if(groundedWrestlingCalls(b)) {
        b.position='centre';
        text='He leans into the wristlock. You turn it over into an arm drag without asking your legs for a lift. He rolls up and gives you the next call.';
      } else text = 'You take the wrist and stay on your feet. He gives you a clean exchange. It’s enough for the crowd to see who’s back in it.';
    } else if (move === 'catch-showboat') {
      b.wind--; b.heat += 3; b.trust--; motion = 'strike';
      text = 'He turns to milk the applause. You step into the opening and take the room back without lifting him. When he turns back around, they’re cheering you. “That was my bit,” he says under his breath.';
    } else if (move === 'wrap') {
      b.wind++;
      b.delivered = true;
      b.heat--;
      text = 'You take a hold and give him the finish cue. No last big spot, and you make the deadline. The room quiets a little.';
    } else if (move === 'frame') {
      if (b.wind >= 2 && b.trust > 0) {
        b.wind -= 2; b.heat += 2; b.delivered = true; motion = 'strike';
        text = 'He follows you a step across the ring. The comeback lands against the lit corner with both faces in shot.';
      } else {
        b.wind--; motion = 'bump';
        text = 'You point him towards the camera, but he’s already moving. The operator gets the back of a turnbuckle and most of your stumble.';
      }
    } else if (move === 'slam' && b.ring === 'soft' && !b.checked) {
      b.wind -= 2; b.heat--; b.wear += 3; motion = 'bump';
      text = 'The mat gives in the corner. He gets his boots down and you take a knee. A hot comeback turns into a quiet reset.';
    } else if (move === 'slam' && liftPlan && delivery.quality==='late') {
      b.wind--; motion = 'reset'; b.position = 'centre';
      text = 'The lift isn’t there. You let him put both boots down and clear the space instead of forcing it. You spend a breath setting up, but neither of you takes a fall.';
    } else if (move === 'slam' && b.wind >= 3 && b.trust > 0) {
      if (!b.drill && canReadComeback(b) && comebackCrowd(b)==='quiet')b.earlyComeback=true;
      const wear = comebackLiftWear(b);
      b.wind -= 3; b.heat += canReadComeback(b) && comebackCrowd(b) === 'quiet' ? 1 : 3; b.wear += wear; motion = 'slam';
      if (!b.drill && !b.mask) b.comebackStandout = true;
      text = isDamianSuplex(b) ? 'Damian goes up on the call. The snap suplex lands flat in the centre and the ringside chairs scrape back.' : wear===0 ? 'He trusts you with his body. On your count he jumps with you, and the slam looks twice as big as it felt. The chairs scrape back all at once.'
        : b.drill
        ? 'Your partner pushes off when you call it. You turn him over clean.'
        : b.ring === 'soft'
        ? 'You get him onto the firm side you marked. He plants both feet and goes slack on purpose. You have to lift him without any help. When you finally turn him over, the whole room hears the boards.'
        : 'He plants both feet and gives you no lift at all. He goes deadweight on purpose, making you haul every kilo yourself. You turn him over anyway, and the chairs scrape back all at once.';
    } else if (move === 'slam') {
      b.wind -= 2; b.heat--; b.trust--; b.wear += 3; motion = 'bump';
      text = 'You get him halfway up. He feels it going and drops to his feet. You take the awkward landing.';
    } else if (move === 'flash') {
      if (!b.drill && b.wind>0 && canReadComeback(b) && comebackCrowd(b)==='quiet')b.earlyComeback=true;
      const fed = !b.drill && b.sixBeat && !b.tag && b.trust >= 4 && canReadComeback(b);
      b.wind--; b.heat += (canReadComeback(b) && comebackCrowd(b) === 'ready' ? 2 : 1) + (fed ? 1 : 0);
      b.trust++; motion = 'strike';
      text = canReadComeback(b) && heatBefore >= 4
        ? 'You hit the quick sequence on their clap. The room pops for the timing. You didn’t need the big lift.'
        : 'Wrist, escape, quick clothesline. You get them looking without putting either of you through the boards.';
      if (fed) text += ' He feeds you every shot like he promised, bigger than you could have asked for.';
    } else {
      b.wind += 2;
      b.heat--;
      if (heatBefore<=1)
        text = 'You get your breath. A few people clap once, then somebody starts talking about where they’re parking.';
      else
        text = 'You take a knee to get your legs back under you. The claps die down a little while you’re catching your breath.';
    }
  } else if (b.phase === 4) {
    if (move === 'two-rope') {
      b.wind--; b.heat+=2; b.trust--; b.position='centre';
      motion='rope-break';
      text='His cover looks good enough for three. At two your boot just catches the bottom rope. The referee sees it and waves the count off. He wanted the kick-out in the middle; you use the break to get there.';
    } else if (move === 'go-home') {
      const measured=balanceNearFall(b);
      b.heat--;
      if(measured)b.position='centre';
      if(measured && windBefore===6)b.trust++;
      else b.wind+=measured?2:1;
      text = measured
        ? 'You lead him into a wrist hold in the middle and call the finish. '+
          (windBefore===6?'You agree who goes first without taking another fall.':'You get your legs back without taking another fall.')+
          (heatBefore>0?' A few people sit back down.':'')
        : 'You settle into a wrist hold and call the finish. You get a breath without taking another fall. A few people sit back down.';
    } else if (b.wind >= (move === 'give-two' ? 2 : 3) && b.trust > 0) {
      b.wind -= move === 'give-two' ? 2 : 3;
      b.heat += move === 'give-two' ? 2 : 3;
      if (move === 'give-two') {
        b.trust++;
        b.gaveNearFall = true;
        motion = 'near-you';
        text = 'He hooks the leg. You wait until the second count has landed before you turn a shoulder. Someone at the front swears the ref was slow.';
        if(earnedScramble){
          b.kickoutScramble=true;
          text+=' You turn with the shoulder and come out with the arm. There’s a counter if you want it.';
        }
      } else {
        motion = 'near-opp';
        text = 'You fold him up. The third slap gets halfway down before his shoulder comes up. Two people have already started shouting that you won.';
        if(!b.drill && !b.tag && !b.storySpot && !b.carny && !b.inRingInjury){
          const reply=applyStoryKickout(b);kickoutStyle=reply.kind;
          text='That was close. '+reply.line;
        }
      }
    } else {
      b.wind--; b.wear += 2; b.trust--; motion = 'bump';
      text = 'The cover comes a beat early. You knock knees trying to get into place and the ref tells both of you to take it home.';
    }
  } else if (b.format === 'timed' && move==='bell-countdown'){
    b.heat++;b.trust--;b.position='centre';
    result={won:false,draw:true,rep:0};motion='lock';
    if(b.production==='curfew')b.delivered=true;
    text='You stay on your feet and get the front row counting the last seconds instead of trying to force a cover. The bell ends it as a draw. Your partner wanted to get the last hold in.';
  } else if (b.format === 'timed') {
    const triedPin = move === 'last-pin';
    const won = triedPin && surprisePinLands(b);
    const safe = !triedPin && (move==='bell-hold' || !b.wind || !b.trust);
    const rep = triedPin ? surprisePinRep(won) : safe ? 1 : 3;
    if (triedPin) b.wear += won ? 1 : 2;
    if (!triedPin && safe && move==='bell-hold') b.heat--;
    if (!triedPin && !safe) {
      b.wear++;
      b.wind--;
    }
    if (b.production === 'curfew' && !triedPin) b.delivered = true;
    motion = won ? 'pin-win' : 'lock';
    text = won ? 'The ref’s hand hits three just before the bell. Your opponent looks straight at the booker. That wasn’t the call.' :
      triedPin ? 'The bell interrupts the count. He rolls out and asks why you tried to change the finish.' :
      safe ? 'You get a clean break. The bell goes while you’re both upright and the ref calls it a draw.' :
      'You both scramble for a cover. The bell cuts it off before either of you can get three. The front row wants another minute.';
    result = { won, draw:!won, rep, changedFinish:triedPin };
  } else {
    let fumbled = false, won = b.finish === 'win', rep = 3, finishFlare=null;
    if (move === 'steal') {
      won = surprisePinLands(b);
      rep = surprisePinRep(won);
      b.wear += won ? 1 : 3;
      text = won
        ? 'You catch both shoulders and get three. The crowd bites. Your opponent is already through the curtain telling the promoter you changed the finish.'
        : nearRopes(b) ? 'He gets a boot on the rope. He knows what you tried, so he pulls you to the middle and takes the fall himself.'
        : 'He feels you change the grip, kicks out and stacks you hard. You hear three while you’re still trying to breathe.';
      b.position = 'centre';
    } else if (!bookedFinishReady(b)) {
      fumbled = true; won = false; rep = -1; b.wear += 2;
      text = 'You’re half a beat out of sync. He waves off the planned spot, puts you on your back and gets the count. It looks a lot less graceful from the front row.';
    } else {
      const earned = b.heat >= 4 && b.trust >= 3;
      if (move==='booked') {
        const load=bookedCoverLoad(b);
        b.wear+=load.wear;
        finishFlare=load.site;
      }
      text = won
        ? (earned ? 'You take the last exchange at the pace you agreed. The room is still loud from the work you did. He leaves you room to hook the leg. One. Two. Three.'
          : 'You take the last exchange at the pace you agreed. He leaves you room to hook the leg. One. Two. Three.')
        : b.drill ? 'You give him the opening you practised. He pulls up one of your legs to hold your shoulders down. You let the referee count to three.'
        : b.kestrelPlanTalked === false
          ? 'You knew he was meant to win, but you never agreed on the final move. He calls it quietly now. You follow his lead and let him pin you for three.'
          : (earned ? 'You give him a clear opening for his finishing move. The room is still with you from the work you did. He pulls up one leg and holds your shoulders down. You let the ref count to three.'
            : 'You give him a clear opening for his finishing move. He pulls up one leg and holds your shoulders down. You let the ref count to three.');
    }
    motion = won ? 'pin-win' : 'pin-loss';
    if (finishFlare) text+=' You get the count, but the last exchange makes the old injury flare.';
    result = { won, rep, fumbled, ...(finishFlare?{finishFlare}:{}) };
    if (b.format === 'sprint' && b.production === 'curfew' && move !== 'steal') b.delivered = true;
  }
  if (b.phase===2 && !holdPhase && ['all','trade'].includes(b.reelPlan) && !b.reelDelivered) {
    b.reelShortchanged=true;
    b.trust--;
    text+=' He asks where the move you promised went. He’s slower to follow your next call.';
  }
  if (b.trust > 3 && trustBefore <= 3 && routineTrustCapped(b, move)) b.trust = Math.max(trustBefore, 3);
  // Timing never changes the booked winner or overrides a move that fell apart.
  // Apply it before wear, meter deltas and streaks are finalised.
  if (delivery && !result?.fumbled && !result?.method && !result?.changedFinish) {
    const {kind,quality} = delivery, clean = quality === 'hit' || quality === 'perfect';
    if (controlCutoffEnabled(b) && (
      kind==='lift' && liftPlan && quality==='late' ||
      kind==='chain' && chainChallengePlan(b,move) && quality==='miss' ||
      kind==='clap' && move==='flash' && ['early','late','miss'].includes(quality)
    )) {
      challengeMiss = true;
      b.heat = heatBefore - 1;
      if (kind==='chain') {
        // A missed cue costs one extra breath at most, never an overreach roll.
        if (b.wind>0) b.wind--;
        b.trust=trustBefore;
        motion='lock';
        text='You lose the call halfway through. He holds you there until you find your place. The hesitation costs a breath and the front row sits back.';
      } else if (kind==='clap') {
        b.trust=trustBefore;
        motion='lock';
        text='You come up off the beat. He closes the opening and keeps you in the hold. The front row drops out of the clap.';
      } else text+=' The front row sits back.';
    }
    if (clean && (kind === 'clap' && move === 'flash' && motion === 'strike' ||
        kind === 'timing' && (move === 'booked' && result || move === 'slam' && motion === 'slam') ||
        kind === 'nearfall' && move === 'give-two' && motion === 'near-you')) {
      b.heat++;
      text += kind === 'clap' ? ' You come up on the clap. The next row joins in.' :
        ' The timing is clean. The room gives you a little more.';
    }
    if (kind==='timing' && move==='booked' && result && !clean && ['early','late','miss'].includes(quality)) {
      b.heat--;
      text += ' The count is still good, but the front row misses the beat and quiets down.';
    }
    if (clean && (kind === 'lift' && liftPlan && motion === 'slam' ||
        kind === 'chain' && chainChallengePlan(b,move))) {
      b.wind++;
      text += kind === 'lift' ? ' You get him over without using the last of your breath.' :
        ' You remember the full call without stopping to check. One breath saved.';
    }
    if (clean && kind === 'nearfall' && move === 'take-two' && motion === 'near-opp') {
      b.wind++;
      text += ' You shift your weight instead of squeezing harder and save a little breath.';
      if(balanceNearFall(b) && heatBefore>=5 && !b.comebackStandout){
        b.comebackStandout=true;
        text+=' The front row thought that was three. That close call is the bit they’ll remember.';
      }
    }
    if (kind === 'tuck' && tuckShot) {
      if (clean) {
        b.wear = Math.max(wearBefore, b.wear - 2);
        text += ' You saw the shoulder drop and slipped the worst of the shot. It clips you, but you stay in the match.';
      } else if (quality === 'flinch') {
        b.heat--;
        text += ' You flinched at his fake before the real one came. The front row saw you flinch.';
      }
    }
    if (kind === 'rope' && ['ropes','heel-crawl-rope'].includes(move) && motion !== 'bump') {
      motion = 'rope-break';
      if (clean && move === 'heel-crawl-rope') {
        b.wind++;
        text = 'Your hand closes on the bottom rope. The ref backs them off and lets you get another breath. They’re still getting the three when you come back to the middle.';
      } else if (clean) {
        b.heat = Math.max(heatBefore,b.heat);
        text = 'You drag yourself across the mat and get a hand round the bottom rope. The ref calls the break. The front row stays with you.';
      } else if (quality === 'late') {
        b.wear++;
        text = 'You reach from the canvas, but they get one more shot in before your hand finds the rope. The ref finally calls the break. You’ll feel that one later.';
      }
    }
  }
  const lostTheOpening = challengeMiss || motion==='bump' && ['slam','cutoff','frame','ropes'].includes(move);
  if (controlCutoffEnabled(b) && [1,2].includes(b.phase) && !result && !holdPhase && lostTheOpening && b.wind<=0) {
    b.controlLostAt=b.phase;
    b.position='centre';
    b.skippedNearFall=true;
    if (motion!=='bump') motion='reset';
    text+=' You’re out of breath. He takes over, walks you to centre and calls the short finish. The rest of your sequence is gone.';
  }
  const jumpedForBreath=breatherChance>0 && !result && random()*100<breatherChance;
  if (jumpedForBreath) {
    b.wind=windBefore; b.heat=heatBefore; b.trust=trustBefore;
    b.wear=Math.max(b.wear,wearBefore+2); b.position='centre';motion='bump';npcAction='slam';holdPhase=false;
    const slam=NPC_RING_STYLES[b.opponentStyle]?.slam || 'body slam';
    text='You call for a breath. He hears you, then takes his highlight anyway. The '+slam+' puts you flat. You don’t get the breather.';
  }
  const cleanBreak = delivery?.kind === 'rope' && delivery.quality === 'hit' && motion !== 'bump';
  if (frameCutoffCrowd(b,holdPhase,result,move)) {
    text += move==='cut-rest'
      ? ' The noise softens while you take your breath. A few at ringside are still calling for you.'
      : heatBefore>b.heat
        ? ' The roar falls to scattered claps. They’re watching for the moment you get back up.'
        : ' The front row keeps clapping, waiting for you to get back up.';
  } else if (!challengeMiss && !cleanBreak && crowdDrifts(b, {heatBefore, holdPhase, result, move})) {
    b.heat--;
    text += ' ' + CROWD_DRIFT_LINE;
  }
  b.wear=Math.max(b.wear, wearBefore + minimumContactWear(b,move,motion,result,playerLegal));
  // Count the landing before rest softens its wear. A lifted opponent is not
  // a bump taken by the player. A deliberately eased cover is not a hard fall.
  if (motion === 'bump' || motion === 'near-you' ||
      (motion === 'pin-loss' && playerLegal && !['return-cover','technical-cover','safe-singles','crowd-cover','pair-simple','injury-adjust','heel-finish-simple','war-cradle','war-payoff'].includes(move))) {
    b.takenBumps = (b.takenBumps || 0) + 1;
  }
  if (b.prep?.rested && b.wear > wearBefore) {
    b.prep.rested = false;
    delete b.prep.staminaGain;
    b.wear--;
    text += ' The rest paid off. You shake it off without carrying the whole knock into tomorrow.';
  }
  // Low Stamina before an exchange makes incoming contact harder to absorb.
  // Safe breaks, clean offence and a bump taken by the legal partner don't count.
  const fatigue=playerLegal && isGassed(windBefore) && b.wear<12
    && !b.drill && b.storySpot!=='recoveryHeel' && result?.method!=='medical'
    && (motion==='bump' || motion==='near-you');
  if (fatigue) {
    b.wear++;
    text += ' You were out of breath when it landed. The knock takes more out of you.';
  }
  b.wear=Math.min(12,b.wear);
  // Check the raw balance before clamping. A no-cost cover, a safe reset and
  // spending exactly what you have are not overreach, even at zero afterwards.
  const yours = Math.max(0, -b.wind);
  const partners = b.tag ? Math.max(0, -b.tag.wind) : 0;
  const short = Math.max(yours, partners);
  const spent = yours || !partners ? windBefore - b.wind : tagBefore.partnerWindBefore - b.tag.wind;
  const regional=jumpedForBreath && canAssessRingInjury(b) && (b.strain?.back||0)<8 ? {site:'back',load:Math.min(2,8-(b.strain?.back||0))} :
    regionalMoveLoad(b,move,{windBefore,wearBefore,motion,delivery});
  const riskSpot=(!b.tag && !b.drill && b.sixBeat && REGIONAL_MOVES[move])
    || (move==='slam'||motion==='slam'?'shoulder':'back');
  const risk = short ? {
    short, spent, partner:!yours, ...(yours?{riskSpot}:{}), wear:yours ? Math.max(0, Math.min(12-b.wear, short >= 2 ? 2 : 1)) : 0,
    chance:Math.min(65, (short === 1 ? 18 : short === 2 ? 38 : 50)
      + (yours && (b.flare || b.bumpFatigue) ? 10 : 0)
      + (yours && Object.keys(b.strain || {}).length ? 8 : 0))
  } : null;
  if (preview === 'choice') {
    const nextPhase=holdPhase ? b.phase : nextBoutPhase({...b,last:{move}});
    const next = result ? '' : canOpenGroundDrop(b,move,motion) ? 'ground-follow-up'
      : earnedScramble && b.kickoutScramble ? 'kickout-scramble'
      : move==='cut-wrist-switch' && b.storyWrist ? 'story-wrist-comeback'
      : move==='rebound-send' ? 'rebound'
      : move==='shane-feed-focus' && b.shaneCue==='offered' ? 'shane-cue'
      : move==='pair-hope-signal' && b.tag.cornerCue ? 'tag-corner-slip'
      : move==='pair-corner-slip' ? 'tag-lane-open'
      : b.kickoutReply ? 'reply-'+b.kickoutReply
      : kickoutStyle ? (b.position==='ropes'?'rival-ropes':kickoutStyle==='power'?'quick-two':kickoutStyle==='technical'?'technical-two':kickoutStyle==='show'?'show-two':'centre-two')
      : ['lawn-cut-cake','shed-go-home'].includes(move) ? 'short-finish'
      : b.format==='feature' && b.phase===2 && nextPhase===3 ? 'skip-near-fall'
      : ['rebound-catch','rebound-clothesline','rebound-dropkick'].includes(move) && nextPhase===4 ? 'near-fall' : '';
    return {risk, regional, fatigue, next, finish:!!result, madeCurfew:!!b.delivered && !!result && !result.changedFinish && !result.fumbled && !result.method, delta:{
      Stamina:boutLimit(b.wind,6)-windBefore, Crowd:boutLimit(b.heat,6)-heatBefore, Trust:boutLimit(b.trust,4)-trustBefore,
      'Robby Stamina':b.tag ? boutLimit(b.tag.wind,6)-tagBefore.partnerWindBefore : 0,
      Teamwork:b.tag ? boutLimit(b.tag.sync-(risk?.partner ? (random()*100<risk.chance ? 2 : 1) : 0),4)-tagBefore.syncBefore : 0,
      'Body wear':-(b.wear-wearBefore+(risk && !risk.partner ? risk.wear : 0)),
      ...(!b.drill && !b.mask && (hasTagPsychology(b) || b.tagFullArc || result)
        ? {'Base Rep':(b.tagCraftRep||0)-tagRepBefore+(result?.rep||0)} : {})
    }};
  }
  if (preview) return risk;
  const moveStrain={};
  if (regional) moveStrain[regional.site]=regional.load;
  if (!result && canAssessRingInjury(b) && move==='eat-stiff' && regional?.load===3) {
    const faceHit=random();
    if (faceHit<.05) moveStrain.nose=4;
    else if (faceHit<.26) moveStrain.nose=3;
  }
  if (risk) {
    risk.hit = random() * 100 < risk.chance;
    if (risk.partner) {
      b.tag.sync = boutLimit(b.tag.sync - (risk.hit ? 2 : 1), 4);
      text += risk.hit ? ' Robby comes up sore. He tells you to keep the next exchange simple.' :
        ' Robby gets through it on empty. He’s a beat late to your next cue.';
    } else {
      b.wear += risk.wear;
      if (risk.hit) {
        const site = riskSpot, load = short >= 2 ? 4 : 2;
        moveStrain[site]=Math.max(moveStrain[site]||0,load);
        risk.site = site;
      } else {
        text += ' You get through it on empty, but every step feels heavier now.';
      }
    }
  }
  if (Object.keys(moveStrain).length) {
    b.strain ||= {};
    const words={head:'The head knock leaves you rattled.',nose:'You feel blood from your nose.',neck:'Your neck stiffens when you turn.',
      knee:'Your knee catches as you plant your feet.',hamstring:'The back of your thigh tightens.',
      groin:'You feel the pull on the inside of your thigh.',tailbone:'The landing jars your tailbone.',
      shoulder:'Your shoulder catches under the load.',back:'Your back tightens as you get to your feet.'};
    for (const [site,amount] of Object.entries(moveStrain)){
      const before=(b.strain[site]||0), load=Math.min(8,before+amount);
      if(load===before){delete moveStrain[site];continue;}
      moveStrain[site]=load-before;
      b.strain[site]=load;
      text+=' '+(words[site]||'You feel the strain as you stand.');
    }
  }
  if (b.tag) b.tag.wind = boutLimit(b.tag.wind, 6);
  const injuryAlert=!result ? ringInjuryFor(b,moveStrain) : null;
  const injuryPressure=!!(injuryAlert && wrestlerPressuresAfterInjury(b,injuryAlert));
  const forcedSpot=injuryPressure ? ignoredStoppage(b,injuryAlert) : null;
  if (injuryAlert) {
    b.inRingInjury=injuryAlert;
    delete b.kickoutReply;
    if (injuryAlert.kind==='stop') {
      b.phase=3; holdPhase=false;
      result={won:false,rep:0,method:'medical'};
      motion='bump';
      if(injuryPressure) {
        text += injuryAlert.site==='head'
          ? ' “I think I’m concussed.” He hears you. “We’ve still got my spot.” He takes your arm and tries to haul you up anyway.'
          : ' You tell him you can’t go on. “We’ve still got my spot.” He tries to pull you up anyway.';
        if (forcedSpot) {
          b.wear=Math.min(12,b.wear+forcedSpot.wear);b.wind-=forcedSpot.wind;b.trust--;b.heat--;
          b.takenBumps=(b.takenBumps||0)+1;
          b.strain ||= {};
          for(const [site,load] of Object.entries(forcedSpot.strain)) {
            const strain=Math.max(0,Math.min(8-(b.strain[site]||0),load));
            if(strain) {b.strain[site]=(b.strain[site]||0)+strain;moveStrain[site]=(moveStrain[site]||0)+strain;}
          }
          npcAction=forcedSpot.action;
          text+=' '+forcedSpot.line;
        }
      } else {
        text += ' Your opponent backs off and gives the ref room to check on you.';
      }
      text+=' The ref crosses both arms in an X and calls for help. The match is over. Nobody gets the pin.';
    } else {
      text += injuryAlert.site==='nose' ? ' The ref checks the nosebleed and clears you to finish. The big spots are off.'
        : ' The ref checks on you. You can work a simpler finish, but the big spots are off.';
    }
  }
  if (b.heelLed) b.heelSupport = boutLimit(b.heelSupport,4);
  b.heat = boutLimit(b.heat, 6);
  b.wind = boutLimit(b.wind, 6);
  b.trust = boutLimit(b.trust, 4);
  if (move === 'slam' && motion === 'bump' && b.wear > wearBefore) b.impactSite = 'shoulder';
  if (!b.tag && !b.drill && !holdPhase && b.phase !== 3 && !move.startsWith('lawn-') && !(b.format === 'sprint' && b.phase === 1 && !shortMatchPsychology(b))) {
    if (move === 'frame' || move === 'frame-open') b.position = 'ropes';
    else if (move === 'npc-receive-slam') b.position = 'centre';
    else if (move === 'rush' || (b.phase === 1 && motion === 'bump')) b.position = 'corner';
    else if (['lock','trained','flash','ropes','cutoff'].includes(move) || motion === 'slam') b.position = 'centre';
  }
  if (practiceSite(b) === 'yard') {
    text = text.replace(/\bthe crowd\b/gi, phrase => phrase[0] === 'T' ? 'The group watching' : 'the group watching')
      .replace(/\bthe front row\b/gi, phrase => phrase[0] === 'T' ? 'The group at the apron' : 'the group at the apron')
      .replace('a kid on the rail calls', 'a trainee at the apron calls')
      .replace('while he argues with the group at the apron', 'while he gives the group at the apron something to watch')
      .replace('the way you called it backstage', 'the way you called it at the apron');
  }
  if (b.mediaBrief && b.production==='camera' && b.delivered &&
      (move==='frame' && motion==='strike' || move==='frame-open' && motion==='strike' || move==='trained' && b.format==='sprint')) {
    b.reelTake = move;
  }
  if (npcOpening && !npcAction && ['sell','turn-sell'].includes(move) && motion==='bump') {
    npcAction='strike';
    const tail=move==='turn-sell' ? 'He gives you a second to breathe before the next call.' :
      b.ring==='tight' && b.caller==='bully' && !b.checked ? 'The ref steps in before he can follow up.' :
      b.trust>trustBefore ? 'He gives you a moment on the mat and waits for your call.' :
      'He stays on top of you. You’ll have to find your own opening.';
    text='You sell the '+NPC_RING_STYLES[b.opponentStyle].strike+' and go down. '+tail;
  }
  if (b.phase===1 && liveOpponentTactics(b) && ropePressureOpponent(b) && boutPhaseOrder(b).includes(2)
      && !b.roccoCutRing && (move==='ropes' || nearRopes(b) && motion==='bump')) {
    b.roccoCutRing='pending';
    if (move==='ropes' && motion!=='bump') b.position='ropes';
    text+=' He clocks which side you went to. Next time the route to that rope won’t be clear.';
  }
  // An awarded break must render as a referee stoppage, even when no
  // struggle challenge was needed. A blocked reach still ends in a bump.
  if(move==='ropes' && b.phase===1 && !b.drill && !b.tag && motion==='lock')motion='rope-break';
  // Show the actual opponent's cutoff instead of dropping the player on
  // their own. Keep the authored outcome and wear; change the presentation.
  if(b.phase===6 && !npcAction && !b.drill && !b.tag && !b.mask && !b.storySpot && NPC_RING_STYLES[b.opponentStyle]
     && ['cut-sell','cut-breathe','cut-stick','vet-extend'].includes(move) && motion==='bump')npcAction='strike';
  if (b.phase===0 && !b.matchThread && canSetMatchThread(b) && OPENING_THREAD[move]) b.matchThread=OPENING_THREAD[move];
  if(tradeResponse) b.ringTrade=tradeResponse;
  if (!result && !holdPhase && !injuryAlert && canOpenGroundDrop(b,move,motion)) {
    b.groundDrop='open';
    holdPhase=true;
    text+=' He’s still on the mat. You have time for one follow-up.';
  }
  if(b.inRingInjury || b.controlLostAt!=null)delete b.bellPromise;
  if(b.phase===2 && !holdPhase || b.phase===3)delete b.bellPromise;
  if(b.inRingInjury){
    delete b.kickoutScramble;
    delete b.bellRoute;
  }
  b.echoMove = move === 'slam' && motion !== 'slam' ? 'missed-slam' : move;
  // Crowd streak: back-to-back exchanges that raise the crowd. It never changes the result, only the match rating.
  const streakBefore = b.streak || 0;
  b.streak = move==='rebound-send' ? streakBefore : b.heat > heatBefore ? Math.min(30, (b.streak || 0) + 1) : 0;
  b.bestStreak = Math.max(b.bestStreak || 0, b.streak);
  b.last = { text, motion, result, ...(npcAction?{npcAction}:{}), ...(kickoutStyle?{kickoutStyle}:{}), ...(chopOnBeat?{chopOnBeat:true}:{}), heatBefore, streak:b.streak, streakBefore, windBefore, trustBefore, wearBefore, ...tagBefore, ...(tagCount!=null?{tagCount}:{}), ...(risk ? {overreach:risk} : {}), ...(injuryAlert?{injuryAlert}:{}), ...(injuryPressure?{injuryPressure:true}:{}), ...(forcedSpot?{forcedSpotWear:forcedSpot.wear}:{}), ...(Object.keys(moveStrain).length?{moveStrain}:{}), ...(supportBefore == null ? {} : {supportBefore}), move, holdPhase };
  if (result && move === 'steal') b.last.result.changedFinish = true;
  return true;
}

function tagCue(b) {
  if (b.phase === 0 && b.entranceRibDance) return 'They’re still clapping the beat as you take the first lock-up. Robby grins from the apron. The visitors are already sick of hearing it.';
  const t = b.tag, you = t.legal === 'you';
  if (b.phase === 0) return b.firstTag
    ? 'They wouldn’t rehearse. You have a finish and eight minutes. Robby’s already needling the front row. Who takes the first hold?'
    : 'The ref asks who’s starting. Robby’s got one boot through the ropes and is waiting for your call.';
  if (b.phase === 1) return (you ? 'They’ve cut you off.' : 'They’ve cut Robby off.') +
    (t.lane ? ' The ref is facing your corner. A tag now would count.' : ' Their spare man has the ref arguing on the far side. A hand slap won’t count if the ref can’t see it.');
  if ((hasTagPsychology(b) || b.tagFullArc) && b.phase===5) return you
    ? 'Robby reaches. You can tease the tag, or show him the signal to warn you when their spare comes in.'
    : 'Robby reaches across the ring. Signal him if you want to warn him when their spare comes in.';
  if ((hasTagPsychology(b) || b.tagFullArc) && b.phase===6)
    return 'Their fresh wrestler cuts off your corner. '+(t.cornerCue && t.sync>=2 && (you?t.wind:b.wind)>0 ?
      (you?'Robby':'Your corner')+' sees it coming. Use the warning to slip the hold and give the ref a clear view.' :
      'Sell the cutoff, protect your breath, or move the hold into the ref’s view.');
  if (b.phase===2 && t.hotRun==='ready') return 'You’re legal and your clothesline put him down. Their spare has one boot on the apron. Keep the crowd with you or get Robby to watch that corner while you get a breath.';
  if (b.phase === 2) return (t.lane ? 'The ref is watching your corner. '
    : 'The ref is looking across the ring. ') + (you ? 'Robby motions to come in without waiting for the tag.'
    : 'Robby signals for you to step in and distract the ref.') +
    (t.previousShortcut === 'used' ? ' He’s assuming you’ll go along with it again.' :
      b.heat>=3 ? ' The front row wants a tag.' : '');
  if(t.save==='broken') return 'Their spare keeps watching for a cover. Cut him off with your own partner, or make him rush early. The same wrestler stays legal.';
  const tired = (you ? b.wind : t.wind) < 2;
  return (you ? 'You’re legal.' : 'Robby’s legal.') + (tired ? ' Not enough breath left for the full sequence.' :
    !t.sync ? ' Your corner hasn’t agreed on the next call.' : '') +
    (b.finish === 'win' ? ' The ref signals: your team is booked to win.' : ' The ref signals: your team is booked to lose.');
}

function tagFinishRecovery(b) {
  if (!b.sixBeat || b.phase!==3 || !b.tag || b.tagFinishReset || bookedFinishReady(b)) return '';
  const t=b.tag, own=t.legal==='you', legal=own?b.wind:t.wind, partner=own?t.wind:b.wind;
  if (legal<2 && t.lane && partner>=2) return 'pair-fresh-finish';
  if (legal>=2 && !t.sync) return 'pair-recall-finish';
  return '';
}
function robbyRailOpener(b) {
  return b.tagRecall==='crowd' && b.tag.wind>=2 && b.heat<=3;
}
function tagOptions(b) {
  const you = b.tag.legal === 'you';
  if (b.phase === 0) return [
    ...(b.entranceRibDance || b.tagRecall==='corner' && b.tag.wind>0
      ? [['pair-encore',b.tagRecall==='corner'?'Open on Robby’s hand signal':'Clap Robby in to start']] : []),
    ['pair-start', b.tagRecall==='on-time' && b.trust<4 ? 'Open with the short call again' : 'Start yourself and set up a quick tag'],
    ['pair-johnny', robbyRailOpener(b) ? 'Let Robby bring back the Saltline clap' : 'Let Robby start while you watch their corner'],
    ['pair-rush', 'Start fast and get the front row onside']
  ];
  if (b.phase === 1) return [
    ['pair-reach', b.tag.lane ? (you ? 'Tag Robby in' : 'Take the tag from Robby') : 'Reach anyway, out of the ref’s sight'],
    ['pair-ref', b.tag.lane ? 'Catch a breath instead of tagging' : 'Get the ref watching your corner'],
    ['pair-wait', !you && b.sixBeat && !b.drill ? 'Let Robby sell and set up your hot tag' : b.firstTag ? 'Work the front row and let the tag build' : 'Let the legal wrestler sell a little longer']
  ];
  if ((hasTagPsychology(b) || b.tagFullArc) && b.phase===5) return [
    ...(b.heat<6 || b.tag.sync<4 ? [['pair-hope-reach','Make them believe you can reach the corner']] : []),
    ['pair-hope-signal',you?'Signal Robby to watch their corner':'Signal Robby that you’ll warn him'],
    ...(b.heat<6 ? [['pair-hope-bait','Feint towards the tag and make them bite']] : [])
  ];
  if ((hasTagPsychology(b) || b.tagFullArc) && b.phase===6) return [
    ...(b.tag.cornerCue?[['pair-corner-slip',you?'Slip the hold on Robby’s cue':'Cue Robby to slip the hold']]:[]),
    ['pair-cutoff-sell','Let the cutoff land and sell it'],
    ['pair-cutoff-ground','Keep it grounded and get your breath'],
    ...(!b.tag.lane ? [['pair-cutoff-mark','Get the ref looking at your corner']] : [])
  ];
  if (b.phase===2 && b.tag.hotRun==='ready') return [
    ['pair-hot-kick','Follow with a dropkick'],
    ['pair-hot-drag','Arm drag and fire up the crowd'],
    ...(b.sixBeat && b.tag.wind>=1 && b.wind<6 ? [['pair-hot-screen','Have Robby watch their corner while you catch a breath']] : [])
  ];
  if (b.phase === 2) return [
    ['pair-hot', you ? 'Make the hot tag to Robby' : 'Take the hot tag from Robby'],
    ...(!b.firstTag ? [['pair-double', 'Call the double-team before the ref counts']] : []),
    ['pair-stop-shortcut', 'Wave Robby off and show the ref a clean tag'],
    ['pair-use-shortcut', you ? 'Let Robby enter without a tag' : 'Step in without a tag'],
    ...(fullStaminaCrowdCall(b,you?b.wind:b.tag.wind) ? [['fire-up-crowd',you?'Fire up the crowd':'Have Robby fire up the crowd']] : []),
    ...((you?b.wind:b.tag.wind)<6 || b.tag.sync<4
      ? [['pair-stay', (you?b.wind:b.tag.wind)===6 ? 'Keep the legal wrestler in and settle the call'
        : you?'Stay in and take a breather':'Let Robby stay in and breathe']] : [])
  ];
  const tagSave=t=>b.sixBeat && !b.firstTag && !b.johnnyAngle && !b.drill && !b.inRingInjury && !b.careerAccess?.restricted &&
    (you?b.wind:t.wind)>=1 && b.heat>=2;
  if (b.tag.save==='broken') return [
    ...(b.tag.sync>=2 && (you?b.tag.wind:b.wind)>=1 ? [['pair-screen-save',you?'Send Robby to cut off the save':'Cut off the save for Robby']] : []),
    ...((you?b.wind:b.tag.wind)>=1 ? [['pair-bait-save','Fake the cover and draw him in early']] : []),
    ['pair-simple','Use a simple cover with the legal wrestler']
  ];
  return [
    ...(tagSave(b.tag) ? [['pair-near-save','Go for a close cover while their partner watches']] : []),
    ['pair-finish', b.finish==='loss' ? (you ? 'Take the agreed pin' : 'Let Robby take the agreed pin') :
      (you ? 'Make the agreed cover' : 'Let Robby make the agreed cover')],
    ...(tagFinishRecovery(b)==='pair-fresh-finish' ? [['pair-fresh-finish','Tag the fresh wrestler in for the finish']] : []),
    ...(tagFinishRecovery(b)==='pair-recall-finish' ? [['pair-recall-finish','Get back to a hold and call the finish again']] : []),
    ...(!b.drill ? [['pair-simple','Call a simple cover with the legal wrestler']] : []),
    ...(!b.firstTag ? [['extra-finish', 'Add a double-team before the booked pin']] : []),
    ...(!you && b.heat >= 4 && surprisePinChance(b) ? [['pair-blind', 'Blind-tag yourself into the finish']] : [])
  ];
}

function tagFiveCountReady(b) {
  return !!b.tag && b.sixBeat && !b.drill && b.phase===2 && b.tag.sync>=3 &&
    (b.tag.legal==='you' ? b.wind : b.tag.wind)>=2;
}
function tagChoiceRead(b, move) {
  const t=b.tag, own=t.legal==='you', stamina=own?b.wind:t.wind;
  switch(move) {
    case 'pair-hope-reach': return 'Reach on the cue to build Teamwork. No tag yet.';
    case 'pair-hope-bait': return 'Build Crowd · Costs Teamwork · No tag or bump';
    case 'pair-cutoff-mark': return 'Keep the Crowd · Costs Teamwork · Open the lane for the hot tag';
    case 'pair-hope-signal': return 'Set a warning for the cutoff. Crowd cools; nobody takes a bump.';
    case 'pair-corner-slip': return 'The wrestler on the apron spends 1 Stamina. The ref sees the next tag. Same wrestler stays legal.';
    case 'pair-cutoff-sell': return 'The other team takes it back. Give the crowd a reason to want your comeback.';
    case 'pair-cutoff-ground': return 'Keep it close to the mat and save your breath. The room cools a little.';
    case 'pair-encore': return b.tagRecall==='corner'
      ? 'Robby starts · −1 Robby Stamina · Ref sees your corner'
      : 'Robby starts · +1 Crowd and Teamwork · Ref watches your corner';
    case 'pair-start': return b.tagRecall==='on-time' && b.trust<4
      ? 'You start · +1 Trust instead of Crowd · Ref sees your corner'
      : 'You start · Builds Teamwork · Ref watches your corner';
    case 'pair-johnny': return robbyRailOpener(b) ? 'Robby starts · +3 Crowd · −2 Robby Stamina · Ref looking away'
      : 'Robby starts · Spends 1 of his stamina'+(b.sixBeat&&!b.drill?' · Stay on the apron through the cutoff to take the hot tag':'');
    case 'pair-rush': return 'More Crowd · Costs your stamina and adds wear';
    case 'pair-reach': return t.lane ? 'Ref has a clear view · Tag will count' : 'Ref is looking away · This tag won’t count';
    case 'pair-ref': return t.lane ? 'Keep the ref with you · Catch your breath, but the crowd cools' : 'Put the ref on your corner · Builds Teamwork';
    case 'pair-wait': return (!own && b.sixBeat && !b.drill ? 'Keep Robby legal and get the ref watching for your hot tag' : b.firstTag ? 'Make them want the tag' : 'Builds Crowd')+' · Costs '+(own?'your':'Robby’s')+' stamina';
    case 'pair-hot-kick': return 'Bigger cheer · Costs stamina and adds Body wear';
    case 'pair-hot-drag': return 'Smaller cheer · Keep enough breath to finish';
    case 'pair-hot-screen': return 'Recover 1 of your Stamina · Spend 1 of Robby’s · Ref sees your corner for the finish · Crowd eases';
    case 'pair-hot': return t.lane ? 'Visible tag · Bigger crowd reaction' : 'Draw the ref around first · Costs 1 stamina';
    case 'pair-double': return tagFiveCountReady(b) ? 'Clear the ring before five' : t.sync>=3&&stamina>=2 ? 'Ready · Costs the legal wrestler 2 stamina' : t.sync<3 ? 'Risky · Needs at least 3 Teamwork' : 'Risky · Legal wrestler needs 2 stamina';
    case 'pair-use-shortcut': return t.lane ? 'The ref is watching. The shortcut will fail' : 'Risk the shortcut for a cheer without tagging. Costs Teamwork';
    case 'pair-stop-shortcut': return t.lane ? 'Clean tag · Build up to 2 Teamwork' : 'Clean tag once the ref turns · Build up to 2 Teamwork';
    case 'fire-up-crowd': return 'The legal wrestler spends a breath to get the front row clapping';
    case 'pair-stay': return 'Keep the same wrestler legal · No wear'+
      (stamina < 6 ? ' · Recover 1 Stamina' : ' · Stamina already full')+
      (t.sync < 4 ? ' · Build Teamwork' : '');
    case 'pair-fresh-finish': return 'Ref can see the tag · Keep the booked winner · Crowd cools a little';
    case 'pair-recall-finish': return 'Get back in sync · Keep the booked winner · Crowd cools a little';
    case 'pair-near-save': return 'Their partner is in position to break the count. Open a follow-up without switching the legal wrestler';
    case 'pair-screen-save': return 'Your spare cuts off their spare. Finish with the same wrestler legal';
    case 'pair-bait-save': return 'Sell the fake to pull him in. Your own corner gets less warning';
    case 'pair-simple': return 'Keep the booked result · +1 base Rep · Skip the full sequence';
    default: return '';
  }
}
// In the hot-tag cut-in, the legal wrestler's breath and what the ref can
// see matter more than reflexes. Keep these numbers shared by preview and play.
function hotTagApproaches(b) {
  const t = b.tag;
  if (!t) return [];
  const own = t.legal === 'you', stamina = own ? b.wind : t.wind;
  const cleanView = !!t.lane, directCost = cleanView ? 0 : 1, directCrowd = cleanView ? 2 : 1;
  const lungeCost = cleanView ? 1 : 2;
  const room = Math.max(0,6-b.heat);
  const route = (key,label,copy,cost,crowd,locked='')=>({
    key,label,copy,locked,cost,crowd:Math.min(room,crowd),teamwork:Math.min(1,Math.max(0,4-t.sync)),
    who:own?'Your Stamina':'Robby’s Stamina',wear:own && key==='lunge'?1:0
  });
  return [
    route('direct',cleanView ? 'Reach straight for the tag' : 'Work an exchange, then tag',
      cleanView ? 'The ref has a clear view of your corner.' : 'Bring the ref around first.',
      directCost,directCrowd,stamina < directCost ? 'Legal wrestler needs 1 Stamina' : ''),
    ...(!cleanView ? [route('call','Call the ref over','Save your breath. No extra cheer.',0,0)] : []),
    route('lunge','Timed tag','Press when the palm turns up for a bigger cheer.',
      lungeCost,3,t.sync < 3 ? 'Needs 3 Teamwork' : stamina < lungeCost ? 'Legal wrestler needs '+lungeCost+' Stamina' :
        room <= directCrowd ? 'A straight tag gets the same Crowd' : '')
  ];
}

function hotTagBlockedRoute(b) {
  const routes=hotTagApproaches(b), lunge=routes.find(r=>r.key==='lunge'&&!r.locked);
  if(!lunge)return null;
  // A missed dive doesn't invalidate the booked finish: the ref gets
  // between the wrestlers, then sees a plain tag after the restart.
  return {...lunge,key:'blocked',crowd:0,wear:lunge.wear?2:0};
}

function workTag(b, move, delivery = null) {
  const t = b.tag, you = t.legal === 'you';
  const spend = amount => {
    if (you) {
      b.wind -= amount;
      if (amount >= 2) b.wear++;
    } else t.wind -= amount;
  };
  const tag = () => { t.legal = you ? 'johnny' : 'you'; t.lane = false; };
  let text, motion = 'lock', result = null;
  // The signal is only for this cutoff, even when you choose another reply.
  if(b.phase===6)delete t.cornerCue;
  switch (move) {
    case 'pair-hope-reach':
      spend(1); b.heat+=2; t.sync++; t.lane=false;
      if(you) b.wear++;
      motion='lock';
      text=you?'You get a palm’s width from Robby. Someone in the front row is already standing. Their spare calls the ref away before your hands meet.':
        'Robby gets a palm’s width from you. Someone in the front row stands up. Their spare looks for the ref before your hands can meet.';
      break;
    case 'pair-hope-bait':
      t.sync--; b.heat++;t.lane=false;
      text='The legal wrestler reaches for a tag that was never on. The room leans in, but your corner had to guess whether to reach back.';
      break;
    case 'pair-hope-signal':
      t.sync++; b.heat--;t.cornerCue=true;
      text=you?'You tell Robby to watch their spare instead of reaching for your hand. He nods and stays on the apron.':
        'You tap the pad twice to tell Robby you’re watching their spare. He catches the signal. No tag yet.';
      break;
    case 'pair-corner-slip':
      if(you)t.wind--;else b.wind--;
      t.lane=true;b.heat++;b.position='centre';
      motion='lock';
      text=you?'Robby calls “Behind you!” from the apron. You slip the wrist hold and circle into the ref’s view. Robby stays outside the ropes.':
        'You call “Behind you!” from the apron. Robby slips the wrist hold and circles into the ref’s view. He’s still legal.';
      break;
    case 'pair-cutoff-sell':
      spend(1); b.heat++; b.trust++; t.lane=true;
      b.tagCraftRep=(b.tagCraftRep||0)+1;
      if(you) b.wear+=2;
      motion=you?'bump':'lock';
      text=you?'They shut the gap and put you back down. You give their cutoff a beat to register. The ref follows you toward the corner and sees Robby waiting.':
        'They put Robby back down. He lets the room take it in, then rolls toward your corner with the ref following. Your hand is in view.';
      break;
    case 'pair-cutoff-mark':
      t.sync--; t.lane=true;
      text='The legal wrestler pulls the hold towards the corner to get the ref looking your way. The room stays up, and the lane opens, but your partner wasn’t ready for the change of cue.';
      break;
    case 'pair-cutoff-ground':
      if(you) b.wind++; else t.wind++;
      b.heat--; t.lane=false;
      text='You call it on the mat and get a breath. The other corner still has the ring cut in half, but you know where the next opening is.';
      break;
    case 'pair-near-save':
      spend(1); b.heat+=2; t.save='broken'; motion='near-opp';
      text=(you?'You hold both shoulders down.':'Robby holds both shoulders down.')+
        ' The ref counts two. Just as the hand comes down again, their spare slides in and breaks the cover. The same wrestlers are still legal.';
      break;
    case 'pair-screen-save':
    case 'pair-bait-save': {
      const screen=move==='pair-screen-save';
      if (screen) { if (you) t.wind--; else b.wind--; t.sync++; b.heat++; }
      else { spend(1); t.sync--; b.heat+=2; }
      const won=b.finish==='win';
      motion=won?'pin-win':'pin-loss'; result={won,rep:screen?3:2};
      text=screen
        ? (you?'Robby steps across the spare’s path.':'You step across the spare’s path for Robby.')+' The ref has a clean view. '
        : 'The spare dives on the fake. The ref sends him back before there’s a real cover. ';
      text+=won?'Your legal wrestler gets the agreed three.':'Their legal wrestler turns the exchange into the agreed three.';
      break;
    }
    case 'pair-encore':
      t.legal = 'johnny'; t.lane = true; t.sync++;
      b.heat++;
      if(b.tagRecall==='corner') {
        t.wind--;
        text='Robby flashes the same open palm he used at Saltline. You give him the bell and he walks the lock-up towards your corner. The ref follows. You’re fresh on the apron.';
      } else text = 'You clap the beat from the apron. Robby gets the front row doing it again, then steers the lock-up towards you. The ref sees which corner to watch.';
      break;
    case 'pair-start':
      t.sync++; t.lane = true;
      if(b.tagRecall==='on-time' && b.trust<4) {
        b.trust++;
        text='You tell Robby it’s the short call, same as Saltline. This time he’s already waiting in the right corner. The visitors have no chance to pull the ref away.';
      } else {
        b.heat++;
        text = 'You start with a short exchange and steer back to your corner. The ref knows which hand to look for.';
      }
      break;
    case 'pair-johnny':
      if(robbyRailOpener(b)) {
        t.legal='johnny';t.wind-=2;b.heat+=3;t.lane=false;
        text='Robby takes the bell and sets the Saltline rhythm on the top pad. The front row picks it up. While he’s taking the noise in, their spare pulls the ref away from your corner.';
      } else {
        t.legal = 'johnny'; t.wind--; b.heat += 2;
        text = 'Robby gets the first cheer. From the apron you see their spare man checking where the ref is standing.';
      }
      break;
    case 'pair-rush':
      spend(2); b.heat += 3;
      text = 'You jump into a fast opening. The crowd comes with you. By the time you look back, the other team is between you and the corner.';
      break;
    case 'pair-reach':
      if (t.lane) {
        tag(); t.sync++; b.heat++; motion = 'tag';
        text = 'The ref points at the tag. The fresh wrestler gets through the ropes before the other side can close the gap.';
      } else {
        spend(2); t.sync--; motion = you ? 'bump' : 'lock';
        text = 'Your hands touch. The ref missed it and sends the fresh wrestler back out. The other team goes straight back to work.';
      }
      break;
    case 'pair-ref':
      if (t.lane) {
        if (you) b.wind++;
        else t.wind++;
        b.heat--;
        text = 'The ref is already looking your way. You use the break to get a breath instead of making the tag. The clapping fades a little.';
      } else {
        t.lane = true; t.sync++;
        text = 'You call the ref by name and point to your corner. The next time your hands touch, he’ll be looking straight at it.';
      }
      break;
    case 'pair-wait':
      spend(2); b.heat += 2; t.lane = true;
      text = b.firstTag
        ? (you
          ? 'The visitors won’t give you the tag you called. You reach and sell it straight. Robby argues with a kid over whether you can make it. The kid starts clapping for you. The room wants the tag and the ref can see both hands.'
          : 'They won’t let Robby across. He asks a kid at the rail if he’s just going to let them get away with it. You clap once from the apron. The kid starts clapping with you. Now the room wants the tag and the ref can see both hands.')
        : 'You let the isolation breathe. By the time the corner opens up, the whole room wants the tag. The one in the ring has paid for it.';
      break;
    case 'pair-hot': {
      const approach = delivery?.kind === 'hot-tag' &&
        (delivery.route==='blocked' ? hotTagBlockedRoute(b) :
          hotTagApproaches(b).find(route => route.key === delivery.route && !route.locked));
      if (approach) {
        if (you) { b.wind -= approach.cost; b.wear += approach.wear; }
        else t.wind -= approach.cost;
        b.heat += approach.crowd;
        text = approach.key === 'blocked'
          ? 'You miss the opening. The ref steps in and watches a plain tag. Your partner still gets in, but you spent the breath and lost the big reaction.'
          : approach.key === 'call'
          ? (you ? 'Robby calls the ref over from the apron.' : 'You call the ref over from the apron.') + ' The other team holds its ground, but when the ref turns, he sees both hands meet. The legal wrestler gets out without spending another breath.'
          : approach.key === 'lunge'
          ? 'The palm turns up and you hit the tag on cue. The ref points as your hands slap together. The front row comes up with the fresh wrestler.'
          : t.lane ? 'Your hands meet where the ref is already looking. He points at the tag and the fresh wrestler comes straight through the ropes.'
          : 'You make the other team follow one more exchange. The ref comes round with them and catches the hand slap this time.';
      } else if (!t.lane) {
        spend(1);
        text = 'You take an extra exchange to draw the ref around. He sees the tag, but the long wait takes the edge off the cheer.';
        b.heat++;
      } else {
        b.heat += 2;
        text = 'The ref sees the hand slap. The fresh wrestler gets in and the front row comes straight out of its seats.';
      }
      tag(); t.sync++; motion = 'tag';
      if(b.phase===2 && !you && !b.drill && !b.mask && !b.inRingInjury &&
         !b.careerAccess?.restricted && b.wind>0 && approach?.key!=='blocked'){
        t.hotRun='ready';
        text += ' You come through the ropes and send him down with a clothesline. You’re legal; there’s room for one more quick move.';
      }
      break;
    }
    case 'pair-hot-kick':
      delete t.hotRun;
      b.wind-=2;b.wear++;b.heat+=2;motion='strike';
      text='He gets back to his feet just in time for the dropkick. The front row rises with it. Robby slaps the apron for you to bring it home.';
      break;
    case 'pair-hot-drag':
      delete t.hotRun;
      b.heat++;b.trust++;motion='lock';
      text='You catch his rush with an arm drag and get the front row clapping. You’re still on your feet and Robby has time to pass the call for the finish.';
      break;
    case 'pair-hot-screen':
      delete t.hotRun;
      b.wind++;t.wind--;b.heat--;t.lane=true;motion='reset';
      text='Robby points out the spare to the ref and keeps both his feet on the apron. You use the break to get a breath. The crowd settles, but nobody misses who’s legal when you call the finish.';
      break;
    case 'pair-stop-shortcut':
      if (!t.lane) spend(1);
      tag(); t.sync+=2; b.heat++; motion = 'tag'; t.shortcut = 'stopped';
      text = 'You hold up an open hand so everybody sees Robby wait. You make the legal tag and the front row cheers it. He wipes his boots on the apron a little harder than he needs to.';
      break;
    case 'pair-use-shortcut':
      if (t.lane) {
        t.shortcut = 'caught'; b.heat--; t.sync--;
        text = 'The ref has a clear view. He sends the extra wrestler out and warns you both. A bloke who was cheering Robby is telling him to give it a rest.';
      } else {
        t.shortcut = 'used'; b.heat += 2; t.sync--;
        text = 'The ref misses the shortcut. Robby gets away with it and the front row laughs with him. When you try to call the next exchange he signals for the same thing again.';
      }
      break;
    case 'pair-double':
      if (tagFiveCountReady(b) && delivery?.kind==='five-count' && Number.isInteger(delivery.count) && delivery.count>=1 && delivery.count<=5) {
        const n=delivery.count;
        if(n===5){
          spend(1);t.sync--;b.heat--;
          text='The ref reaches five while you’re both still inside. He breaks it up and warns your corner. The legal wrestler stays in and the agreed finish is still on.';
        } else if(n===4) {
          spend(2);b.heat+=3;motion='strike';
          text='You hit the whole double-team. On four, the extra wrestler gets back through the ropes and the crowd comes up. The ref points at the same legal wrestler.';
        } else {
          spend(1);b.heat++;motion='strike';
          text='You land the first part and send the extra wrestler straight back to the apron. The ref never gets close to five. The legal wrestler still has breath for the finish.';
        }
      } else if (t.sync >= 3 && (you ? b.wind : t.wind) >= 2) {
        spend(2); b.heat += 3; motion = 'strike';
        text = 'You get the double-team in and clear the ring on the ref’s count. He points at the same legal wrestler.';
      } else {
        spend(1); t.sync--;
        text = 'You both wait for the other to go first. The ref’s count eats the opening and sends the spare man back to the apron.';
      }
      break;
    case 'pair-stay': {
      const alreadyFresh=(you ? b.wind : t.wind)===6;
      if (you) b.wind++;
      else t.wind++;
      t.sync++;
      text = alreadyFresh ? 'You keep the same wrestler legal and take a moment to agree on the next call.'
        : 'You call off the change and use the clean break to breathe. The ref knows exactly who’s legal.';
      break;
    }
    default: {
      const bookedWin = b.finish === 'win', blind = move === 'pair-blind';
      let fumbled = false;
      let won = bookedWin;
      let rep = 3;
      if (blind) {
        won = surprisePinLands(b);
        if (t.lane) tag();
        t.sync -= 2;
        rep = surprisePinRep(won);
        text = won ? 'The ref saw your blind tag. You take the three yourself. Robby’s already waiting at the curtain.' :
          (t.legal==='you' ? 'The other team pins you before you can take over.' : 'The other team pins Robby while you’re trying to take over.') + ' Robby asks why you changed the call.';
      } else if (!bookedFinishReady(b)) {
        fumbled = true; won = false; rep = -1; t.sync--;
        text = 'The legal wrestler is a beat late to the agreed spot. The other team calls a simple cover and gets the three.';
      } else {
        t.sync++;
        text = won ? (you ? 'You hold the cover through three. Robby is already halfway through the ropes to raise your hand.' :
          'Robby gets three while you keep his partner from breaking the count.') :
          (you ? 'You take the fall where the ref can see it. Robby is there as soon as the three goes down.' :
          'Robby takes the fall. You’re there to help him through the ropes before the announcer has read the result.');
      }
      motion = won ? 'pin-win' : 'pin-loss';
      result = { won, rep, changedFinish:blind, fumbled };
    }
  }
  t.sync = boutLimit(t.sync, 4);
  return {text, motion, result};
}
