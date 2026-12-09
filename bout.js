/* The match is worked. Heat, wind and whether your opponent trusts your call
   determine how cleanly you get to the booked finish. No in-ring dice rolls. */
const BOUT_CALLERS = {
  veteran: {
    cue: 'He whispers “feed me” and leaves his forearm out. He wants you to take the bump and stay down for a beat.',
    best: 'sell',
    payoff: 'You give him the bump and leave room for the boos. He checks your eyes before he picks you up.'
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

const BOUT_PHASES = ['Opening lockup', 'Under pressure', 'The comeback', 'The finish', 'One more near fall'];
const BOUT_FORMATS = {
  sprint: { label:'Short slot', call:'There’s time for an opening and a finish. Whatever you want the crowd to remember needs to happen straight away.' },
  feature: { label:'Featured bout', call:'The booker has left room for a near fall before the finish. You can use the time or bring it home if either of you is spent.' },
  timed: { label:'Time limit', call:'The booker has called for a draw at the time limit. The bell ends it wherever you are in the count.' }
};
const boutLimit = (n, max) => Math.max(0, Math.min(n, max));

function nextBoutPhase(b) {
  if (b.drill || b.format === 'sprint' || b.phase === 4) return 3;
  if (b.format === 'feature' && b.phase === 2 && b.last?.move !== 'wrap') return 4;
  return b.phase + 1;
}

const BOUT_RINGS = {
  standard: 'The mat looks sound. The first row is close enough to hear everything.',
  soft: 'One corner dips when the crew walks across it.',
  tight: 'The bottom rope sits high and the gap to the chairs is tight.',
  cold: 'The crowd has drifted over from the other stalls. Half of them are still deciding whether to stay.'
};

function startBout({ body, finish, caller, drill = false, agreed = true }) {
  return {
    phase: drill ? 1 : 0, heat: 0, wind: body >= 75 ? 6 : body >= 45 ? 5 : 4,
    trust: agreed ? 2 : 0, wear: 0, finish, caller, drill, last: null
  };
}

function prepareBout(b, approach) {
  if (approach === 'talk') {
    b.trust = boutLimit(b.trust + 1, 4);
    b.rehearsed = true;
    return 'You settle who calls the comeback and walk through the finish. He squeezes your wrist once to show you the signal.';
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

function boutCue(b) {
  if (b.phase === 0 && b.production === 'local') return 'The room knows him from his Saturday job. His corner is already heckling you. You can give them somebody to boo.';
  if (b.phase === 0 && b.format === 'sprint' && b.production === 'camera') return 'The camera is on the lit corner and the ref wants the finish after one exchange. The operator points at the mark he wants you to hit.';
  if (b.phase === 0 && b.format === 'sprint') return 'The ref taps his wrist before the bell. You have room for one opening exchange before he’ll ask for the finish.';
  if (b.phase === 0 && b.ring === 'cold') return 'People at the back are still walking past. The front row are waiting for someone to tell them who to get behind.';
  if (b.phase === 0) return 'The bell goes. You have a few seconds to show the front row who they should get behind.';
  if (b.phase === 1 && b.ring === 'tight' && b.caller === 'bully') return b.checked
    ? 'He crowds you into the corner again. You know which rope the ref can see. Your hand is just in reach.'
    : 'He crowds you into the corner. The rope’s high and his body blocks the ref’s view. He points down at the mat for you to take the bump.';
  if (b.phase === 1 && b.rookie) return 'Nate stops to put his feet in the right place. He’s waiting for you to give him the opening for his first proper bump.';
  if (b.phase === 1) return BOUT_CALLERS[b.caller].cue;
  if (b.phase === 2) {
    if (b.production === 'curfew') return 'The timekeeper holds up one finger, then points at the door. The venue wants the finish now.';
    if (b.production === 'camera') return 'The camera operator has the corner shot lined up. Your opponent checks over his shoulder to see if you’ll take them towards it.';
    if (b.ring === 'soft' && !b.checked) return 'He offers to go up for the slam, but the canvas sinks under your lead boot. You can still take the wrist and stay on your feet.';
    if (b.wind < 3) return 'You can get to your feet, but your legs feel heavy. He gives you space to call the comeback.';
    if (b.heat < 3) return 'They’re watching, but nobody’s making noise yet. He holds out a wrist and waits for your call.';
    return 'People are stomping the floor. He leaves a gap for your comeback.';
  }
  if (b.phase === 4) {
    if (b.wind < 2 || !b.trust) return 'You can see him looking towards the ref. You’re both a step late. There’s time to call the finish early if you need it.';
    if (b.rookie) return 'Nate starts to reach for a cover and looks up to check with you. You can give him a believable two count before you take it home.';
    return 'The front row is leaning in. Your opponent raises two fingers to check whether you still want the near fall.';
  }
  if (b.format === 'timed') return 'The timekeeper reaches for the hammer. The ref holds up an open hand. You’ve both got seconds before the bell.';
  if (b.drill) return 'Crimson Star slaps the apron. “Bring it home.” Your partner starts to set his feet for the finish.';
  if (!b.trust) return 'The ref says “go home.” Your opponent won’t meet your eye. His grip tightens.';
  return b.finish === 'win'
    ? 'The ref says “go home.” Your opponent gives you the nod for the cover.'
    : 'The ref says “go home.” Your opponent gives you the nod for his pin.';
}

function boutOptions(b) {
  if (b.phase === 0) return [
    ['lock', 'Lock up and work the hold'],
    ['rush', 'Go straight to the dropkick'],
    b.production === 'local' ? ['heel', 'Give his corner a reason to boo'] :
      b.production === 'camera' && b.format === 'sprint' ? ['frame-open', 'Work the opening into the lit corner'] :
      ['play', 'Give the front row a moment']
  ];
  if (b.phase === 1) return [
    ['sell', 'Take the bump and sell it'],
    ['ropes', 'Make the ref call a rope break'],
    ['cutoff', 'Cut him off while he’s open']
  ];
  if (b.phase === 2) return [
    ['slam', 'Call the big slam'],
    ['flash', 'Take the wrist and chain a quick comeback'],
    b.production === 'curfew' ? ['wrap', 'Signal the ref to bring it home'] :
      b.production === 'camera' ? ['frame', 'Take the comeback towards the camera'] :
      ['breath', 'Take a knee and let the crowd come to you']
  ];
  if (b.phase === 4) return [
    ['give-two', b.rookie ? 'Give Nate a close two count' : 'Let him get a close two count'],
    ['take-two', 'Take the near fall for yourself'],
    ['go-home', 'Wave it off and call for the finish']
  ];
  if (b.format === 'timed') return [
    ['bell', 'Work to the bell as booked'],
    ['last-pin', 'Try to steal the pin before the bell'],
    ['safe-bell', 'Call for a clean break and let time run']
  ];
  return [
    ['booked', b.finish === 'win' ? 'Take the agreed cover' : 'Give him the agreed pin'],
    ['safe', 'Call for a simple finish'],
    ...(b.drill ? [] : [['steal', 'Catch him in a surprise roll-up']])
  ];
}

function wrestleBeat(b, move) {
  if (b.last || !boutOptions(b).some(([key]) => key === move)) return false;
  const heatBefore = b.heat, windBefore = b.wind;
  let text, motion = 'lock', result = null;
  if (b.phase === 0) {
    if (move === 'lock') {
      b.heat++; b.trust++;
      text = 'You trade holds until the front row starts following the hands. He relaxes his grip. You can work with that.';
    } else if (move === 'rush') {
      b.heat += 2; b.wind -= 2; motion = 'strike';
      text = 'The dropkick takes him off his feet. The front row barks. You’ve spent your biggest surprise inside thirty seconds.';
    } else if (move === 'heel') {
      b.heat += 2; b.wind--;
      b.delivered = true;
      text = 'You tell his corner they can carry him back to the car. His mates start the chant for him. The rest of the room picks it up.';
    } else if (move === 'frame-open') {
      b.wind--;
      b.heat += 2;
      b.delivered = true;
      motion = 'strike';
      text = 'You take the first exchange across the light. The operator stays with both of you, then the ref walks into frame to call for the finish.';
    } else {
      b.heat += b.caller === 'showboat' || b.ring === 'cold' ? 2 : 0;
      b.wind++;
      text = b.caller === 'showboat'
        ? 'You get the kids pointing at him. He points right back and argues with a seven-year-old.'
        : b.ring === 'cold'
          ? 'You pick out the loudest kid and get him chanting. The people behind him stop walking.'
          : 'You cup an ear. A bloke near the door takes the opportunity to order another sausage.';
    }
  } else if (b.phase === 1) {
    if (move === 'ropes' && b.ring === 'tight' && !b.checked) {
      b.wind--; b.wear++; motion = 'bump';
      text = 'You reach for the rope. He’s between you and the ref, who never sees your hand. You have to take the bump anyway.';
    } else if (move === 'sell' && b.ring === 'tight' && b.caller === 'bully' && !b.checked) {
      b.heat++; b.trust++; b.wear++; motion = 'bump';
      text = 'You go down on the first shot. The ref gets between you and the next one, and the front row lets him hear about it.';
    } else if (move === BOUT_CALLERS[b.caller].best) {
      b.heat += 2; b.trust++; b.wind += move === 'cutoff' ? -1 : 1;
      b.wear += move === 'sell' ? 1 : 0;
      motion = move === 'sell' ? 'bump' : move === 'cutoff' ? 'strike' : 'lock';
      text = BOUT_CALLERS[b.caller].payoff;
    } else if (move === 'ropes') {
      if (!b.checked) b.heat--;
      b.wind++;
      text = 'The ref gets the break. Your opponent backs off. So does the crowd.';
    } else {
      b.wind--; b.trust--; b.wear += 2; motion = 'bump';
      text = move === 'sell'
        ? 'You give him the bump, but he’s already on top of you calling for another. That one lands a little harder.'
        : 'He sees you coming and takes you straight back down. On the way past he says, “Listen.”';
    }
  } else if (b.phase === 2) {
    if (move === 'wrap') {
      b.wind++;
      b.delivered = true;
      text = 'You catch the ref’s eye and give the signal. The ref crosses between you and gets your opponent headed straight for the finish.';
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
    } else if (move === 'slam' && b.wind >= 3 && b.trust > 0) {
      b.wind -= 3; b.heat += 3; b.wear++; motion = 'slam';
      text = b.ring === 'soft'
        ? 'You walk him over to the firm side you marked. He gives you his weight, and the room hears the boards.'
        : 'He gives you his weight. You turn him over clean and the chairs scrape back all at once.';
    } else if (move === 'slam') {
      b.wind -= 2; b.heat--; b.trust--; b.wear += 3; motion = 'bump';
      text = 'You get him halfway up. He feels it going and drops to his feet. You take the awkward landing.';
    } else if (move === 'flash') {
      b.wind--; b.heat++; b.trust++; motion = 'strike';
      text = 'Wrist, escape, quick clothesline. You get them looking without putting either of you through the boards.';
    } else {
      b.wind += 2;
      if (b.heat >= 3) {
        b.heat++;
        text = 'You leave one knee down until the clapping becomes a rhythm. By the time you stand, they’re with you.';
      } else {
        b.heat--;
        text = 'You get your breath. A few people clap once, then somebody starts talking about where they’re parking.';
      }
    }
  } else if (b.phase === 4) {
    if (move === 'go-home') {
      b.wind++; b.heat--;
      text = 'You wave the ref across and take a breath while he passes the message. A few people sit back down.';
    } else if (b.wind >= (move === 'give-two' ? 2 : 3) && b.trust > 0) {
      b.wind -= move === 'give-two' ? 2 : 3;
      b.heat += move === 'give-two' ? 2 : 3;
      if (move === 'give-two') {
        b.trust++;
        b.gaveNearFall = true;
        motion = 'bump';
        text = 'He hooks the leg. You wait until the second count has landed before you turn a shoulder. Someone at the front swears the ref was slow.';
      } else {
        motion = 'strike';
        text = 'You fold him up. The third slap gets halfway down before his shoulder comes up. Two people have already started shouting that you won.';
      }
    } else {
      b.wind--; b.wear += 2; b.trust--; motion = 'bump';
      text = 'The cover comes a beat early. You knock knees trying to get into place and the ref tells both of you to take it home.';
    }
  } else if (b.format === 'timed') {
    const triedPin = move === 'last-pin';
    const won = triedPin && b.wind >= 2 && b.trust >= 2 && b.heat >= 3;
    const safe = move === 'safe-bell' || (!triedPin && (!b.wind || !b.trust));
    const rep = triedPin ? -2 : safe ? 2 : b.heat >= 4 ? 4 : 3;
    if (triedPin && !won) b.wear++;
    if (!triedPin && !safe) {
      if (b.wind === 1) b.wear++;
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
    let won = b.finish === 'win', rep = b.heat === 6 ? 4 : b.heat >= 4 ? 3 : b.heat >= 2 ? 2 : 1;
    if (move === 'steal') {
      won = b.wind >= 2 && (b.heat >= 3 || b.trust >= 2);
      rep = won ? -2 : -3;
      b.wear += won ? 1 : 3;
      text = won
        ? 'You catch both shoulders and get three. The crowd bites. Your opponent is already through the curtain telling the promoter you changed the finish.'
        : 'He feels you change the grip, kicks out and stacks you hard. You hear three while you’re still trying to breathe.';
    } else if (move === 'safe') {
      if (!b.trust) won = false;
      rep = Math.min(rep, 2);
      text = won
        ? 'You call a short cradle. He takes it. The ref counts three before anyone has to lift anybody.'
        : 'You call a short finish and let him fold you into a cradle. You’ll be able to walk into work on Monday.';
    } else if ((b.wind === 0 && !b.rehearsed) || !b.trust) {
      won = false; rep = 1; b.wear += 2;
      text = 'You’re half a beat out of sync. He waves off the planned spot, puts you on your back and gets the count. It looks a lot less graceful from the front row.';
    } else {
      rep += 1;
      text = won
        ? 'One. Two. Three. You get the cover right in front of the people you brought with you.'
        : 'You give him the three and stay down just long enough. When you look up, the front row’s angry at him. That was the job.';
    }
    motion = won ? 'pin-win' : 'pin-loss';
    result = { won, rep };
    if (b.format === 'sprint' && b.production === 'curfew' && move !== 'steal') b.delivered = true;
  }
  b.heat = boutLimit(b.heat, 6);
  b.wind = boutLimit(b.wind, 6);
  b.trust = boutLimit(b.trust, 4);
  b.last = { text, motion, result, heatBefore, windBefore, move };
  if (result && move === 'steal') b.last.result.changedFinish = true;
  return true;
}
