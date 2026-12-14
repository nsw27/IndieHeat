# Indie Heat — Visual Design Rules

Read this before changing anything that is drawn on screen. These rules exist because past layout passes kept stacking one-off fixes on top of each other (the inline `<style>` in `index.html` has the same selectors overridden three or four times). Follow the rules, use the tokens, and put new visual rules in `ui.css`.

## 1. Where styles go

- **`ui.css` is the design layer.** It loads after the inline `<style>` in `index.html` and holds the tokens (spacing, type, colour, shape) and the composition rules for each screen. The HTML build inlines it.
- **Do not add another block of overrides to the bottom of the inline `<style>`.** If a rule there is wrong, fix or delete that rule, or override it once in `ui.css` with a comment that says why.
- Use the tokens. No new raw hex colours, pixel gaps, radii or shadows unless you add them as a token first.
  - Spacing: `--sp-1` 4px … `--sp-7` 48px.
  - Type: `--fs-xs` 12 · `--fs-sm` 14 · `--fs-md` 16 · `--fs-lg` 19 · `--fs-xl` 24 · `--fs-2xl` 32 · `--fs-display`.
  - Colour: `--c-ground`, `--c-scrim`, `--c-edge` (the poster frame colour), `--c-accent` (logo orange), `--c-hot` (damage, danger), `--c-ink`, `--c-ink-2`, `--c-ink-3`.
  - Shape: `--r-sm` 3px for frames and buttons, `--r-md` 6px only for small chips. `--shadow-hard` (comic offset) for anything you click or read; `--shadow-soft` only to lift a panel off a painting.
  - Comic print: `--c-line` (ink), `--c-paper`, `--c-paper-ink`, `--c-caption` (caption yellow), `--c-caption-ink`, `--panel-line`, `--panel-shadow`, `--panel-shadow-sm`, `--halftone`, `--halftone-light`, `--dot`.

## 1a. The look: a printed comic

The game is a comic book about a wrestler. Every screen should read like a page of one. That identity comes from a few rules used everywhere, not from extra effects.

- **Everything you read is a panel.** Square corners, a 3px ink line (`--panel-line`) and a hard ink drop shadow. Art panels (portraits, moment panels, the chapter cover, the title poster) also get a paper gutter ring: `--panel-shadow`.
- **The dialogue box has three looks, set by `data-side` on `#dbox`** (`renderLine` sets it; `setAccent` clears it):
  - `you` / `them`: a **paper speech bubble** with a tail toward the speaker (player left, them right).
  - `narr`: a **yellow caption box**.
  - none (results, Your Call, weeknights, phone): a **dark ink panel** with a light halftone.
- **Names and places are caption tags.** Speaker names are an ink tab on the box's top edge. The location is a yellow tag, tilted a degree. Portrait names are yellow, skewed plates.
- **Halftone is the texture.** Dark panels carry `--halftone-light`; the painting behind gets a faint `--halftone` screen. Do not add grain, blur or glow to make something "comic"; use line, flat colour and dots.
- **Yellow means read me, orange means press me.** Caption yellow is for captions, tags and impact bursts. The house orange (`--c-accent`) is the one primary action (Continue). Choices are equal paper cards that fill yellow on hover.
- **Tilt sparingly.** Only small tags and moment panels tilt, and never more than 2 degrees.

## 2. Composition: the painting is the stage

Every story screen has three layers. Keep them in this order of importance.

1. **The scene painting** (full screen background). It carries the place, the time and the mood.
2. **The people**: the player portrait on the left, the person they talk to on the right.
3. **The words**: the dialogue box at the bottom, with the location caption riding on top of it.

**Key moments are not backgrounds.** Art in `assets/moments/` shows a story beat (the flier on the pole, the mall, the bills), so the player has to see all of it. When a scene's background is a moment, the game shows it as its own framed **moment panel** above the dialogue (`#momentPanel`, `syncMoment` in `index.html`, ui.css section 5), whole and uncropped, and blurs the backdrop behind it. If a chapter opens on a moment, the chapter card shows it as the cover art beside the title. Never set a moment as a full-screen background with UI over it.

Rules that follow from that:

