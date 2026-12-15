# Indie Heat: whole-game comic presentation

The approved Your Week spread is the visual reference. The rest of the game now
uses the same printed navy and gold framing, warm caption paper, square inked
controls and segmented feedback. Context has its own colour: cool blue for the
ring and training, purple for filming, green for counters, coral for injury,
and gold for bookings and results. Existing venue and character artwork stays
in place; this is not a blanket filter over the illustrations.

| Screen group | What was reviewed / changed |
| --- | --- |
| Start, Circuit, name, chapter, ending | Cover hierarchy, larger unlocked roster portraits on PC, paper chapter and ending stamps, readable naming controls and existing credits. |
| Story scenes, dialogue, choices | One chapter and location frame. Paper speech bubbles retain dark lettering and the tail on the speaking side. Purpose-built illustrated story moments keep their own layouts. |
| Pay for training, drills, return and recovery | Distinct location, speaker and price/choice hierarchy; live buy-in costs and injury restrictions remain where players need them. |
| Bookings, week planner, inbox, pre-bell and tag plans | The approved planner is the baseline. Carry the same visual language to the booking wallet, travel and reserve amounts, selection frame, mail, running order and booking decisions. |
| Singles, tag, match payoff, ring challenges | HUD and ready states use the common structure without recolouring ring and wrestler art, challenge feedback, tells, counts or booked results. |
| Work, receipts, back pay, month end | Visually separate the action from the actual cash receipt. The month ledger gets stage-style labels, a strong net line, and thicker in/out bars. |
| Promo, tape, reel, driving, canteen, merchandise | Matching panel borders with the existing media or task accent. PC counter intros show more art; compact and active counter states keep their usable controls. |
| Pause, career recap, injuries, goals, people, promotions, save and about | Shared notebook header and focus styles. Paper message reader stays distinct; injury severity colours, diagrams and exact values still hold their meaning. |

## Reproduce the review

`CHROMIUM=/path/to/chromium node tools/check-comic-screen-audit.cjs` renders
representative real screen states with the game code in Chromium. It covers the
top-level menus, modal pages, career screens, match types, and minigame panels.
Set `ISSUE_SIZE=1366x768` for one viewport, `ISSUE_ONLY=...` to select named
fixtures, `ISSUE_SHOTS=/path` to capture desktop images, or `ISSUE_REPORT=/path.json`
to write the detailed pass/fail results. Some challenges are seeded directly in
their ready state; their separate functional tests cover the timing and payouts.

This audit is template coverage, not a full branch-by-branch run through every
story choice or a native Windows verification. No packaging or release is part
of the pass. Match rules, save format, fees, rewards and story branching are unchanged.

Baseline exceptions reproduced unchanged: the older trip test still expects the
retired “Earn the shortfall” wording, and the older injury-map test expects nine
buttons after the Nose region was added. The updated screen audit opens both
screens; independent tests exercised the inbox, live match calls, canteen,
promo and month ledger.
