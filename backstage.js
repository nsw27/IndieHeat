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
      person:'Dazza Blaze', personRole:'Lost his spot',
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
      person:'Nate Vale', personRole:'First proper match',
      title:'Someone’s first proper match',
      prompt:'The booker wants you to work with Nate Vale next time. He can do the holds in training. He knows the moves. He’s never had to remember which one comes next with twenty people staring and nobody clapping.',
      options:[
        { label:'Tell Nate you’ll work with him', text:'Nate asks who calls the match. You say you’ll work that out before doors.', e:{}, follow:true },
        { label:'Ask the booker to find someone else', text:'Nate puts his gear back in the bag. The booker says he’ll ring around.', e:{} }
      ]
    },
    callback: {
      person:'Nate Vale', personRole:'Wants a run-through',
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
  // Later visits. Each one is a favour you do in good faith, a clear reason
  // the other wrestler turns it against you, and a choice about what to do.
  vouch: {
    offer: {
      person:'Brayden “The Bull” Hart', personRole:'Wants a spot on the card',
      title:'Put in a word for Brayden',
      prompt:'Brayden “The Bull” Hart has been left off the WAL card three months running. He’s behind on his car payments. He knows the booker listens to you, and he asks you to tell them he’s reliable so he gets a spot on the next card.',
      options:[
        { label:'Put in a word for him', preview:'Help him get a spot · The booker takes your word for it', text:'You tell the booker Brayden turns up on time and knows his job. The booker writes his name on a sticky note and says they’ll see what opens up.', e:{}, follow:true },
        { label:'Tell him to ask the booker himself', preview:'Stay out of it · Brayden won’t forget you said no', text:'Brayden says “all good” and doesn’t look at you for the rest of the night.', e:{}, peerName:'Brayden “The Bull” Hart', peer:'overruled' }
      ]
    },
    callback: {
      person:'Brayden “The Bull” Hart', personRole:'Took your spot',
      title:'Brayden took your spot',
      prompt:'The next WAL card is out. Brayden is on it and you aren’t. The booker says Brayden told them you wanted a month off for your kids’ school concert and had asked him to fill in. You never said that. He used your good word to get in the door, then used your family to take your place.',
      options:[
        { label:'Tell the booker you never asked for time off', preview:'Get your date back · You’ll face Brayden on the card', text:'The booker scrolls back through your messages and believes you. Brayden is off your date. The booker says if he wants your spot that badly, he can try to take it off you in the ring.', e:{rp:1}, rel:1, peerName:'Brayden “The Bull” Hart', peer:'burned', reply:'vouch-rematch' },
        { label:'Let him keep this one, and tell him it’s the last', preview:'Brayden makes his car payment · You lose this month’s WAL date', text:'You ring Brayden. He goes quiet, then says the car was going back on Friday. You tell him to keep this one, and to ask you straight next time. He says he owes you.', e:{rp:1}, peerName:'Brayden “The Bull” Hart', peer:'trusted', reply:'vouch-hold' }
      ]
    }
  },
  raise: {
    offer: {
      person:'Shane Danger', personRole:'Organising the pay ask',
      title:'Ask for more together',
      prompt:'Shane Danger has done the sums. Kestrel is nearly full every month and the undercard still gets forty dollars each. He wants all four of you on the undercard to ask the booker for sixty together. The Accountant says he’s in. “If we all ask, they can’t say no to everyone.”',
      options:[
        { label:'Put your name on it', preview:'Stand with the undercard · The booker will know who asked', text:'Shane writes four names on the back of a run sheet: his, yours, The Accountant’s and the opener’s. You all agree to go in together after the next show.', e:{}, follow:true },
        { label:'Stay out of the pay ask', preview:'No pay fight · Shane goes in a name short', text:'Shane says he understands. He writes three names instead of four.', e:{rp:-1} }
      ]
    },
    callback: {
      person:'The Accountant', personRole:'Went in on his own',
      title:'The Accountant went in first',
      prompt:'The night before you were all meant to go in, The Accountant went to the booker on his own. He offered to work every card for thirty dollars and help with the ring. The booker took it. Now the booker says the rest of the undercard can stay on forty, or step aside for someone who’ll do it for thirty.',
      options:[
        { label:'Stand with Shane and hold out for sixty', preview:'Lose this month’s Kestrel date · Shane sees you kept your word', text:'You and Shane tell the booker the names on the run sheet still stand. The booker leaves you both off this month. Shane says he won’t forget that you stayed.', e:{rp:2}, rel:-2, peerName:'Shane Danger', peer:'trusted', reply:'raise-hold' },
        { label:'Take the forty and keep your date', preview:'Keep working · Shane asks on his own', text:'You take the forty. Shane goes in alone and gets nothing. He still says hello, but he stops asking you for lifts.', e:{rp:-1}, rel:1, peerName:'Shane Danger', peer:'bumped' },
        { label:'Ask The Accountant why, in front of everyone', preview:'The locker room backs you · He’s your next opponent', text:'You ask him in the locker room why he went in alone. He says someone had to be realistic. Nobody laughs. The booker hears about it and puts you against him on the next card, because a grudge sells tickets.', e:{rp:1,ow:1}, peerName:'The Accountant', peer:'burned', reply:'raise-rematch' }
      ]
    }
  },
  finisher: {
    offer: {
      person:'Kid Venom', personRole:'Has a tryout interstate',
      title:'Kid Venom wants to learn your finish',
      prompt:'Kid Venom has a tryout interstate next month. He wants a highlight reel that stands out, and he asks you to teach him your finish for it. “It’s just for the tape. I’d never use it round here.”',
      options:[
        { label:'Teach him your finish', preview:'Help with his tryout · Your move ends up on his tape', text:'You show him the grip and where to put his feet on the crash mat. He lands it on the third go and thanks you twice.', e:{}, follow:true },
        { label:'Help him build a finish of his own', preview:'A late night on the crash mat · Kid Venom gets his own move', text:'You stay an hour after the show and help him find something that suits his size. He lands it on the third go and laughs like a kid.', e:{bod:-3,sk:1}, peerName:'Kid Venom', peer:'trusted' }
      ]
    },
    callback: {
      person:'Kid Venom', personRole:'“The Venom Drop”',
      title:'Your finish is on his poster',
      prompt:'The convention card is out. Kid Venom is on it, in the match before yours, and the poster shows him hitting your finish. They’re calling it “the Venom Drop”. The booker messages you: if he does it first, the crowd will think you copied him, so leave it out of your match.',
      options:[
        { label:'Send the booker your old clip of it', preview:'Prove it’s yours · You’ll face Kid Venom on the card', text:'You send a clip from last year of you hitting it. The booker agrees it’s yours, and sees a match in it. Next card it’s you against Kid Venom, and the crowd gets to see whose move it really is.', e:{ca:2}, rel:1, peerName:'Kid Venom', peer:'burned', reply:'finisher-rematch' },
        { label:'Let him have it and build a new finish', preview:'Keep the peace · Lose the move the crowd knows', text:'You tell him congratulations and mean about half of it. You spend the week in the garage working on something new.', e:{rp:1,ca:-2,sk:1}, peerName:'Kid Venom', peer:'bumped' }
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
  'vouch-hold': { arc:'vouch', notice:'You gave Brayden this month’s WAL date. The booker will call when another spot opens.' },
  'vouch-rematch': { arc:'vouch', offer:'The booker has you against Brayden “The Bull” Hart. He lied to take your spot. Now he has to try to take it off you in the ring.', opponent:'Brayden “The Bull” Hart' },
  'raise-hold': { arc:'raise', notice:'You and Shane held out for sixty. Kestrel left you both off this month.' },
  'raise-rematch': { arc:'raise', offer:'The booker has you against The Accountant. The whole locker room knows he undercut the pay ask.', opponent:'The Accountant' },
  'finisher-rematch': { arc:'finisher', offer:'The booker has you against Kid Venom. You both use the same finish. The crowd gets to see whose it really is.', opponent:'Kid Venom', format:'feature' }
};
