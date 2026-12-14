/* A deal paid for this week can turn into a different choice next week.
   Each incident has one offer and, if accepted, one follow-up. */
const BACKSTAGE_ARCS = {
  tow: {
    offer: {
      title:'One more load',
      prompt:'The booker wants you there on Saturday morning for the trailer and the posters. You’re rostered on. One bloke says he’s free all week and asks why you can’t do a couple of hours for the show.',
      options:[
        { label:'Promise to come in before doors', text:'You swap a shift to make it work. They write you on the trailer checklist and hand you the posters.', e:{}, follow:true },
        { label:'Keep your shift and say you’re unavailable', text:'They ask the other bloke. Later you see his face on the promo they’d asked you to put up.', e:{} }
      ]
    },
    callback: {
      title:'The trailer is on its way',
      prompt:'The crew texts at breakfast. The trailer will be there in twenty minutes. Your shift swap fell through. Work wants to know if you’re coming in.',
      options:[
        { label:'Get up and help unload as promised', text:'You give away the shift and make the back gate first. The crew remember who turned up when they sort out the next call sheet.', e:{bod:-5,rp:1}, rel:2, reply:'crew-return' },
        { label:'Go back to your rostered shift', text:'You work the shift. They carry the boards in short-handed and call one of the boys for the next spare booking.', e:{mon:50,rp:-2}, rel:-3, reply:'crew-hold' }
      ]
    }
  },
  clip: {
    offer: {
      title:'A clip for the sponsor',
      prompt:'The promoter wants the card to film free clips for the event page. Someone with a clip-on mic offers to feature you if you give them a line about how rough the match was. They keep the raw take.',
      options:[
        { label:'Film the line in exchange for the feature', text:'You hang back after the match to film it. They promise a tag when it goes up.', e:{}, follow:true },
        { label:'Film a line thanking the crowd instead', text:'They keep that take for the event page. It gets a few shares from people who were there.', e:{ca:1} },
        { label:'Keep the camera out of it', text:'They move on to somebody still in gear. By the time you get to the door, he’s on his third take.', e:{} }
      ]
    },
    callback: {
      title:'That clip is everywhere',
      prompt:'The page cut your line over footage of another wrestler missing a catch. It looks like you’re calling him unsafe. They want you to wait until after the next advert runs.',
      options:[
        { label:'Insist they pull the clip tonight', preview:'Get the bad clip taken down · Lose the feature', text:'The clip comes down. The wrestler messages “cheers”. The promoter takes your name out of the next feature.', e:{rp:1}, rel:-1 },
        { label:'Put your own correction up', preview:'Reach people who saw the clip · Risk your next booking', text:'You post what the line was actually about. The wrestler shares it. The booker asks why they had to find out in the comments.', e:{rp:1,ca:2}, rel:-3, reply:'clip-hold' },
        { label:'Leave the clip up and keep the feature', preview:'Keep the attention · Damage your standing in the locker room', text:'The clip keeps getting shared. At the next show, two wrestlers check where your phone is before they’ll talk about the match.', e:{rp:-3,ca:3} }
      ]
    }
  },
  slot: {
    offer: {
      title:'A better place on the card',
      prompt:'The booker’s been friendly all night. Now he slides a run sheet across and offers you a higher slot next time. Dazza Blaze is still pencilled in. You’ve heard him ask twice whether somebody’s trying to take his place.',
      options:[
        { label:'Take the slot and let the booker tell Dazza', text:'Your name goes on the draft poster before the paper run sheet has been changed.', e:{rp:3}, follow:true },
        { label:'Ask the booker to talk to Dazza first', text:'The booker moves on. Dazza gives you a nod when he finds out who asked.', e:{rp:1} }
      ]
    },
    callback: {
      title:'Dazza saw the poster',
      prompt:'Dazza sends you his original booking message. He’s already taken the shift off work. The booker told him you came asking for his spot. Dazza wants to know why you shook his hand at pack-down and never said a word.',
      options:[
        { label:'Back Dazza and give him the spot back', text:'Dazza gets his slot. The booker says he’ll call you when there’s something else and stops replying.', e:{rp:-2}, rel:-2, peer:'trusted', reply:'slot-hold' },
        { label:'Keep the spot and forward the booker’s offer', text:'Dazza sees who moved the card. He still knows you took the spot. Next time you work him, he’s going to remember it.', e:{rp:-2}, peer:'bumped', reply:'slot-rematch' }
      ]
    }
  },
  rookie: {
    offer: {
      title:'Someone’s first proper match',
      prompt:'The booker wants you to work with Nate Vale next time. He can do the holds in training. He knows the moves. He’s never had to remember which one comes next with twenty people staring and nobody clapping.',
      options:[
        { label:'Tell Nate you’ll work with him', text:'Nate asks who calls the match. You say you’ll work that out before doors.', e:{}, follow:true },
        { label:'Ask the booker to find someone else', text:'Nate puts his gear back in the bag. The booker says he’ll ring around.', e:{} }
      ]
    },
    callback: {
      title:'Nate wants a run-through',
      prompt:'Nate wants to rehearse the bit where it looks like he’s lost, then he gets a shoulder up just in time. It’s your night off. The booker’s happy for him to win if the kids get a real fright before he does.',
      options:[
        { label:'Give up the night off and rehearse it', text:'You rehearse the almost-pin until Nate waits for your cue instead of staring at the ref. On his last try you almost believe he’s out of it, and you’re the one holding him down.', e:{bod:-3}, reply:'rookie-rehearsed' },
        { label:'Have him meet you before doors', text:'Nate has the finish in a text. The two of you will have to call the rest with people watching.', e:{}, reply:'rookie-live' }
      ]
    }
  },
  runningOrder: {
    offer: {
      title:'The main event wants more time',
      prompt:'The booker can guarantee you a slot on the next card if you help get the running order under control. The main event has asked for six extra minutes again.',
      options:[
        { label:'Say you can work to the running order', text:'The booker pencils you in and says the exact time depends on what the main event sends through.', e:{}, follow:true },
        { label:'Wait for a slot with room to work', text:'The booker leaves your name off the draft. The main event gets its extra minutes either way.', e:{} }
      ]
    },
    callback: {
      title:'How much time do you need?',
      prompt:'The running order came back. The booker can fit a short sprint or a fixed time-limit draw further up the card. Either way, the timekeeper will have a word before you go out.',
      options:[
        { label:'Take the short sprint', text:'The booker marks the slot for an opening and a finish. There’s no space for a comeback in between.', e:{}, reply:'run-sprint' },
        { label:'Offer the time-limit draw', text:'The timekeeper gets the length in writing. You’ll be working right up to the bell.', e:{}, reply:'run-timed' },
        { label:'Give the slot back', text:'The booker crosses you off this month’s running order and starts ringing around.', e:{}, reply:'run-hold' }
      ]
    }
  },
  tickets: {
    offer: {
      title:'Put your name on the tickets',
      prompt:'The promoter will put you on the next poster if you take a stack of ten tickets on consignment. Anything you don’t sell has to come back before the print deadline.',
      options:[
        { label:'Take the stack and put your name up', text:'The promoter adds your face to the draft. You go home with ten tickets in your gear bag.', e:{rp:2}, follow:true },
        { label:'Leave the tickets with the door crew', text:'They leave your name off the flyer. You’re still welcome on the card if the door comes good.', e:{} }
      ]
    },
    callback: {
      title:'The door count is short',
      prompt:'You sold a few to people from work. The promoter texts that the poster is already printed. They want twenty dollars for the unsold tickets or an answer right now.',
      options:[
        { label:'Pay the twenty and keep the booking', preview:'Keep the offer · Travel and ring crew still on you', text:'Your name stays up. You’ve paid to sell their tickets and you’ll pay again to get to the show. They still expect you on the ring crew.', e:{mon:-20}, rel:1, reply:'ticket-return' },
        { label:'Return the tickets and challenge the demand', preview:'Keep the $20 · Risk losing the offer', text:'You show them the original message. They take the tickets and call someone else for the spot.', e:{rp:-1}, rel:-3, reply:'ticket-hold' }
      ]
    }
  },
  // Later visits: the people you help can still hang you out to dry.
  cover: {
    offer: {
      title:'Cover for Lachlan',
      prompt:'Lucky Lachlan pulls you aside at the merch table. A bigger show two hours north wants him the same night as this hall’s next card. It pays three times as much. He asks you to tell the booker he’s crook if anybody asks, just this once.',
      options:[
        { label:'Say you’ll cover for him', preview:'Help a mate get the bigger booking · You’re in it if it comes out', text:'Lachlan grips your hand and says you’re a lifesaver. He already has the drive planned.', e:{}, follow:true },
        { label:'Tell him to ask the booker himself', preview:'Stay out of it · Lachlan won’t forget you said no', text:'Lachlan says “fair enough” in the voice people use when it isn’t. He goes to find someone else.', e:{}, peerName:'Lucky Lachlan', peer:'overruled' }
      ]
    },
    callback: {
      title:'The booker found the other poster',
      prompt:'The booker saw Lachlan on the poster for the show up north. When she asked him, Lachlan said covering was your idea and you’d sorted it with her. She wants to hear it from you.',
      options:[
        { label:'Tell her the truth, including your part', preview:'Clear the air · You both wear it', text:'You tell her he asked and you said yes. She says she’d rather know than be lied to. Lachlan hears it from her, not you, and he stops saying hello.', e:{rp:1}, rel:1, peerName:'Lucky Lachlan', peer:'bumped' },
        { label:'Wear it so he keeps the booking', preview:'Protect Lachlan · Your name takes the hit', text:'You say it was your idea. The booker writes something down and stops looking at you. Lachlan sends a thumbs-up and nothing else.', e:{rp:-2}, rel:-2, reply:'cover-hold' },
        { label:'Ask for both of you in the same room', preview:'Make him say it to your face · Risk the booker’s patience', text:'Lachlan tries the same story with you standing there and can’t finish it. The booker books you against him next time and tells you both to sort it out in the ring.', e:{rp:1}, rel:-1, reply:'cover-rematch' }
      ]
    }
  },
  raise: {
    offer: {
      title:'Ask for more together',
      prompt:'Shane Danger has done the sums. The hall is full every month and the undercard still gets forty dollars. He wants the four of you to go to the booker together and ask for sixty. “If we all ask, she can’t say no to everyone.”',
      options:[
        { label:'Put your name on it with the others', preview:'Stand with the undercard · The booker will remember who asked', text:'Shane writes four names on the back of a run sheet. Yours is second.', e:{}, follow:true },
        { label:'Keep your head down for now', preview:'Stay out of the pay fight · The others notice', text:'Shane shrugs and says he’ll leave a space for you. The others look at you a bit longer than usual.', e:{rp:-1} }
      ]
    },
    callback: {
      title:'Shane got his sixty',
      prompt:'The booker rings you. Shane came in on his own on Tuesday and took sixty for himself. He told her the rest of you were “happy as you are”. She wants to know if that’s true before she prints the pay sheet.',
      options:[
        { label:'Ask for the sixty for all four', preview:'Back pay for the undercard · Shane will remember who rang', text:'You tell her what Shane told the rest of you. She goes quiet, then agrees to fifty for the undercard. The other three hear it was you who rang back.', e:{mon:20,rp:2}, rel:-1, peerName:'Shane Danger', peer:'burned', reply:'raise-fifty' },
        { label:'Tell her you’re fine with forty', preview:'Keep the booker happy · The undercard stays on forty', text:'She thanks you for being easy to work with. At the next show the other three change in the car park.', e:{rp:-2}, rel:2 },
        { label:'Call Shane out in front of the locker room', preview:'Win over the locker room · Shane won’t trust you in the ring', text:'You read out the run sheet with four names on it. Shane laughs it off until nobody laughs with him. The booker puts you two on the next card.', e:{rp:1,ow:1}, peerName:'Shane Danger', peer:'burned', reply:'raise-rematch' }
      ]
    }
  },
  finisher: {
    offer: {
      title:'Kid Venom wants your finish',
      prompt:'Kid Venom is cutting a highlight reel for a promoter interstate. He asks if he can use your finish on it, just for the reel. “Nobody down there has seen it. It’s not like I’m doing it here.”',
      options:[
        { label:'Let him borrow it for the reel', preview:'Help him get the booking · It’s your move on the tape', text:'He thanks you twice and asks you to show him the grip. You walk him through it on the crash mat.', e:{}, follow:true },
        { label:'Help him build his own finish', preview:'A late night on the crash mat · Kid Venom would work with you again', text:'You stay an hour after the show and help him find something that suits his size. He lands it on the third go and laughs like a kid.', e:{bod:-3,sk:1}, peerName:'Kid Venom', peer:'trusted' }
      ]
    },
    callback: {
      title:'Your finish is on his poster',
      prompt:'The expo card is out. Kid Venom is on it, and the photo is him hitting your finish. The page calls it “the Venom Drop”. People at work have started sending you the link.',
      options:[
        { label:'Let it go and find a new finish', preview:'Keep the peace · Lose the move the crowd knows you for', text:'You tell him congratulations and mean about half of it. You start working on something new in the garage.', e:{rp:1,ca:-2,sk:1} },
        { label:'Ask the booker for a match over it', preview:'Settle it in the ring · Kid Venom won’t make it easy', text:'The booker loves it. Two blokes, one finish. She puts it on the next card and tells you both to make it look personal.', e:{ca:2}, rel:1, peerName:'Kid Venom', peer:'bumped', reply:'finisher-rematch' },
        { label:'Post the old clip that shows it was yours', preview:'The crowd sees whose move it was · The booker won’t like the comments', text:'The old clip gets more views in a night than anything you’ve posted. Kid Venom stops replying. So does the booker, for a while.', e:{ca:3}, rel:-2, peerName:'Kid Venom', peer:'burned' }
      ]
    }
  }
};

