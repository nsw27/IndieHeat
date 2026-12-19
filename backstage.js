/* A deal paid for this week can turn into a different choice next week.
   Each incident has one offer and, if accepted, one follow-up. */
const COUNTRY_PURSE = Object.freeze({ match:30, crew:50, fuel:70, setupBody:3, setupStamina:1 });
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
  // Keep these arc and reply keys stable for careers already in progress.
  cover: {
    offer: {
      title:'Lachlan hasn’t made bell time',
      prompt:'Lucky Lachlan calls from the road. The opener is in ten minutes and he won’t make it. He asks you to tell the booker he’s running late and take the match if she needs someone. You’ve already worked once tonight.',
      options:[
        { label:'Tell the booker and cover the opener', preview:'Play the opener now. Three exchanges, tired legs and no second fee.', text:'The booker needs someone in the ring, not a story about traffic. You go back through the curtain.', e:{}, follow:true, playCover:true },
        { label:'Pass on the message but leave the match alone', preview:'Protect your body · The booker finds a different stand-in', text:'You tell the booker he’s late and that you’re done for the night. She swaps the first two matches and calls someone still in gear.', e:{} }
      ]
    },
    callback: {
      title:'Lachlan thinks you took his spot',
      prompt:'The booker tells Lachlan the stand-in worked well enough that she might use you in the opener again. He tells the locker room you were angling for his slot. You still have the message where he asked for cover.',
      options:[
        { label:'Show the booker his message in private', preview:'Clear up who asked · Keep out of the locker-room argument', text:'The booker checks the time on the message against the run sheet. She leaves your name on the list but keeps the conversation between you.', e:{rp:1}, rel:1 },
        { label:'Leave the opener to Lachlan', preview:'Put the argument down · Give up this hall’s next date', text:'You tell the booker you were only standing in and you’ll sit the next date out. Lachlan gets his opener back. You get a weekend at home.', e:{bod:2}, reply:'cover-hold' },
        { label:'Offer to work the opener against him', preview:'Get the next date · Lachlan starts with less Trust', text:'The booker needs an opener and you’re both free. She books the two of you together and tells Lachlan she expects him to stick to the call.', e:{}, peerName:'Lucky Lachlan', peer:'bumped', reply:'cover-rematch' }
      ]
    }
  },
  raise: {
    offer: {
      title:'Four wrestlers, one pay ask',
      prompt:'Shane Danger says four of you are being offered thirty to wrestle. It’s three to four hours each way. That’s a whole tank before you even get in the ring. He wants you all to ask for fifty without having to do the early setup.',
      options:[
        { label:'Agree to hold out together', preview:'Ask for better pay as a group · No deal yet', text:'You tell him to put your name on the message, with the other three. Nobody’s been paid or promised a date.', e:{}, follow:true },
        { label:'Keep your booking separate from the pay ask', preview:'Keep the offered date in play · Negotiate your own rate', text:'You tell him you won’t bargain for someone else’s money. Shane leaves your name off the message.', e:{} }
      ]
    },
    callback: {
      title:'Shane took a separate deal',
      prompt:'The booker says it’s fifty if you’re there early to put the ring up, thirty if you can only wrestle. Shane took the fifty and pulled his name off the group ask. You’re still on the office roster till lunch. It won’t cover the drive if you turn up just for the match.',
      options:[
        { label:'Take the ring crew shift and wrestle', preview:`$${COUNTRY_PURSE.crew} guaranteed after the match · Early setup: −${COUNTRY_PURSE.setupBody} Body, −${COUNTRY_PURSE.setupStamina} starting Stamina`, text:'You give up the afternoon and tell her you can help get the ring up. She puts the fifty in writing. You still have to pay for fuel before you get any of it back.', e:{}, reply:'raise-crew' },
        { label:'Turn down the thirty and tell the other two', preview:'Back the pay ask · Give up the next paid date at this hall', text:'You let the other two know what was offered, without telling them what to do. The booker fills your date from the reserve list.', e:{rp:2}, rel:-1, reply:'raise-hold' },
        { label:'Take the match-only rate and work Shane', preview:`$${COUNTRY_PURSE.match} guaranteed after the match · No setup · Shane starts with less Trust`, text:'You can make bell time, just not setup. She offers you thirty to work Shane. The drive will cost more than you’re getting paid. You’ll still get a match in front of people.', e:{}, peerName:'Shane Danger', peer:'burned', reply:'raise-rematch' }
      ]
    }
  },
  finisher: {
    offer: {
      title:'Damian wants the match footage',
      prompt:'Damian needs a reel for an interstate booker. He asks for a clip from the match you just worked together. It’s the only angle he has with a crowd in the shot. You tell him he can use it privately, if the two of you get credited.',
      options:[
        { label:'Send him the clip for his private reel', preview:'Help his pitch · No permission to post it publicly', text:'You send the clip with the show name and both names in the message. He says he’ll use that credit.', e:{}, follow:true },
        { label:'Offer him a link to the credited match instead', preview:'Help without handing over the raw clip', text:'You send the event video and point him to the near fall. Anyone who opens it can see who worked the match.', e:{} }
      ]
    },
    callback: {
      title:'The clip went public without your name',
      prompt:'Damian has put your exchange up as his own highlight. He cropped the event slate and tagged the show, not you. The expo page shared it. People are asking for him back, and most of them don’t know who he worked.',
      options:[
        { label:'Ask the expo page to correct the credit', preview:'Get your name on the clip · No rematch requested', text:'You send the original event link. The page adds both names to the caption. You get credit without sending anybody after Damian.', e:{ca:2}, rel:1 },
        { label:'Pitch a rematch with both names on the poster', preview:'Use the attention to get a featured date · Damian starts with less Trust', text:'The booker sees people asking for more and offers you a featured rematch. You ask for both names on the poster before you say yes.', e:{}, peerName:'Damian', peer:'bumped', reply:'finisher-rematch' },
        { label:'Post your own full-angle clip', preview:'Reach more people · Strain things with Damian and the expo', text:'You post the full exchange under both names. The crowd gets to see both sides of the exchange. Damian takes his tag off the post.', e:{ca:3}, rel:-2, peerName:'Damian', peer:'burned' }
      ]
    }
  }
};

/* The next booking board honours these deals before filling the rest of the card. */
const BOOKING_REPLIES = {
  'kestrel-trial-return': { arc:'kestrelTrial', offer:'Pat wants you back against Damian. $30 after the match; return fuel is separate.', purse:30, opponent:'Damian', format:'sprint' },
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
  'cover-hold': { arc:'cover', notice:'You gave the opener back to Lucky Lachlan and sat this date out.' },
  'cover-rematch': { arc:'cover', offer:'The booker has you and Lucky Lachlan opening together.', opponent:'Lucky Lachlan' },
  'raise-fifty': { arc:'raise', offer:'$50 show guarantee in writing, paid after you work the card.', purse:50 },
  'raise-crew': { arc:'raise', offer:'$50 guaranteed after your match. Arrive early to set up the ring.', purse:COUNTRY_PURSE.crew, setupBody:COUNTRY_PURSE.setupBody, setupStamina:COUNTRY_PURSE.setupStamina },
  'raise-hold': { arc:'raise', notice:'You turned down thirty. The booker has filled this date.' },
  'raise-rematch': { arc:'raise', offer:'The booker has put you across from Shane Danger. $30 guaranteed after the show.', purse:COUNTRY_PURSE.match, opponent:'Shane Danger' },
  'finisher-rematch': { arc:'finisher', offer:'The booker has you against Damian again. Both names are on the card.', opponent:'Damian', format:'feature' }
};