- **The dialogue box is as tall as its text.** It sits at the bottom of the middle column. It must never stretch to fill the screen: an empty dark slab over the painting is the most common failure. Text gets about four lines of reserved room so the box does not jump as it types.
- **Never put a panel over the middle of a painting.** Painted moments put their subject in the centre. Titles and cards go in the lower third, aligned left (see the chapter card).
- **Text on a painting needs a scrim.** Put location names, captions and labels on a dark gradient (`--c-scrim` fading to transparent), never straight onto the art. Small coloured text on a busy painting is unreadable.
- **One focal point per screen.** If a new element competes with the portrait or the dialogue, make it smaller or quieter, not brighter.
- **Generic scenes use painted rooms.** A flat vector backdrop reads as an empty void behind the story. The scenes `show`, `shed`, `hall`, `venue` and `bay` draw a painted room from `SCENE_PAINTINGS` in `index.html` instead; the scene key (and so the outfit, palette and sounds) stays the same. Scenes still drawn as vectors (`home`, `backstage`, `street`, `road`, `kitchen`, `switchyard`, `lunchStreet`, `yard`) need painted art next: add it to `SCENE_PAINTINGS` when it exists.
- **A booking offer shows the room you'd work in.** When the promotion has venue art, the offer card carries it (`.offer.has-art`, ui.css "Booking posters"). One or two offers grow into tall posters so the board never shows one small card over an empty desk.
- **Gains land as stickers.** After a match exchange the stat changes are tilted caption stickers that pop in, and Next Exchange sits at the bottom of the column, level with the ring meters (ui.css "Match exchange payoff").
- **The end screen is the comic's last page**: ink-framed panel, yellow ending tag, chapter-cover title lettering, and stat tiles that fill every row (ui.css "End page").
- **Effects are seasoning.** Grain, haze, light beams, shakes and glows are already in place. Do not add new ones to fix a layout that looks flat; fix the spacing and hierarchy instead.

## 3. Portraits and art framing

- Portrait art is a cut-out PNG with transparency. **Run `python3 tools/frame_portraits.py` after adding or changing portrait art.** It measures the figure in each image and writes `portrait-frames.js`.
- The game frames each portrait from that measurement (`frameArt` in `index.html`, section 1 of `ui.css`): the figure is scaled by its own height and pinned by the top of the head, so every character's face is the same size at the same eye line. `--frame-zoom` controls the shot: 1.65 is a waist-up medium shot for dialogue cards, 1.25 shows more body for the short desk cards.
- **Do not set `object-position` or `transform: scale()` on a portrait to fix one image.** If one image frames badly, the art needs trimming, or the measured box is wrong. Re-run the tool.
- Moments (`assets/moments/`) are shown whole in a moment panel (`object-fit: contain`), so nothing is cropped. Venue paintings (`assets/venues/`) are the full-bleed backgrounds; keep UI out of their subject.
- Match portraits (the fighter strips, the call face) use the same measured framing, closer in (`--frame-zoom` about 2.1 to 2.3), so heads are never cut off.
- Player always on the left, facing right. Anyone they talk to on the right (cards flip with `.flip`).

## 4. Buttons and choices

- **All story choices look the same.** Colour must not hint that one option is better (the game never reveals what a choice does). Do not colour choices by position.
- Colour carries meaning only where the meaning is real: weeknight activity cards are coloured by kind (gym, rest, work, promo), stat bars by stat.
- One primary action per screen: the orange `Continue`. Everything else is secondary.
- Minimum height 44px, visible focus ring, ink line, hard ink shadow, square corners. Buttons lift on hover and press in when clicked.

## 5. Type

- Display and labels: Barlow Condensed, uppercase, tracked. Body and dialogue: Atkinson Hyperlegible Next, sentence case.
- Dialogue 20px at desktop, line length capped at about 68 characters.
- Nothing below 12px. Hints and labels use `--c-ink-3`, not a dimmer red or grey of their own.

## 6. Checking your work

- Look at the screen at 1366×768, 1920×1080 and a phone (390×844) before you call it done.
- Check a narration line, a two-person conversation, a choice screen, the booking board, a weeknight, a match and the chapter card.
- Ask: can I see the painting? Are both faces clear and the same size? Is any box bigger than what's in it? Does anything overlap the art's subject? Is every moment shown whole in its own panel? Does every box look like part of the same comic?
- On a phone (620px and under) the face sits beside the stats and the story column scrolls inside itself if it has to. Nothing may draw over the stats.

### Story continuity checks