/* The next booking board honours these deals before filling the rest of the card. */
const BOOKING_REPLIES = {
  'crew-return': { arc:'tow', offer:'The crew asked for you after you helped unload. Same start time as last week.' },
  'crew-hold': { arc:'tow', notice:'The crew gave this month’s spare slot away after you missed the trailer.' },
  'clip-hold': { arc:'clip', notice:'The booker has taken you off this month’s list after you posted the correction.' },
  'slot-hold': { arc:'slot', notice:'The booker filled your date when you gave Dazza his spot back.' },
  'slot-rematch': { arc:'slot', offer:'The booker put you across from Dazza Blaze. He’s seen both versions of the run sheet.', opponent:'Dazza Blaze' },
  'ticket-return': { arc:'tickets', offer:'The door crew counted the twenty. Your name stayed on the poster.' },
  'ticket-hold': { arc:'tickets', notice:'The booker pulled this month’s offer when you returned the tickets.' },
  'rookie-rehearsed': { arc:'rookie', offer:'Nate Vale’s first proper match. He’s ready to call the near fall you rehearsed.', opponent:'Nate Vale', format:'feature', coached:true },
  'rookie-live': { arc:'rookie', offer:'Nate Vale’s first proper match. He knows the finish and is waiting to hear the rest.', opponent:'Nate Vale', format:'feature' },
  'run-sprint': { arc:'runningOrder', offer:'The booker has reserved a short slot before the main event.', format:'sprint' },
  'run-timed': { arc:'runningOrder', offer:'The booker has reserved a fixed time-limit draw.', format:'timed' },
  'run-hold': { arc:'runningOrder', notice:'The booker filled the slot after you gave it back.' },
  'cover-hold': { arc:'cover', notice:'The booker has gone quiet since you took the blame for Lachlan’s night off.' },
  'cover-rematch': { arc:'cover', offer:'The booker put you across from Lucky Lachlan. You both know why.', opponent:'Lucky Lachlan' },
  'raise-fifty': { arc:'raise', offer:'The undercard is on fifty now. The booker kept a date for you anyway.' },
  'raise-rematch': { arc:'raise', offer:'The booker put you across from Shane Danger after the run sheet came out.', opponent:'Shane Danger' },
  'finisher-rematch': { arc:'finisher', offer:'Two blokes, one finish. The booker has you against Kid Venom.', opponent:'Kid Venom', format:'feature' }
};
