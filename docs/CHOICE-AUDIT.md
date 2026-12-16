# Choice audit: costs, outcomes and future opportunities

Baseline: `503d306`. This is a source and targeted playtest pass, not a full campaign playthrough or a Windows build.

## What a good choice should tell the player

- **Now:** show the actual cash, Body, ring Stamina, Crowd, Trust or Teamwork change. Use one formula for a quote and the action wherever possible. Don't hide an existing wear or injury cost in the result text.
- **Later:** show regional strain, booker goodwill, or a change in preparation. Say “if you face him again,” not that a future match will happen.
- **Something to give up:** distinguish resource-saving, visibility, relationship and skill choices. When one option does the same thing strictly worse, remove it or make it useful in another state. Don't tack random penalties onto a role-playing choice.
- **Exceptions:** timing failures, blowing off a health warning, deliberate promoter exploitation and tutorial mistakes need not be equally rewarding. The player should understand what they are risking. Keep booked outcomes and injury stoppages intact.

## Pass by area

| Area | Finding and change |
| --- | --- |
| Authored Story choices | Inventoried 56 choice menus across all eight chapters. Every authored option has a preview or shared stakes text. Added regional strain to the existing consequence chips and made the click check the same affordability rule as the card. |
| Early career and Redgum | Quick photo, presentation gear and a paid makeover pay off differently. The canteen choices trade physical wear and standing with the locker room against quiet cover or playing the shift. The injured-partner dispute distinguishes protecting the relationship, getting a short public account, and paying for evidence. |
| Ternhaven and the late story | Separate paying up front, fronting the tank, driving alone and sitting out. Cash collection costs goodwill in the locker room. Backing Shane also affects standing with the booker. Taking responsibility for the title finish means also helping with load-out. Favour and recovery cards show the stakes before the player picks. |
| Weekly planner, Story and Circuit | Show actual work, gym, recovery and promo returns, using cap-aware quotes where appropriate. Ring training now compares wear and conditioning as well as Skill, including the different use of a paid night watching from the apron. Comeback drills offer a specialised cue, broader practice at a Body cost, or recovery. At Nate's corner the three routes now build Rep, Crowd Appeal or Skill. |
| Bookings and envelopes | Show the guaranteed net of the party trip separately from what it costs up front. Show actual booker goodwill for asking at the venue or chasing an unpaid envelope, and indicate when pay is still outstanding. The public option is not offered on nights where it can neither improve the envelope nor recover back pay. |
| Match calls | Match preparation now compares rehearsal, free breath from warming up, and opening Crowd at a Stamina cost. In tag, keeping the ref on the corner is a genuine alternative to tagging immediately: establish visibility when the ref is looking away, or recover a breath at a Crowd cost when the corner is already visible. Retain the existing rules for finishes, contact wear and conditional future Trust. |
| Promos and footage | The paid clip, podcast, both and taking the night off trade cash, exposure, Rep and Body. The original reel clip shows the same Crowd Appeal, followers and views as the actual export before committing; the edited reel keeps its separate goals and private option. |

`tools/check-choice-audit.cjs` checks the authored menu inventory and plays representative choices through the real browser entry points at 1366×768, 1024×576 and 390×844. It verifies costs and transitions rather than just looking for card labels. `tools/check-reel-cut.cjs` additionally checks 360×640. Existing targeted checks cover recovery, match events, payday, the birthday show and the player’s first tag. Changes to cash figures apply going forward; no save format change.

On short desktop windows, dense match cards now span the full bottom strip. Eight legal calls fit at 1024×576 without shrinking the type or opening a second page; locked calls still open on demand.
