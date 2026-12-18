# IndieHeat comic screen review, interim (stopped on request)

Reviewed: nsw27/IndieHeat `review/comic-match-page` at **3f0ebad2a095ff359cd1b37f01f8af24359d40bf** (v0.3.54), browser source in headless Chromium.
Fixes: branch `claude/comic-screen-fixes-3f0ebad` (2 commits on top of 3f0ebad). Main and review/comic-match-page untouched; no build or release.

## Coverage
- `tools/check-comic-screen-audit.cjs`: all 56 fixtures at 1366×768, 1280×720, 1024×576, 1280×480 (repo default skips 1280×720 and 1280×480).
  - 1366×768 56/56 · 1280×720 53/56 (career-meters-unlocked, story-choice, booking-board) · 1024×576 55/56 (pack-down) · 1280×480 56/56 but fit log flags exchange-receipt.
- Extra clipping/paper/ink measurement on every fixture at all four sizes.
- Played by hand: Title → Start Career (22-char name) → Ch1 flier → Ch2 seminar, coaching prices, practice match 1 (pick → result → finish → recap), training week, practice match 2 (rope challenge ready/active/miss, pin timing ready/active/early, recap), injury flare + Injury Map, missing-cash block, flier pitch.

## Five biggest fixes
1. **Short screens squeeze the words, not the art.** At 1024×576 and 1280×480 the story prose, price boards, pay envelope, month ledger, match quotes and "Your call" lines shrink to a blank strip or are cut mid-sentence while headers, portraits and empty curtain keep their space. Fix: give prose/receipts a protected minimum height; let location header, speaker plate and art yield; reflow choices into a row. *(Started: story screens fixed on the branch.)*
2. **Text on transparent or dark-tinted panels.** Overtime, return-date, back-pay phone, week planner, inbox, tag match and ring-training put light text straight on the art (`#dbox` transparent); story receipt chips were tinted glass; the WAL/Kestrel/Redgum promotion intro was dark ink on navy (invisible). Fix: one rule — every reading surface is opaque paper with dark ink. *(Promotion intro and story receipts fixed.)*
3. **Match layout changes family by size.** At 1366/1280×720 the ring is a proper comic panel; at 1024×576 and 1280×480 it becomes a letterboxed thumbnail with dark side bars (pick, result, pin, rope, lift, read-the-tell), and the move card shrinks to ~230px with effects cut. Fix: one match grid that scales the ring panel to fill its cell (cover-crop, not contain) and keeps the call card at a fixed minimum.
4. **Exchange result and finish still clip.** The crowd line hides behind CROWD/STAMINA chips (1280×720) and "It landed / The crowd" disappear at 1024×576 and 1280×480; the trainer's finish quote is cut at 1024×576 and missing at 1280×480. Fix: reserve the receipt row first, then let the prose column scroll only if genuinely long.
5. **Timing and choice states don't read on sight.** Comeback clap count-in 1/2/3/GO looks like four buttons and Ready isn't the strongest element; pin "early" press gives no visible early/late mark, just the result; Plain tag (cream) vs Timed tag (dark) reads as unavailable; title mode-card focus outline is 2px dark on a dark frame (invisible). Fix: shared timing component with distinct ready/active/hit/early/miss states, pips styled as non-buttons, and a light focus ring.

