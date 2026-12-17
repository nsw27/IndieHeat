# Fresh-eyes playtest of d096453 (review/comic-match-page)

Progress notes, saved as the review goes. Review only: no game code changed on this branch.
Run in headless Chromium (software rendering) through Playwright, not the Windows EXE.

## Status (2026-12-17 12:45 UTC)
- Done: title, name, Chapter 1 (flier), Chapter 2 intro and training prices, first practice match.
- Route taken: "Take the flier home and sleep on it", then "Don't pay. Let the coached places go."
- Next: birthday-party booking, normal singles, low-Stamina route, Story tag match and five-count,
  near-fall/pin, Circuit, Kayfabe (Rocco's charge replays), four viewports, keyboard and controller.

## Findings so far (all 1366x768 unless noted)
1. Story, practice match, Finish phase: header says "Choose how much to put into the finish",
   but the call shows "Move 1 of 1" with both arrows disabled. A phase with no decision.
   Fix: either offer a second finish call (e.g. a riskier near-fall before the cover), or reword the
   header to "Take the cover you agreed on".
2. Story, match screen: layout jumps between picking a move and seeing the result. On pick the ring
   art is a ~380px-wide strip centred in a ~950px panel (dead space both sides); on result the ring
   moves left and grows, and the right panel has a large empty gap above Next Exchange.
   Fix: keep one ring frame size for both states and let the result text sit in the same slot as the call.
3. Story, chapter card and first scene: the moment picture sits inside a taller white frame with
   black bands above and below.
   Fix: size the frame to the image's aspect ratio (or drop the outer frame when a moment is shown).
4. Career sidebar: meter cue labels clip ("can train and trave…"; Reputation "no cue yet" squashed).
5. First choice card: "+$100 Cash" (talk to wife) reads as the obvious pick next to +3 Rep / +3 Body
   when coaching costs money. Body preview matched the result (75 -> 78). Design note, not a defect.

## Test-rig notes (not game defects)
- Some match screens would not capture a screenshot until running animations were paused;
  the first practice match had ~296 running CSS animations (crowd sway, flashes, drift, grain).
  Worth a look for low-end PCs, but unconfirmed outside software rendering.

Screenshots: /mnt/project-files/indieheat-review/fresh-eyes/ in the Claude project (not committed).

## Update 2 (2026-12-17 ~13:00 UTC)

Played on: the Shane Danger singles (WAL hall, Ch3) and a Gabe Ward tune-up (Ch4). Kayfabe started (Nate Vale vs Bushido).

6. **Finish-result layout collapse reproduces on every match and every viewport.** Debut, Shane Danger singles and Gabe Ward tune-up all collapse after the pin. 1280x480: ring becomes a thin strip, finish text clipped mid-line, about half the screen empty. 1366x768 (singles): ring shows no wrestlers at all, "THREE" sticker cropped. 1920x1080: thumbnail ring at left, right two-thirds empty, phase bar drops to bottom right. Screens: story-finish-collapse-1280x480.png, story-finish-collapse-1920x1080.png, story-singles-finish-empty-ring-1366.png.
7. **Booker's call "Finish before curfew" fails with no warning.** Only the simple cover sets `b.delivered` for curfew sprint shows (bout.js ~2251/2261). The finish cards don't say so, and the "Work the agreed pin sequence" card shows the bigger Rep reward. The result says Missed and "The booker gets an earful", while the recap says "Job done · kept the plan · the promoter can count on you". Fix: tag the card that meets the booker's call, and make the recap match.
8. **Card labels that don't fit:** "Give the front row a moment" (CROWD) shows +1 Stamina −1 Trust and no Crowd gain. "Keep the cutoff short, like you agreed" is labelled PUSH and costs Trust.
9. **Birthday party is gated behind the Kestrel public tape** (index.html ~9085). Taking the extra shifts gives up the Kestrel trial, so the party never appeared on this route.
10. **Show-match art does change pose** (opponent turns to the crowd), unlike the single static practice frame.
11. **Holds up:** move-pick screen and recap fit at 1920x1080, 1366x768, 1024x576 and 1280x480, with no required button clipped and no scrolling.

Still to do: Kayfabe (Rocco's charge, replays), Story tag/hot tag/five-count, Circuit (named + custom), keyboard/controller.

## Update 3 (2026-12-17 ~13:10 UTC): Kayfabe, tag match, Circuit

12. **Kayfabe rival is passive.** Six Catch Your Breath in a row vs Rocco: no cover, only −3 Health. A loss only comes when your own picks take Health to 0 (index.html ~24364). Comebacks aren't earned.
13. **Kayfabe finish is fixed.** At rival Health ≤2 and Momentum ≥2: first pin is always a near-fall (sets rival to 1), second pin always wins (~24322). The second pin card shows no effects.
14. **Rocco's charge, four answers, one picture.** Catch the Charge, Hold, Stand and Trade, and Catch Your Breath all settle on two wrestlers standing face to face. Catch Your Breath (you get hit) is captioned "COUNTERED!". Screen: kayfabe-rocco-charge-four-answers-1366.png.
15. **Kayfabe costs not previewed.** Stand and Trade and Catch Your Breath (vs rush) add own Ribs damage; the preview doesn't list it. At low rival Health the damage shown is capped, so Stand and Trade does the same damage as Catch the Charge plus costs Health (dominated).
16. **Hot tag: going early has no cost.** Pressing before palm-up is ignored (aria-disabled, `until==null`), so mashing is safe. Payoff (+3 Crowd, −1 partner Stamina) and miss match the code, but the timed card never says a miss gets 0 Crowd and still costs Stamina (worse than the plain tag's +2).
17. **Hot tag read text** always says "time it for a bigger cheer", even when Timed tag is locked ("A straight tag gets the same Crowd") (~13430).
18. **Tag challenges shrink the ring to a strip.** Hot tag and five-count both squeeze the ring art to a thin band; the five-count panel shows only the ref, never the double-team. Screen: tag-five-count-ring-thumbnail-1366.png.
19. **Five-count costs match results** for early (2), payoff (4) and miss (5). Near-fall sequence ("TWO!" then "SAVE AT TWO") reads clearly.
20. **Circuit (Cal Mercer, Kestrel curfew show):** simple cover → "Delivered". Confirms 7. "Create your own" portrait uses Bushido's kit (code comment says so).
21. Supplement: tools/check-controller-pc.cjs and check-broadcast-layout.cjs pass at all their viewports.

Tag setup note: Story tag match reached with the same constructed state as tools/check-tag-five-count.cjs (Ternhaven, widebay), not by playing to Chapter 7.

## Update 4: new top defect, and the final top five

22. **Circuit save becomes unreadable after a match (data loss).** Circuit as Cal Mercer → book the Kestrel show → play to the finish → reload → Circuit says "The save couldn't be read" and offers no Continue. Cause: the bout's `comicPanels` stores `partner: coverPlayer(it)`, which is the Circuit wrestler's style ('cal'), but `validComicPanels` only accepts 'bushido','merc','robby' (index.html, validComicPanels), so `validState` rejects the save. By CIRCUIT_ROSTER, 13 of 16 named wrestlers have another style. Screen: circuit-save-unreadable-1366.png. Fix: accept every CIRCUIT_ROSTER style there (or drop bad panels instead of rejecting the save), and add a reload check to tools/check-circuit-characters.cjs.

### Final top five (most impact first)
1. Circuit save unreadable after a match (22). Defect.
2. Finish result layout collapses after every match, at every size (1, 6). Defect.
3. Previews that disagree with results: rushed debut +3 Rep gives 0; curfew request missed with no card label; timed hot tag miss not shown; Kayfabe own Ribs damage not shown (2, 7, 15, 16). Defect.
4. Kayfabe has no pressure: passive rival and a fixed pin, kick-out, pin finish (12, 13). Design.
5. Moves don't look like what happened: static practice frame, four Kayfabe answers with one picture, ring shrinks in tag challenges, empty ring at a finish (4, 14, 18, 6). Presentation defect.

Not tested: birthday party (gated behind Kestrel tape), a natural Story tag match (constructed state used), a full custom-wrestler match, a hands-on controller pass (repo check only), keyboard beyond name entry, audio.
