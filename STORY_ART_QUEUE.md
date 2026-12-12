# Story Mode illustration queue

Ten panels are now wired in Story Mode. **Still open: Redgum chef-hat poster, and a separate generic weekly tape-study variant if needed.** Existing moment art already covers the lunch-break flyer discovery, shopping-centre flyer handout, pushing the mower, ring load-in, newspaper front page, Redgum canteen and high-fives, the gym mirror, bills and the wide Expo venue. Reuse those rather than redrawing them.

**Common prompt prefix:** Single widescreen 16:9 comic panel in the established Indie Heat inked style. Use supplied character references exactly: same faces, build, hair, tattoos and scene-appropriate clothes. Small Australian indie wrestling, not a TV arena. Keep the key expressions, hands and props inside the central 75% for crop safety. No captions, speech bubbles, watermarks or real logos. Keep chosen ring names out of the art so the game can render them.

## First batch

1. **Expo nerves — `expo-waiting.webp`.** Inside the packed convention aisle, Bushido in blue ring gear waits in the gap between two vendor stalls. He’s counting through the match on his taped fingers as cosplayers brush past. The ring is visible down the aisle. No entrance tunnel, no known cosplay IP. Use on the first two `expoEntrance()` beats; retain existing wide art for the venue reveal, and don't reuse this shot after the match.
2. **Chef-hat poster — `redgum-chef-poster.webp`.** Start from the original Redgum poster portrait and retain its photo, pose, palette and layout. Add a single pasted-in white chef hat that sits crooked over one eyebrow. Keep the handmade edit obvious. Leave the chosen name and readable copy for the UI. Show only on the chef choice in `renderRedgumPosterReply()`, never on the plain apology.
3. **Tape study — `training-tape-review.webp`.** Late at the kitchen table, casual Bushido pauses a shaky backyard training clip right before the wrist cue. The laptop shows him and a partner; present-day Bushido mirrors the hand position while taking notes. Use on the own-tape branch. For later weekly tape study, use a cropped variant with the screen subject out of focus so it can be a different match or opponent.
4. **Flyer pulled down — `pole-flyer-rib.webp`.** Tired Bushido in casual clothes tapes a cheap black-and-white flyer to the next pole, the bundle still under his arm. Behind him an anonymous hand peels the previous flyer off its pole. He doesn't notice. Don't reveal the saboteur or invent a legible flyer. Uses a follow-on street beat after the player stays to practise their pitch. It does not replace the opening discovery or mall handout.

## Second batch

5. **First press photo — `promo-shoot-paid.webp`.** Bushido in his actual blue ring gear on a taped X in a borrowed hall corner. Photographer, a single softbox, a creased backdrop and two regulars packing up while he waits. Steady pose, nervous grip on a glove. Conditional on the $55 photo route. Separate free-route companion: garage, bins shifted aside, plain wall, wife holding the phone level; don't use the paid shot for this branch.
6. **Wrong-song dance — `ternhaven-wrong-song.webp`.** Make it a front-row snapshot: Robby points as if that was the plan, Bushido steps the other way and they nearly bump shoulders. Two spectators start clapping in rhythm. Ternhaven's modest room, no big stage. Only after the dance choice, not during the shared setup or the music reset.
7. **First trip to the kettle — `recovery-kettle.webp`.** Home hallway at first light; Bushido rests one hand against a doorway on his way to the kettle. His wife quietly clears a kitchen chair. His gear bag stays by the front door. No surgery close-up, no hospital. Use on the `recoveryWeeks` home beat, not on a ringside or return-to-wrestling choice.
8. **Petrol money — `ternhaven-unpaid-petrol.webp`.** After midnight, wash the parked car in cold servo light. Bushido looks down at a fuel receipt and a phone with no readable screen while the passenger walks off with their gear bag. Use at the result where they promised to pay later and didn't. Don't imply a passenger in the solo or sit-out paths.
9. **Paid Mack shout-out — `mack-phone-clip.webp`.** A fictional retired TV wrestler, faded club shirt, slightly too-low phone propped against a mug, squinting at an index card as he loses his place. Cheap paid video, not a studio setup, no real resemblance. Keep the chosen ring name out of the frame. Show after a route buying his clip, never podcast-only.

On integration, check that choosing the alternate route never leaks the panel, that save/resume restores the right image, and that the art clears when its beat ends.

## Follow-up delivery: characters and new story panels

- Nate Vale, Cal Mercer, Shane Danger, Connor and Tex Wilde now have individual ring art rather than selecting a shared roster face. Connor and Shane use the submitted street clothes outside the match; the ring and match card keep their gear. Nate’s illustrated knee tap is exclusive to following his cue.
- Tara has separate neutral and angry portraits. Framehouse’s Marlowe has his own portrait, and the named Ternhaven/CLW promoter uses his own worried, pleased and scheming variants. Other promoters remain unchanged.
- Connor’s Redgum training picture goes before his later Ternhaven request. The first-pay artwork appears once on the first paid envelope in Story Mode; unpaid results and later payouts do not use it.
- Submitted originals are retained in the original chat archives; the game uses transparent portrait PNGs and WebP scene panels.
- Still awaiting dedicated Kip and Mara art, the chef-hat poster and (optional) generic weekly tape-study art.
