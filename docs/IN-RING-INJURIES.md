# In-ring injuries

First pass applies to ordinary Story Mode singles bookings. Authored story, training, title, rumble and tag finishes are kept separate.

- A rough exchange can now produce a nosebleed or make an existing strain limiting in the ring. After the referee check, you can go straight to a short finish with the same agreed winner. Only simpler exchanges remain. This isn't a bonus for hiding an injury.
- Suspected concussion, a possible broken nose, or a possible major muscle tear stops the match. No pin, winner, disqualification or broken-finish penalty. Promised show pay goes through the usual envelope scene. The injury remains in the map and blocks contact until a medical review clears it. Rest and physio alone don't clear the medical flag.
- In-ring symptoms aren't diagnoses; the outcomes and career pacing are game mechanics, not return-to-play guidance. The Australian Sports Commission recommends immediate removal for suspected concussion: https://www.ausport.gov.au/concussion/parents_and_teachers/link_listing/what_to_do_for_suspected_concussion

Regression: `node tools/check-in-ring-injuries.cjs` tests actual ring actions for the head and nose paths, the minor alternate finish, the muscle-tear threshold, protected story bouts and the ongoing contact hold.