## Checklist (✔ pass · ✘ fail · – not reached)
| Screen | 1366×768 | 1280×720 | 1024×576 | 1280×480 | Screenshot / note |
|---|---|---|---|---|---|
| Title, mode cards | ✔ (focus ring ✘) | ✔ | ✔ | ✔ | focus outline invisible |
| Name entry (22 chars) | ✔ | ✔ | ✔ | ✔ | |
| Chapter card / first scene | ✘ | ✘ | ✘ | ✘ | moment art duplicated above/below frame |
| Promotion intro (WAL) | ✘→fixed | ✘→fixed | ✘→fixed | ✘→fixed | promotion-intro-invisible |
| Story dialogue / call | ✔ | ✔ | ✘→fixed | ✘→fixed | story-call-prose-clipped |
| Coaching prices | ✔ | ✔ | ✘→fixed | ✘→fixed | coaching-prices-real-route-* |
| Missing cash (block 2) | ✔ | ✔ | ✘→fixed | ✘→fixed | missing-cash-receipt-hidden-* |
| Story result receipt chips | ✘→fixed | ✘→fixed | ✘→fixed | ✘→fixed | story-result-receipt-chips-low-contrast |
| Career rail | ✔ | ✘ calendar row clipped | ✘ portrait hidden | ✘ portrait strip | fixture-1280x720-career-meters-unlocked |
| Week planner | ✘ transparent | ✘ | ✘ 3-card carousel + empty space | ✘ | fixture-1024x576-week-planner |
| Booking board | ✔ | ✘ offer cards clipped | ✘ | ✘ details dropped | fixture-1280x720-booking-board |
| Overtime / return date / back-pay phone | ✘ light text on art | ✘ | ✘ | ✘ | fixture-1366x768-overtime, -return-date |
| Running order / pay envelope | ✘ text cut | ✘ | ✘ blank paper | ✘ | fixture-1024x576-running-order |
| Pack-down | ✔ | ✔ | ✘ button clipped | ✘ narration hidden | fixture-1024x576-pack-down |
| Month ledger | ✔ | ✔ | ✘ receipt clipped | ✘ | fixture-1280x480-month-ledger |
| Practice match pick | ✔ | ✔ | ✘ letterboxed ring | ✘ | practice-match-pick-* |
| Exchange result | ✘ crowd line clipped | ✘ | ✘ | ✘ | fixture-*-exchange-receipt |
| Finish / recap | ✔ | ✔ | ✘ quote cut | ✘ quote hidden | practice-finish-quote-* |
| Practice recap receipt | ✘ small receipt, huge empty stage | ✘ | ✘ | ✘ | practice-recap-receipt |
| Rope challenge | ✘ ring strip; crowd is a theatre in a backyard | ✘ | ✘ | ✘ | rope-challenge-* |
| Pin timing ready/active | ✔ (crowd insert wrong venue) | ✔ | ✘ other layout | ✘ | pin-* |
| Pin early state | ✘ no early mark | – | – | – | pin-early-no-feedback |
| Comeback clap | ✘ pips look like buttons | ✘ | ✘ | ✘ | fixture-1366x768-comeback-clap |
| Tag match / hot tag | ✘ tiny card, effects cut | ✘ | ✘ | ✘ | fixture-1280x480-tag-match, -hot-tag |
| Kayfabe live | ✘ ghost commentary text | – | – | – | fixture-1366x768-kayfabe-live |
| Injury update (real flare) | ✔ | ✔ | ✔ | ✘ list cut | injury-update-cut-1280x480 |
| Pause notebooks | ✘ chrome takes ~half height | ✘ | ✘ | ✘ ~100px content | fixture-1280x480-pause-recap |
| Merch counter | ✘ empty half, label overlap | – | – | – | fixture-1366x768-merch-counter |
| Career ending | ✔ | ✔ | ✘ stat cards clipped | ✘ | fixture-1280x480-career-ending |
| Injury map, promo, match tape, inbox, day job, about, saves, circuit roster | ✔ | ✔ | ✔ | ✔ | |

## Not reached / not verified
- Story beyond Chapter 2 by hand (week planner, booking, travel, ring crew, pay, month end, season progression seen only as fixtures).
- Circuit and Kayfabe by real play; endings by real play; save reload.
- Timing hit states for pin/rope/clap; near falls and counted finishes beyond the practice pin; victory screen (only losses as booked).
- Multiple injuries on a real route (fixture had none).
- Controller navigation: no hardware. Mouse hover states only spot-checked.
- Fix regression: story fixtures re-measured at 1024×576 and 1280×480 after the fixes — 10 screens improved, none got worse; 1366×768 and 1280×720 not re-run.