- A practice match uses its training site, not the public-show crowd: Crimson Star and the trainees at the backyard apron, or Redgum's trainees and shed-specific interruptions. The ring setup, announcer copy, reactions and payoff should agree.
- Follow the player's actual route, not a default playthrough. Check whether they paid for coaching, wrestled a show, went to the expo, worked with Robby in singles, helped Connor take the title, or already ran the charity card. Press photos and kitchen duty do not mean the player wrestled that night.
- Use explicit scene context when a beat moves from the ring or venue to a car park, garage or day job. On resume, the result should render at the same location.
- Keep authored scene and step order stable for old saves. When you change a callback, check both the route that earned it and the routes that skipped it. `tools/check_story_continuity.cjs` exercises these cases through the game screens.

### Calling the match and getting back on the card

- A full heel character calls all six beats from their first booking. Booing the heel is not the same as backing the babyface. One optional listen at the comeback can build or lose the crowd; it never advances that beat without the heel calling the actual comeback. The booked pin still belongs to the babyface. A quick under-the-hood fill-in is a separate booking.
- The more experienced babyface leads a rookie through the same match beats. Planning before doors and giving one clear call in the ring are different from doing the entire match for them. A rookie losing their place holds the current beat until the player resets or works around it.
- A missed required booking should leave a real mark without deleting a career milestone. At Kestrel, the advertised trial is gone. A paid tune-up and recommendation, or a no-cash afternoon on standby crew, can get the player to a later trial and the full match tape.
- Body condition measures readiness; it does not measure attractiveness or worth. A trainer can sell a useful session with a clear goal. A veteran can also sell reassurance or hint at bookings he cannot actually give. The player should be able to ask for specific feedback without buying the pitch.

### Story Mode decision readability

The week screen names the next accepted booking, shows cash due before travel
(and any shortfall), and recalls prep already banked. Standby is not a match
promise. Separate the immediate effect from the possible match-day payoff:
preview actual costs and capped stat gains, distinguish the weights room from
ring rehearsal, and warn when overtime uses next week's activity rather than
the booked weekend. Preview and resolution should share their inputs. Keep big
story choices' notes factual and spoiler-free: show what the player gives up,
not the surprise in the resulting scene. Use Pause / Save as a reference for
career stats, temporary match stats and the wrestling beats; Body measures
physical condition, never attractiveness or the wrestler's perceived worth.

Story practice teaches at the point of play: highlight the current planned beat,
put the practical hint alongside the coach, and show actual changes before
letting the player move to the next exchange. The numbered strip follows the
bout's authored phase order, including a featured near fall only when present.
Keep the heel's general crowd heat separate from support for the babyface.
A held exchange is not a new beat; preserve that distinction through a reload.

The Story booking board separates cash on hand, planned spending and quoted
pay. Quotes never count as cash. Include known show-day incidentals in the
estimate, but keep them separate from the fares that gate a booking. For a
same-weekend swap, subtract the other retained fares only. Don't remove the
old booking or cancel its advance until the replacement has been accepted.

Career setbacks are not random game overs. One deliberate attempt to steal an
agreed finish at a monthly booking earns a warning from that booker. Repeating
it at the same promotion puts its dates on hold through the following month;
other bookers remain available. Don't count a medical withdrawal, an agreed
angle, a fumbled finish or ordinary losses as misconduct. Severe persistent
injuries prevent the next optional match before travel. Sitting out two
weekends is a recovery route, not a forced ending. Choosing to retire from
that screen requires a second explicit confirmation. Keep these Story-only.

Story's weekly shift leaves $32–$48 after immediate costs, and overtime adds
$16–$24 while committing the following weeknights. Month-end bills are still
charged separately; don't describe them as already deducted from these wages.

Ternhaven's road break is an authored Story sequence before the next long
drive, not a random illness roll or a Body check that can avoid the news.
Give the home scene time before the player decides how publicly to stay
involved. Remote promos and a seated angle have distinct benefits. Trying to
do the full standing take leaves the talking slot available but delays the
in-ring return. The short heel return must not offer risky finish overrides
or a match pay envelope; it gets heat from the crowd work and ends with the
agreed small cover. Existing scene and step indices are unchanged.

Redgum's pre-bell scene separates appearance pressure from actual conditioning
and separates ring craft from who controls the card. The player can earn an
opponent's trust without displacing a booker's regulars. The scene portrays
meal restriction as a source of distress and a cancelled match, not an
appearance system: no size targets, instructions or competitive rewards.
Merch and fan recognition already earned remain after the match comes off.

