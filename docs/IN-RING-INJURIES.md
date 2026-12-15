# In-ring injuries

First pass applies to ordinary Story Mode singles bookings. Authored story, training, title, rumble and tag finishes are kept separate.

- A rough exchange can now produce a nosebleed or make an existing strain limiting in the ring. After the referee check, you can go straight to a short finish with the same agreed winner. Only simpler exchanges remain. This isn't a bonus for hiding an injury.
- Suspected concussion, a possible broken nose, or a possible major muscle tear stops the match. No pin, winner, disqualification or broken-finish penalty. Promised show pay goes through the usual envelope scene. The injury remains in the map and blocks contact until a medical review clears it. Rest and physio alone don't clear the medical flag.
- In-ring symptoms aren't diagnoses; the outcomes and career pacing are game mechanics, not return-to-play guidance. The Australian Sports Commission recommends immediate removal for suspected concussion: https://www.ausport.gov.au/concussion/parents_and_teachers/link_listing/what_to_do_for_suspected_concussion

Regression: `node tools/check-in-ring-injuries.cjs` tests actual ring actions for the head and nose paths, the minor alternate finish, the muscle-tear threshold, protected story bouts and the ongoing contact hold.

### When the partner wants his spot anyway

On a stoppage, a self-interested opponent can try to haul the player up and tell the ref the player is selling. The opponent's reaction depends on their approach and current Trust. The player decides what to tell the ref, not whether they can safely wrestle with a possible concussion.

- Raising the pressure directly puts it on the ref's record. The wrestler remembers it when you work together again. On the local card the booker can resent a complaint about their regular.
- Asking to stop without arguing it out in the ring keeps the same no-contest and care path. The player keeps their own account, but the other wrestler gets their story out first.
- In either case there’s no winner or career reward for wrestling on. This is a story about the pressure to do so, not how to evade a safety check.
