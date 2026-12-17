# Indie Heat: first-player clarity pass

Scope: Story from the title menu through all eight chapters and its six ending presentations, with a separate first-run look at The Circuit. This is a source walkthrough and play of the match rules through the real resolver, not a blind live playthrough. The inventory covers 39 scenes, 60 authored decisions, 25 match entry points and six scheduled planner hand-offs. It does not count every dynamic panel or exercise every branch.

**Main takeaway:** The ring works best when I can see my job, pick the exchange and stay on its result for as long as I want. Away from the ring, the recurring confusion is “what should I do next, and what will it cost?” Helping players see that does more than giving them another tutorial screen.

| First-time checkpoint | Where I hesitate | This pass / remaining |
| --- | --- | --- |
| Title and new career | “The Circuit” sounds like the main story or a difficulty. | Fixed: the title screen now distinguishes the story from a shorter three-month run. The existing intro story is intact. |
| The Flier and WAL | $50 is the seminar, not coaching. It is easy to assume either buys a match. The drills make the learning playable, but a player who skips or delays paid coaching may not know when their first real booking becomes available. | Fee and early paid/open-practice routes checked. Next: give the player one clearly marked next step at the free/paid practice hand-off, rather than explaining the entire career wallet. |
| The Grind and Kestrel | “Gabe gets the pin” can read like an instruction to play badly. The meaningful goal is to get the crowd behind you *and* give Gabe the finish. | Paid/open drills and a booked-loss Kestrel fixture pass. The recap explicitly credits a clean booked loss. Next: verify in fullscreen that the goal and both move arrows are visible at once. |
| Early public shows | The result disappearing after a couple of seconds made the next choice feel automatic. It also made a player infer how much Body or Trust the previous decision cost. | Fixed: all resolved non-finishes wait for the player. The following screen has a compact, expandable Last exchange receipt. Timing challenges still run on their own clocks. |
| New Rules / Redgum | Rep, Crowd during a match, Crowd Appeal across a career, and goodwill with one booker are not interchangeable. A louder reaction doesn’t guarantee the next date. | The systems are distinct in the code. Next: put the distinction on the *first* affected recap and first rejected booking, not in a glossary wall. |
| Word Gets Around / footage | A saved clip, a public post and a private pitch do three different jobs. “Ready” is not enough to tell a player where to finish the job, particularly after returning from the inbox. | Travel-to-footage, eligibility and a local pitch verified in the model. Next: where a clip is awarded, point directly to the right action and name the actual destination (fans or booker). |
| The tag hand-off | “Legal wrestler” and “worked the crowd” are easy to conflate. A cheer cannot make a tag official. | Fixed brief: the tag objective states the agreed team result in plain language. Tests cover the plain tag, the palm-up cue, a too-early press, misses, and Bushido taking the tag. Next: live-check how quickly the player can identify who is in without reading the whole panel. |
| Two in a Car / calendar | An expensively earned booking can leave the player poorer, but the debit must not be a surprise. “One step from the belt” gave preparation choices before revealing the $80 singles trip. | Fixed: that prompt now quotes return fuel and what remains or goes short, using the same amount as the actual debit. The date and its consequences still happen. Both Saltline travel routes, the fly-in cost and paid/declined routes pass their existing checks. |
| Daybreak and Your Terms | Finishing, winning and keeping an agreement aren’t the same thing. A stopped W.A.R. opener must not be treated as one of Robby’s paid bookings. | Fixed: the W.A.R. stoppage keeps its no-winner recap, doesn’t queue a separate booker envelope, and has its own ending beat. Checks cover Leroy and the six ending states. Next: verify the stay/walk paths from real saves, including a very low-Body save. |
| The Circuit | Good shorter entry point if the player wants bouts, but starting with gear and footage skips the story's explanation of why losing cleanly is often the right call. | Mode label fixed. A normal Circuit match fixture passes. A full three-month Circuit run and save/resume have not been visually tested in this pass. |

## Playtest priority

1. **1366×768 and 1024×576, Windows fullscreen:** do the first two WAL lessons and the Gabe trial without debug shortcuts. Check Continue/Choose Move, headings, move arrows, and the Last exchange details with the panel open.
2. **Trace a date through three screens:** compare the booking quote, travel debit and after-show receipt. Save and resume before and after the pin, then check pay and footage were recorded once.
3. **Play one tag and one late career branch:** deliberately mistime a hot tag. At Daybreak either stay or walk, then take the other path on a separate save. Check the first W.A.R. card both with and without a medically cleared player.
4. Run a full Circuit month with no cash cushion; verify the board shows a viable next step and doesn't imply a guaranteed return date.

Automated coverage: nine bout fixtures, six ending states, early practice including old saves, both rebound routes, tag timing, wrist/catch animation guards, interstate costs and story callbacks. Browser rendering, live Controller/Windows input, pacing by actual play time and visual clipping are not signed off.

## Follow-up cleanup

- Open-practice choices state the later debut route. Kestrel’s paid tune-up stays visible if short of cash, and the prompt points to the free ring-crew route. The main opening is not rewritten.
- The first public result distinguishes the match Crowd meter from career Crowd Appeal, Rep and individual goodwill. Tags identify the wrestler in the ring in words.
- Find saved footage takes you to the corresponding weekly card, without taking the night. The reel distinguishes a public post from an introduction or a pitch to a known contact. New reel sessions can be previewed, saved and left without using the night or taking a missed-request penalty. Export spends the night exactly once; already-committed legacy sessions retain their old behavior.
- The Circuit now shows the actual 35 Body target up front, and shows current goals, fare reserve and bills on the booking board. The win criteria are unchanged.
- The automated audit and first-career hand-off fixtures passed. Short-height screen layout, full Windows session, and full three-month Circuit play are still playtest items.