### Story Mode: Redgum local press

At the poster choice, the player can pitch a human-interest story to the local paper (+3 Crowd Appeal). It earns a front page and brings readers through the door, not a match booking. The kitchen assignment, merch and conditional short-slot paths remain intact. The branch pays off at the counter and later on the road: Redgum’s attempt to repeat it goes nowhere, while another booker asks the player for tape. Existing scene indices are unchanged; the two conditional queues are saved and play once.

### Story Mode: getting yourself over after Redgum

Later, after the interstate run and the first Ternhaven card, buy a $120 fictional veteran video, take a free podcast, do both, or save the travel money. The veteran stumbles through the saved billed name. The video travels farther (+2 Crowd Appeal); the podcast earns smaller recognition (+1 Crowd Appeal and +1 Rep) and links match footage. Neither buys a booking. Chosen publicity comes back at the Ternhaven merch table. Saves preserve the choice, receipt, and follow-up without changing authored scene indices.

After the press-route kitchen night, the player can post a chef-hat edit of the original poster with a sincere apology, or apologise without the edit. The fan replies to both; the comic edit earns +1 Crowd Appeal and recirculates under the club’s recap. No extra match or charge. Final poster artwork is deliberately deferred.

### Story Mode: career callbacks

The interstate entrance debacle pays off with the coast hall’s soundcheck. A player who runs their own show uses a corrected running order at the door; the press family, chef-poster gag, and headband fans can return without claiming the promoter is booked to wrestle. Players who do not promote can get a smaller callback outside the chemist. A cancelled card skips the doors scene entirely. These are save-safe one-shot queues on existing story steps; booking outcomes, costs and chapter coordinates are unchanged.

### Story Mode: wrong entrance music

Before the Ternhaven match against the visiting team, someone intentionally plays a pop cue to rib the pair. Dance with Robby for +1 Crowd Appeal and +2 opening Heat in that same tag match, or restart the entrance without a penalty. The dance changes the first exchange’s crowd cue but not the agreed finish. Audio is a short original synth motif with text description, and follows the existing mute setting.

Story tag matches show a four-beat guide, legal wrestler, Robby’s stamina, Teamwork, and the referee’s sightline. Action previews reflect the current sightline and Teamwork; actual Robby stamina/Teamwork changes appear after each exchange. The entrance dance unlocks one opening only: send Robby in on the beat for +1 Heat, +1 Teamwork and a visible corner, without changing the finish.

An unsafe Story tag finish now has visible recovery paths: reset the call from a familiar hold when only Teamwork is missing, or make a legal tag to the fresh partner if the ref can see it. Reset costs one exchange and one Heat; a team still in sync can also call a simple cover to keep the booked result for less Rep. Circuit rules are unchanged.

Story Mode weeknights offer free tape study before an eligible booking. It is not training and does not repair a conditioning slump. The equipped read changes the first regular singles cutoff by opponent type, does not pre-empt a liberty or other authored incident, and closes with the worked booking. An exhausted singles wrestler can call a simpler cover at centre when their opponent still trusts the call. The booked result stays intact for less Rep/Heat; this does not override named story finishes, politics or time limits.

Story Mode’s first open late-month week after the early chapters can offer a no-travel rookie corner scene. Keep to Nate’s requested one cue (+2 Rep and a trainer recommendation on your next eligible singles date), rally the front row (+2 Crowd Appeal), or give the wrestlers time to find the hold (+1 Rep). You do not wrestle or earn a purse; the opportunity does not repeat or appear when bills force a work shift.

Story dialogue is player-paced: tapping text reveals it; Continue (or the advance key after reveal) moves one beat. Chapter cards are saved before the player enters them. Important lines use distinct beats instead of putting the setup, decision and consequence into one panel. Reduced-motion mode reveals full text immediately; no timers progress the story.

Career recap is available in Story Mode’s pause menu and from the title on an existing save. It derives a current goal, reached milestones and the five latest logged actions from the same save; it adds no save fields, does not advance a chapter, and can be opened from the title without loading the career into play. Stats and the full notebook remain in their own view.

