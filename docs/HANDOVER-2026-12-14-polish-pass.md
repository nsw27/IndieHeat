# Handover: Indie Heat polish pass (14 Dec 2026)

Branch: `claude/indie-heat-polish-pass`, started from review commit 43474b6. Main (88d7963) and releases were not touched.

## Done
- Played the opening route with no guide to Your Own Show (stage 7), with no page errors.
- Choices: about 35 story, training and gear choices now show their upside and cost, and options with no real upside were rebalanced. Examples: training payment previews (on-time vs late Trust), ring crew, gear, promo approach, match plan, shed round, psychology, poster, livestream, petrol money, webseries and the Saturday long drive.
- Match cards now say what a missed lift, chain or clap costs.
- CSS: Continue is no longer clipped on picture scenes at 1366×768 and 1024×576.

## Minigames made harder (Andrew's steer: "more challenging and more fun")
The payouts are unchanged, and every skip button still works.
- **Rope break:** 8, 10 or 12 pulls (by Stamina) in 3.4 s. Halfway through, he grabs your boot: a press during the grab drags you back one, so wait for GO.
- **Lift:** assisted 8 taps, deadweight 12 (more when tired or sore). Pause for more than 0.36 s and he slips back one tap.
- **Chain:** he adds one random extra call, and the demo plays faster.
- **Comeback clap:** the claps speed up, with a small wobble. The timing windows are tighter.
- **Near fall:** the second slap comes at a random time. The window is narrower.
- **Five-count:** counts 1 to 3 drift in timing, and four is shorter.
- **Promo takes:** a pick clock runs for each line (5.2, 4.6 and 4.0 s). Freezing counts as 0 points. The gold zone narrows and the needle speeds up on each take.
- **Not changed yet:** hot tag (still a decision beat with no skill element), quote desk, road arcade, canteen, tape study, merch queue, match reel and pack-down.

## Tests
- Full suite run on the polish branch before the minigame changes. Every failure also fails at 43474b6, so none came from this pass. These fail at both commits:
  - check_match_aftermath, check_match_choice_intent, check_match_flow, check_match_resume (Playwright path), check_merc_poses
  - check_new_art, check_opponent_agenda, check_payday_and_media, check_pin_victory, check_readable_decisions
  - check_recovery_story, check_redgum_pressure, check_ring_framing, check_ring_skill, check_show_night_style
  - check_story_booking_pacing, check_story_from_start, check_story_moments, check_story_routine, check_story_ui
  - The last batch (tests 63 to 108) had not finished when work stopped.
- After the minigame changes, these pass: tag five-count, near-fall cam, optional timing, promo PC, promo reaction and minigame input.
- These tests need updating to the new difficulty:
  - **check-lift-chain:** expects 6 and 10 taps, and a fixed chain sequence. It should read the cued sequence from `pastSignals` instead.
  - **check-rope-pov:** clicks straight through, so it now hits the boot grab. It should wait for GO.
  - **check-minigame-comic:** timed out. Not yet investigated.

## Still to do
1. Update the three tests above, then run the whole suite again against 43474b6.
2. Make the remaining minigames harder and more fun, and check that each payout matches its receipt, by playing and by skipping.
3. Play the birthday show, a singles match and a tag match, both fresh and tired.
4. Crowded screens at 1024×576, 390×844 and 360×640. The audit flagged possible clipping on bout move cards (phases 1 and 3 to 6) and on booking offers (stages 6 and 7).
5. Andrew's calls, left as they are: moral choices that are worse by design ("Stay quiet", the host choices, "Do the show", Riley's dare, the kitchen poster question, "Let the booker handle his own champion", "Let Shane have that conversation", "Ask her what she wants"), whether Body can end near zero, stat labels on choices, and the goals board.
6. **For Andrew on real Windows hardware:** fullscreen, 100% and 125% scaling, and save then relaunch on a real build. No native Windows playtest has been done on this branch.
