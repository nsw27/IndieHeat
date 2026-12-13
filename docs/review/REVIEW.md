# Match feel and visual pass: review notes

Branch: `claude/vigilant-bardeen-wm8da2`, built on `review/indie-heat-career-stats` (16a6561).
`main`, releases and builds are untouched.

## What was wrong when played

In the veteran singles match, every route hit Crowd 6/6 by the Heat beat and Trust 4/4
by the second beat. After that, the choices made no difference: they all scored the same.

## What changed in the match rules (`bout.js`)

| Change | What it asks the player |
| --- | --- |
| **Crowd drifts.** A hot crowd (4+) that gets nothing new loses 1 Crowd. | Do you keep feeding them, or rest and pay for it? |
| **Trust cap.** Routine moves stop at Trust 3/4; the 4th point has to be earned by giving something up. | What will you sacrifice for his full trust? |
| **Wrist check** (Hope beat, when you're hurt, tired or low on Body). One squeeze: keep the pace. Two squeezes: slow down. | Honest about your body (+Stamina, +Trust, −Crowd), or push on (risks Body if you're gassed)? |
| **Veteran's ask** (Cutoff). "Give me one more minute." Extra minute (+Crowd, +2 Trust, −Stamina, +Body cost), keep it short (−Trust), or stay down and breathe (+Stamina). | His highlight or your body? |
| **Trust pays off.** At Trust 3+ the slam costs no Body; at Trust 4 he feeds your comeback for extra Crowd. | Trust bought earlier now has a payoff. |
| **Birthday party** has its own moves: party hat, high-five, gentle spots, a big bump on a lawn, and the kid moment (works only once the kids are into it). | Play to a room of children, not a hall. |
| **Booked loss** shows the count, then a "Booked loss · job done" stamp. | A loss can be a good night. |

## Two playthroughs (same veteran match)

**Low prep** (Body 40, Skill 2, Trust 1)
- Careful route: walk, lock up, forearm, **squeeze twice**, reach, **give him the minute**, escape, agreed finish.
  Result: **4★**, Stamina 4, Trust 4, Body cost 2.
- Pushing route: aisle, dropkick, forearm, **squeeze once**, flurry, keep it short.
  Result: **2.5★**, Stamina 0, Trust 1, Body cost 5. Pushing hurt you is the wrong call when you're not ready.

**Good prep** (Body 82, Rep 30, Crowd Appeal 20, Skill 12)
- Give the minute, then slam: **5★**. Trust 4 means the slam costs no Body.
- Keep it short, then slam: **4★**, Body cost 3.
- Stay down and breathe: **4★** with Stamina to spare.

With good prep, the generous call pays off. With low prep, the careful call is right.

Tag (4 beats: legal wrestler, ref sightline, Teamwork, Robby's shortcut) and the party
both play differently from singles.

## Visuals

- Comic-style VS header: blue and red plates, yellow name plates, a VS burst, and a status line that changes with your choices (▲/▼ markers, so it doesn't rely on colour alone).
- Tag matches show both members of each team. The legal wrestler is the big face and the partner waits on the "Apron"; they swap on a tag. The visiting team tags in a fresh man for the cutoff.
- The party is on a front lawn (house, fence, bunting, balloons, party hats), not in a hall.
- Tall windows show extra crowd seats above the ring.
- Recap: a win shows the victory pose (Merc's taunt when masked); a rough loss shows the defeat art; the loser is greyed.
- Weekly planner: each card has a faint icon watermark, and hovered cards keep their text readable.

Screenshots are in this folder (`01`–`08`); the before shots are on the left of `01` and `02`.

## Testing

- Desktop 1366×768, 1920×1080 and 2048×1152, plus 1024×576, 390×844 and 360×640: checked by the repo's Playwright checks and screenshots.
- Save/resume: the save, migration, recovery and unreadable-save checks pass. The new `tools/check_match_resume.cjs` reloads mid-wrist-check and gets the same choices back.
- Full suite: every failure left also failed at 16a6561 before these changes, or needs the Windows app or packaged EXE. `check_cast_art` fails only when checks run in parallel.

## Still needs real Windows testing

- True fullscreen on the EXE and no whole-screen scrolling at Windows display scaling of 125% and 150%.
- `check_desktop_window` and `check_offline_candidate` need Electron and the packaged build.

## Open questions

- **Weekly options** are automatic: you get exactly the listed stats. Should a few, such as promotion training or filming a promo, sometimes become a short story choice with better or worse results?
- **Weekly planner** still has empty space below the cards. Making the cards fill it broke the "Requests & prep" tab on some screen sizes, so a different fix is needed.
