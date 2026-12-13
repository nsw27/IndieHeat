# Indie Heat Story Mode: presentation and choice audit
Review base: 9320a7db42b8aa79e0e6b686502d7fde7d01cec1. This is a source review, not a Windows package or a promotion.

## Findings addressed
- **Weekly choices:** the injured or broke player no longer pays for a visit with no net benefit. Free mobility maintains conditioning, free timing prevents ring rust, and rest restores more Body. Paid weights build Body when useful; full ring practice trades cash and wear for Rep and an escape to use in the next compatible match. Overtime can still create fatigue. Weekly loan repayments and favours now consume the week they use.
- **Planner composition:** moved the decision area up, removed the unused second portrait column, consolidated booking/prep information, and compacted the cards. Desktop-wide shows the whole set; narrower/shorter viewports split routine from requests and prep. Tiny viewports may still need an internal scroll area, not a page scroll.
- **Career continuity:** unaffordable required choices at Redgum and Ternhaven now have honest sit-outs. Free choices stay available. Own shows no longer claim to donate money when no charity card happened. Connor and mentee choices earn later callbacks.
- **Match and promoter decisions:** disclose real terms before the click (starting effects, booked draw, pay and reputation, crowd-facing promos). The player cannot accept a $20 payment option they cannot cover.

## Coverage and what remains
- Weekly planner: four fixtures (reported Body 20 week, overloaded planner, healthy week, and low cash), eight viewport sizes. Weekly outcomes verified through the browser on desktop and mobile layouts.
- Branch coverage: all active authored choices under seven cash states and five route fixtures, plus actual play-through of the repaired cash gates and finale callbacks. Expo attendance, overtime, decline, cash settlement, and selected match and promo routes tested.
- Still needed: native Windows fullscreen and save-folder validation, complete chapter-by-chapter playthroughs from both fresh and older saves, more checks of the busiest cards and side routes at small sizes, and the wider visual pass. A seeded branch sweep is not a full human playthrough.

### Layout regressions found in the wider sweep
- At 720×540 the paid promo-photo choice sat beneath the screen and could not be clicked, even after scrolling. Short-window story beats now use a bounded reading pane and keep the choice grid inside the play frame. Verified the pitch, both photo routes, save/resume, and the paced reply.
- At 360×640 the practice crowd strip could nearly eat the ring. A one-line training chant preserves ring space. The match-result prose also no longer collapses to zero height when a reaction card is present.
- The broad test sweep also surfaced old assertions for the newspaper headline and renamed comeback buttons. Tests now verify the current presentation and the same outcomes, including opening the right weekly-choice group when a screen uses tabs.
- Practice trainees and Robby now use the same active pose in the roster portrait and the ring. Reproduced the stale reaction on an unchanged baseline and verified the ready, live-hit and losing legal-tag poses against Chromium.

### 2 am Brisbane: save recovery
- A write failure used to leave Pause saying “Saved” and allow Main menu/Quit to discard the only current copy. The active game now warns immediately, explains the failure in Pause, and asks before leaving without saving. Download a copy from Pause exports the current session rather than rereading the older on-disk save.
- Verified in Chromium with failed writes injected after a real new Story career and a Circuit run: the old file stayed intact, the exported file had current stats, declining to leave kept the session, and a later successful write cleared the warning. Native Electron/Windows failure behaviour and the OS close button are not covered by this test.

### 4 am Brisbane: unreadable careers
- The web game used to delete an unreadable save as soon as it checked the menu. Circuit failed silently, and importing a file could silently replace another save. Both modes now retain the original, warn on the menu, and offer a byte-for-byte recovery download from Save files. Replacing existing progress requires confirmation. If the save folder itself can’t be read, replacement is blocked until the player can open it.
- Chromium regression: both browser storage and simulated Windows save files, both game modes, exact raw recovery downloads, cancelled replacements, explicit import after confirmation, and a temporary read failure. This is not physical Windows verification.