The People page in the career recap identifies Story Mode characters as spoken introductions or named matches are shown. Known older saves backfill confirmed introductions and route evidence; the roster and relationship notes do not reveal unplayed scenes. Portraits use the same character mapping as dialogue and matches; people without artwork use initials. The title-screen recap can show People without starting the career.

Story Mode’s Promotions guide is in the title/pause recap and linked on the booking board. It reads live offer cost, extras, quotes, calendar status and outstanding pay from the booking data. Named bookers and crowd advice only appear for introduced rooms; anonymous offers retain their mystery. New completed bouts record the latest outcome and count per promotion without inventing totals for older saves.

The active promotion logo opens the matching guide entry, and booking tile logos open their own offer without toggling the reservation. Named speaking portraits open the People card directly; opening and dismissing either overlay leaves the story and calendar where they were.

Rushing an otherwise clean singles comeback into a quiet room can generate one actionable backstage note. The paid training follow-up distinguishes chaotic volume from a focused no-fall rehearsal: only the latter banks a one-time cue for an eligible comeback when the crowd is building. Extra drilling costs Body and does not count as match preparation or reward pushing through dizziness.

Some Story Mode showboats bring a selfish agenda to a normal singles booking instead of a special incident. Agree to his full reel (extra wear, heat that does not all become your following), bargain for a comeback, or preserve the match and lose some Trust. Each promotion can serve this beat once. The agenda never changes the booked result on its own, and it does not override authored or Circuit matches.

Backstage favours now return in other chapters. Taking Rocco’s spare tape is optional; at Ternhaven he can try to trade it for a recommendation above local trainees. Shane’s offer to promote your card, if you backed him on his purse and later covered his petrol, comes with a demand for a guaranteed slot and extra pay. Taking it changes the real confirmed roster and adds $20 to both show budgets, not an immediate charge on an unrun card.

## Viewport and continuity regression checks

- Treat fullscreen as a native window mode, not maximized. Remember an explicit opt-out; never persist a failed OS transition as the player's preference.
- The title, chapter and career shells must not scroll. Keep Continue and monthly booking confirmation in their own action areas. Scroll long dialogue/receipts inside the reading panel, and scroll a long list of offers or moves inside that list only. Recheck at minimum desktop dimensions, 125% DPI-equivalent viewports and portrait/landscape phones.
- Location, lighting and art come from the scene or an explicit moment plate, not from a stat. Route after-bell recap/pay backstage, any remaining ring action to ringside, and keep gym mirror art in the gym. Check save/resume on transitional screens.
- For match choices, preview a known cost, requirement or trade-off on the card. Keep uncertain outcomes and career consequences for the result. Hover/focus must change both ink and fill, with a steady high-contrast state for reduced motion.
- Run `tools/check_viewport.cjs`, `tools/check_scene_continuity.cjs`, `tools/check_match_choice_intent.cjs`, `tools/check_ring_framing.cjs` and `tools/check_desktop_window.cjs` before packaging. Browser entry checks do not replace a fullscreen smoke test on real Windows.

### Match and Redgum artwork

Use the grounded loss pose during a pin or kickout, and reserve the raised-arms victory pose for the completed count: use practice clothes for a drill, normal ring gear for a routine win or loss, and the hurt loss only when the bout records a specific impact and high wear. Merc has separate camo victory and defeat cut-outs for the hooded bouts. Never use Bushido art under the hood, or show a pin result for a draw, walk-out or rumble. Referee illustrations stay behind the fighters and use separate practice, hall and club art. Their use is visual only; the match caller and counting rules have not changed.

Keep the front-page art on the chosen press branch, the canteen art at the counter, the pre-debut nerves before the entrance, and the blue-headband high-fives at the guardrail after the Redgum match. Reuse the contained scene panel instead of forcing an image into an adjacent moment. Run `node tools/check_new_art.cjs` against source and standalone HTML to cover these selections.

