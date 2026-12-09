/* A deal paid for this week can turn into a different choice next week.
   Each incident has one offer and, if accepted, one follow-up. */
const BACKSTAGE_ARCS = {
  tow: {
    offer: {
      title:'One more load',
      prompt:'The ring crew are counting fuel money into the till. There’s a spare twenty if you can be there next weekend to unload the trailer.',
      options:[
        { label:'Take the twenty and promise to unload', text:'They hand you the note and write your number on the trailer checklist.', e:{mon:20}, follow:true },
        { label:'Tell them to keep it for whoever drives', text:'The note goes back in the tin. They ask if you know anyone with a towbar.', e:{} }
      ]
    },
    callback: {
      title:'The trailer is on its way',
      prompt:'The crew texts at breakfast. The trailer will be there in twenty minutes. You’d put the morning aside to let your back settle.',
      options:[
        { label:'Get up and help unload as promised', text:'You’re the first person at the back gate. The crew remember who turned up when they sort out the next call sheet.', e:{bod:-5,rp:1}, rel:2, reply:'crew-return' },
        { label:'Say you can’t make it and keep the twenty', text:'They carry the boards in short-handed. Your mate gets the next message about a spare booking. You hear about it after.', e:{rp:-2}, rel:-3, reply:'crew-hold' }
      ]
    }
  },
  clip: {
    offer: {
      title:'A clip for the sponsor',
      prompt:'Someone with a phone and a clip-on mic offers twenty-five dollars for a line about how rough the match was. They want to keep the raw take.',
      options:[
        { label:'Take the money and give them the line', text:'You say it once, louder than you’d say it in the room. They pay before they stop recording.', e:{mon:25}, follow:true },
        { label:'Film a line thanking the crowd instead', text:'They keep that take for the event page. It gets a few shares from people who were there.', e:{rp:1} },
        { label:'Keep the camera out of it', text:'They move on to somebody still in gear. By the time you get to the door, he’s on his third take.', e:{} }
      ]
    },
    callback: {
      title:'That clip is everywhere',
      prompt:'The page cut your line over footage of another wrestler missing a catch. It looks like you’re calling him unsafe. They’ll take it down if you give back the twenty-five.',
      options:[
        { label:'Return the twenty-five and ask them to pull it', text:'The post goes down. The wrestler messages “cheers” before the page even replies to you.', e:{mon:-25,rp:1}, rel:-1 },
        { label:'Put your own correction up', text:'You post what the line was actually about. The wrestler shares it. The booker asks why they had to find out in the comments.', e:{rp:1}, rel:-3, reply:'clip-hold' },
        { label:'Keep the money and let it blow over', text:'The page leaves it up. At the next show, two people check where your phone is before they’ll talk about the match.', e:{rp:-3} }
      ]
    }
  },
  slot: {
    offer: {
      title:'A better place on the card',
      prompt:'The booker offers you the higher slot on the next card. The only catch is it still has Dazza Blaze’s name against it on the run sheet.',
      options:[
        { label:'Take the slot and let the booker tell Dazza', text:'Your name goes on the draft poster before the paper run sheet has been changed.', e:{rp:3}, follow:true },
        { label:'Ask the booker to talk to Dazza first', text:'The booker moves on. Dazza gives you a nod when he finds out who asked.', e:{rp:1} }
      ]
    },
    callback: {
      title:'Dazza saw the poster',
      prompt:'Dazza sends you his original booking message. He’s already taken the shift off work. The booker told him moving up was your idea.',
      options:[
        { label:'Back Dazza and give him the spot back', text:'Dazza gets his slot. The booker says he’ll call you when there’s something else and stops replying.', e:{rp:-2}, rel:-2, peer:'trusted', reply:'slot-hold' },
        { label:'Keep the spot and forward the booker’s offer', text:'Dazza sees who moved the card. He still knows you took the spot. Next time you work him, he’s going to remember it.', e:{rp:-2}, peer:'bumped', reply:'slot-rematch' }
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
        { label:'Pay the twenty and keep the booking', text:'Your name stays up. Between the tickets and fuel, you’ll need the door to do well just to come out even.', e:{mon:-20}, rel:1, reply:'ticket-return' },
        { label:'Return the tickets and challenge the demand', text:'You show them the original message. They take the tickets and call someone else for the spot.', e:{rp:-1}, rel:-3, reply:'ticket-hold' }
      ]
    }
  }
};

/* The next booking board honours these deals before filling the rest of the card. */
const BOOKING_REPLIES = {
  'crew-return': { arc:'tow', offer:'The crew asked for you after you helped unload. They can put up to eight dollars toward fuel.', fuelCredit:8 },
  'crew-hold': { arc:'tow', notice:'The crew gave this month’s spare slot away after you missed the trailer.' },
  'clip-hold': { arc:'clip', notice:'The booker has taken you off this month’s list after you posted the correction.' },
  'slot-hold': { arc:'slot', notice:'The booker filled your date when you gave Dazza his spot back.' },
  'slot-rematch': { arc:'slot', offer:'The booker put you across from Dazza Blaze. He’s seen both versions of the run sheet.', opponent:'Dazza Blaze' },
  'ticket-return': { arc:'tickets', offer:'The door crew counted the twenty. Your name stayed on the poster.' },
  'ticket-hold': { arc:'tickets', notice:'The booker pulled this month’s offer when you returned the tickets.' }
};
