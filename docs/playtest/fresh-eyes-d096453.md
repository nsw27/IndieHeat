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
