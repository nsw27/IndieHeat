# First-play review (fresh save)

Branch `review/indie-heat-first-play`, from `review/indie-heat-match-clarity` at `5f73228`.
`main`, releases and builds are untouched.

## How it was played

A Playwright bot played from the title screen on a fresh save, with no seeded state: name, intro, flier, first seminar, coaching prices, first practice matches, crew duty and the first booking month. It took one screenshot per screen, and a hesitation was logged wherever it stalled or a choice was unclear. The veteran singles match was then replayed at real speed and recorded.

Everything below is **Chromium on Linux** at 1366×768 and 1024×576. **Nothing was run on Windows.** This environment has no Windows machine, so the EXE, fullscreen exit/relaunch and 125% scaling are still untested.

## What changed, in the order a new player hits it

| # | Screen | Problem found | Change | Capture |
|---|---|---|---|---|
| 1 | Coaching prices (chapter 2) | Four prices were buried in a six-line paragraph, with no sense of how far $170 is from a $400 block. "Don't pay" was below the fold at 1366×768. | Crimson Star's price board shows full course (saves $100), one block, the trial, and *You have $170* with a bar and "$230 short of a block". The prompt is shorter, and all five options are in view at 1366×768. At 1024×576 the board sits compact above the options. | `01-…` |
| 2 | Flier hand-out (chapter 2) | **Softlock.** Picking a person threw `s.q is null` and left `busy` stuck, so no button worked again. The ring-crew lift has the same code path. **The current EXE (fe31a4a) has this bug.** | Both mini-beats start their own result queue and move the story on. New check: `tools/check-story-minibeats.cjs` (fails on the old code, passes now). | `02-…` |
| 3 | First booking month | The only show was a big card with no call to action; the loudest control was an orange "Take no bookings". | Each offer carries "Book this date" (then "✓ Booked · click to drop" / "Swap to this date" / "See options"). "Take no bookings" stays a quiet secondary button until a date is picked. | `03-…` |
| 4 | Ring: taking a bump | The caption said "You hit the mat", but Bushido stayed upright for the whole 3 s; only a CRASH burst showed it. | After contact he drops to the approved flat pose (`result-loss`, or Merc's `merc-loss`) from about 0.3 s to 1.5 s, then stands. Skipped under reduced motion. | `04-…` (top before, bottom after) |
| 5 | Ring: HOT STREAK | The banner landed on the strike and hid the contact. | It waits until contact + 0.55 s and sits above the wrestlers, smaller. | `05-…` |
| 6 | Ring: close camera ropes | The front ropes crossed the chest, waist and thigh. | Top rope just below the shoulders, middle at the waist, bottom at the knees (Andrew's call). | `06-…` |

`07-veteran-match-replay-1366.mp4`: a 63 s real-speed veteran match ending in the booked pinfall loss (good prep: lock-up, forearm bump, flurry, extra minute, quick escape, agreed finish).

## Checks run (Chromium)

Passing: `check-match-readability`, `check-pin-timing`, `check-week-action-layout`, `check-injury-map`, `check-grounded-venues`, `check-grounded-kids`, `check-finish-tradeoffs`, `check-regional-injuries`, `check-booking-board-guidance`, `check-week-booking-guidance`, `check-rope-pov`, `check_ring_framing`, and the new `check-story-minibeats`.

These fail identically at the base `5f73228`, so they're not caused by this branch:
- `check-first-player`: impact chip colour on hover.
- `check-booking-trip-pc`, `check_booking_board`, `check_board_transition`, `check_story_booking_pacing`, `check-ring-reads`.

## Still open

- Some beats page their calls ("Calls 1–4 of 6 · More calls"), so two viable moves are off the first page. The cards are dense at 1366×768. I didn't change this; it needs a layout decision.
- The selected booking card turns cream and loses its venue art. That's existing behaviour, not changed here.
- Needs a real Windows playtest: fullscreen exit/relaunch, 125% scaling, the save folder, keyboard and mouse.