### Own show: short on money means postpone, not a locked door
- The "Put your own card together" choice after Robby needs people behind you (Rep 35 and either Locker-room Pull 16 or two confirmed wrestlers). It no longer needs $80 on hand; the prompt says you'd be saving as you go.
- On show night, if you can't cover even the smaller card, "Postpone it" costs 4 Rep and 3 Pull, then you work shifts ("Saving for the hall") and come back to the show-night choice. Working until the smaller card is covered costs 3 Body; saving for the full card costs 6. The money earned always covers the card you chose, with room for the extra crew cost if your Body drops below 30, so the loop can't repeat forever. At most two postponements are offered, and "Cancel before doors" is still there for the dark ending.
- "Take fewer dates" works the same way. It no longer needs $30 on hand. At "What you can still give", the $12 short match shows as unaffordable when you're short, and "Postpone the date" (needs Body 24, at most two) costs 3 Rep, then "Saving for the date" earns at least enough for the trip (2 Body) and returns you to that choice.
- Steps use `rewind:'<label>'` with the `rebookPending` flag; `after()` sends you back to that step in the same scene.

### Match rating
- Every worked match (not drills, not the last local show) ends with a 0.5 to 5 star rating on the recap card, under the result. It changes no stats; it is a score to chase.
- Rating: 0.5 base, +0.5 per crowd heat, +0.25/+0.5 for trust 3/4, +0.5 standout comeback, +0.25 extra spot landed (−0.5 missed), +0.25 near fall given, −1 fumbled finish, −1 count-out or DQ, −0.5 changed finish. Rounded down to the half star, so five stars needs everything to go right (`matchStars` in index.html).
- The career best is saved as `s.bestMatch` and shown in the notebook's stats and on the end page. The "Career best" tag only appears when a later match beats an earlier one.

### Match motion
- Every hit puts a comic sound word over the fighter who takes it (`RING_SFX` and `ringSfx` in index.html, `.ring-sfx` in ui.css). The player is on the left, so a word over the left fighter means you got hit.
- When the crowd is loud or roaring, camera flashes pop in the stands (`.ring-flashes`).
- Choice buttons deal in one after another, and result chips land with a small bounce.
- All of this is off under reduced motion and in `?fast` test runs. Keep new effects short (under about 1.5s) so they never hold up the next click.

### Crowd streak and the bell
- Each exchange that raises the crowd adds to a streak (`b.streak`, `b.bestStreak` in bout.js). It resets when the crowd doesn't go up. The streak never changes the booked result.
- From two in a row a badge shows under the ring. Three in a row flashes HOT STREAK! and adds a quarter star to the match rating; four or more adds half a star. The recap card shows the best streak.
- When a match ends, a big stamp (WINNER!, THREE!, TIME!, COUNT-OUT!) hits the ring for about two seconds. The outcome strip keeps the detail.
- On phones the match text box shows what just happened first, with the prep note and booker's call under it, and the box scrolls instead of letting lines overlap.

### Match clarity (Windows playtest)

Render the painted down pose while the count is running, including a kickout at two, rather than waiting for the recap. Use short contact shadows under the shoulders and hips on a flat fall, not a detached silhouette beneath the entire body. Size choice grid rows from their full title and note; the choice list alone may scroll. The comeback offers different consequences at a full crowd meter: conserve stamina with preparation, use a quick escape for momentum, risk physical wear for a fan moment that persists, or wait and risk losing the room. Ordinary bookings avoid the previous singles opponent and their artwork; planned rivalries, invitations, and rematches retain the named opponent. Tests cover the Kestrel match, no-plan finish, and after-debut family beat. The family member who watches the footage and dislikes it is the player’s grandfather; do not add the player’s parents.

### The convention and physical condition

The Expo costs $50 upfront and pay there is not guaranteed. A player short on cash may take only the overtime needed: $32 net and 3 Body per shift, plus one less starting Stamina at the Expo. Keep the direct booking and the option to decline. The two booking routes unlock the same match and later fan callbacks. Costs are applied once at the result, including if the player saves in the middle of the work/travel scenes. Body is the existing saved physical condition stat, not a new meter. In Story Mode its base match stamina is 2 below 10, 3 below 25, 4 below 45, 5 below 75, and 6 from 75, before event and weekly preparation. Light conditioning can start rebuilding Body without active injuries, ring practice improves match preparation, and rest is still needed when worn out or hurt. Circuit pacing is unchanged.

### Expo entrance and reception

Use the supplied convention-ring illustration as a contained panel on the public floor. Both funding routes meet in the same playable entrance: wait between stalls, rehearse the actual agreed pin, hear the music, then step into the ring. Keep these as separate, saveable beats without adding new authored step indexes. The after-bell recap stays at the guardrail before the crew table. The kids still want to talk on a quieter match; holding the room through a clean finish earns the bigger photo/chant payoff and one extra Crowd Appeal. Generic backstage curtain beats do not belong on this Expo path.

### Booking board and early-career pacing

A story result ends before the calendar opens. Clear its dialogue and typewriter indicators while keeping the budget and the booking confirmation visible; only the offer list and details can scroll. Use the smaller card summaries by default, with full offer copy available on request. Use larger type for short results without forcing a short line to fill a full-page panel.

Story Mode starts with a sparse ordinary WAL calendar, with a possible Kestrel follow-up only after match footage. The convention remains its authored date. No birthday party, rumble, street fair or masked second match in this early stretch. Later, assign the rumble to the unfamiliar promotion looking for bodies and the birthday party to Coastal League Wrestling in Ternhaven; leave an ordinary month between generated special bookings. Don’t show a masked career note until the player actually names and takes the hood. Preserve existing booked dates.

The day job is client meetings, proposals, travel and desk work. The $56–$80 weekly and $28–$40 overtime take-home amounts are after work expenses, not gross salary. Office and driving fatigue cost Body even though the work isn’t manual. The Expo uses a fixed $32 for each extra session needed to cover parking.

## The crowd after a loss

The player is a babyface. When a heel pins them, the room's reaction depends on Crowd Appeal and how hot the match got:
- **Roar** (Crowd Appeal 25+, heat 4+): they boo the heel out and chant the player's name. +1 Crowd Appeal, +1 Rep, cheer cue after the boo, the THREE! stamp reads "They're chanting your name".
- **Warm** (Crowd Appeal 10+, heat 3+): the rail stays behind the player. +1 Crowd Appeal.
- **Cold**: they clap the finish. The recap tells the player that Crowd Appeal and a hot match are what keep a crowd behind them.

Skipped for wins, draws, booked or changed finishes, drills, mask, tag, heel-led and story spots. Values live in `CROWD_BEHIND`.

## Timing bar

Every timed spot (near falls, the slam, the pin, taking a bump, promo delivery) uses `runTimingBeat(box, prompt, onDone, opts)`. It reads the needle's centre when you press, and calls `onDone(hit, quality)` with quality `perfect`, `hit`, `early` or `late`. A burst word pops where you stopped it. `opts.zone` narrows the gold, `opts.speed` sets the sweep time, `opts.button` names the button.

## Promo mini-game

Filming a promo is a short scene. Pick the angle, then for each take pick the line that fits the angle (the other is a cliché) and time the delivery on the bar. Straight and The normal voice have three takes that get faster and tighter; One line has a single take. A phone viewfinder covers the scene: REC clock, take counter, the line as a subtitle, and a big reaction word (POP!, OKAY…, CHEESY!, CRICKETS). Score is one point per right line and one per timed delivery. 83%+ adds 2 Crowd Appeal on top of the angle's own, 50%+ adds 1. Lines are in `PROMO_TAKES`.

## Comeback clap

In the big fightback (phase 2), "Take the wrist and chain a quick comeback" and "Take a knee and let the crowd come to you" start the comeback clap: the crowd claps three times on a steady beat and you press Fire up on the fourth. CLAP! words pop over the crowd and the ring pulses on each clap. Pressing within about a fifth of a beat is perfect, within about two fifths is a hit; either adds 1 Crowd. Early or late gives no bonus and a line saying so. Skipped for drills, tags, heel-led matches and the mask. Code: `runComebackClap(box, onDone, opts)`.

The bout's timed spots now add their line before the match text is drawn, so "You timed it" actually shows.

## Rope break

In the heat (phase 1), "Make the ref call a rope break" plays a tap race: tap Reach to drag your hand to the rope before the red bar for his next shot runs out (2.6 seconds). It takes 6 taps with Stamina 5+, 7 at 3–4 and 9 at 2 or less, so Stamina pays off here too. Reach it and the crowd doesn't cool on the break. Miss and the usual cost stands. The tight-ring case (the ref misses your hand) is unchanged. Code: `runRopeBreak(box, onDone, opts)`.

## Pack-down

Staying back for pack-down (after a show's pay, or after a party booking) plays a short sequence: tap Ropes, Canvas, Boards and Steel frame in teardown order to load them into the trailer. A clean load takes 1 off the Body cost. One wrong grab keeps the usual cost, more than one adds a line about carrying it twice. Code: `runPackDown(box, onDone)`, lines in `PACK_LINE`.
