# Indie Heat — Design & Handover Document
**Last updated:** 2026-12-11  
**Baseline:** 0.3.38 (2026-12-11). Tag `baseline` and release [v0.3.38](https://github.com/nsw27/IndieHeat/releases/tag/v0.3.38). Wife portraits cropped and in. Fiction disclaimer on the title screen. Crimson Star charges and uses you; the pettiness starts at Redgum. Next work builds from this.

**Repo:** https://github.com/nsw27/IndieHeat  
**Preview:** https://htmlpreview.github.io/?https://github.com/nsw27/IndieHeat/blob/main/index.html  
**Match mockup:** https://htmlpreview.github.io/?https://github.com/nsw27/IndieHeat/blob/main/match.html

**Before any visual or layout work, read [DESIGN.md](DESIGN.md).** New visual rules go in `ui.css`, built from its tokens. After adding portrait art, run `python3 tools/frame_portraits.py`.

This document captures the full vision, story beats, systems, art status, and open work for the indie wrestling career visual novel *Indie Heat*. It is written so a new agent can continue without re-deriving the design.

---

## 1. Core Vision

A PC game about the *backstage* reality of indie pro wrestling, not the in-ring fantasy. The fun is the petty politics, gossip, sabotage, economic pressure, and small humiliations that outsiders never see.

The player starts as a wrestler (Bushido / dual gimmick) and, through choices, may eventually try to start their own promotion — but this path must stay **secret and variable**. Do not spell out “you will start a fed” in the UI or early dialogue.

Tone: grounded, cynical, specific, and funny in a dry way. Real experiences from the creator’s indie career drive the beats. Sensitive topics (coercion, racism, injury indifference) are handled bluntly but without sensationalism.

---

## 2. Player Character & Presentation Rules

- **Player is always on the left.** Anyone they speak to is on the right.
- Fixed base character (no create-a-wrestler look selection). Outfit and body condition change via gear tiers and training/body state so art stays controllable.
- Multiple expression portraits per character: neutral, happy, angry, sad, taunt, tired, determined, etc.
- Portraits pulse, tint, lean, and shake based on damage, moves, or emotion.
- Stat bars (Money, Body, Rep, and later Own-show pull) stay visible during dialogue flow.
- **Choices never reveal stat effects.** Player picks what feels right. Outcomes and bar changes appear only on the result/payoff screen after the choice.
- Choice UI is stacked buttons only — no dropdown + list.
- Layout must fit on one normal laptop screen without scrolling to reach choices.
- Story progression UI must not name future promotions or paths. Use vague chapter titles and “???” for future timeline steps. Own-show interest bar appears only once it first moves.
- Typing text effect. Click to skip. Result/payoff screen after every meaningful choice so the choice has weight.
- Visual flair: glowing/flashing/shaking bars, pulsing hover on buttons, film grain / haze / light beams on scenes, floating +/− numbers on stat changes. These are in place; do not add more effects to fix a layout. See DESIGN.md.

---

## 3. Key Systems (Current & Planned)

### Economy (realistic indie numbers)
- Training course: **$1500**.
- Another promotion demands **$400** to “restart training” there (no booking guarantee).
- Gear: **$250** slip-on boot covers, **$500** proper boots, **$200** trunks.
- Photoshoots: ~**$100** proper, or phone (bad posters), or free from an exploited photographer. Almost everyone is exploited.
- Day job is required. You cannot go to a show without money.
- Travel, setup/pack-down (easily 10 hours for a 7–10 minute match), gym, nutrition, and injury recovery all cost money or time and risk bookings.
- Post-match: not every promoter gives an envelope. Outcomes include $30–50 cash, leftover food, “we’ll sort you next show,” or nothing. Empty outcomes should feel worse (slower, gutted reaction).

### Daily / weekly loop
- Office/day job as a one-tap with animation and feeling (wage chime, portrait slumps, one flavor line). Overtime pays more but eats evenings.
- Free time: gym, wrestling training, rest/recover, or garage promo. Each should have a short tactile beat and emotional payoff, never just an instant button that advances.
- Monthly booking board: choose which promotions to work that month. Offers depend on rep. Limited slots. A third show hits body hard. An empty month costs money and rep. Venues stay vague (“a shed show out west”) until the story has shown them.
- Save system: progress saves at every step. Title screen offers Continue or New Game. Old/broken saves start fresh cleanly.

### Matches
- Abstracted psychology-based system (shine / heat / hope spots, ref bumps, refusals, DQ finishes) rather than full 3D simulation.
- Screen layout: two facing portraits (player left with green framing, opponent right with red framing), ring in the middle, VS text, separate health pips, crowd heat line, move buttons (Lockup / Kick / Slam etc.), stamina.
- On hits: portrait shakes and flashes, side flash, heat line reacts.
- Spots for promotion logo, apron banner, ref figure, and crowd reaction strip.
- End of match: winner celebrates or cuts a promo; loser storms off or sells. Then go looking for the promoter about pay.
- Temporary solution for action art: colored body silhouettes (green player / red opponent) doing moves so we do not need unique art for every outfit and encounter. Real portraits still used for faces.

### Promos
- Structured dropdown / button choices preferred over free text (free-text scoring was considered too heavy for most players).
- Good promo principles (for flavor and optional scoring): mention day/location/time, treat opponent as a challenge, never promise victory unless you will win, say you will give your all.

---

## 4. Story Beats & Characters (from creator’s real experiences)

**Player:** Starts training. Dual gimmick idea (Bushido babyface / The Merc masked heel) to get booked. May end up trying to start own fed, or other endings (reliable worker, burnout, toxic promoter). Path stays emergent.

**Crimson Star (formerly TNT):** Well-known indie icon with glory days, small following now. Other promotions pinch talent and trash him while still taking his bookings. Runs interstate / Supernova / comic-con style shows and one big international show he invests heavily in. Sabotage (posters ripped, wrestlers warned off). Ends with him crying in the back because almost no one showed. Unbooked wrestlers came just to watch it fail.

**BCW (husband-and-wife run):** Toxic training environment. Book themselves as champions, bury newcomers. Trainees used as free labor (serve food, mow lawns, babysit). Wife pressures wrestlers sexually under the guise of “acting.” Player can be front-and-center on a poster then put in the kitchen serving food. Fellow student (now Leroy) is racist about player’s Asian wife.

**El Dragon (VPW owner/trainer):** Loves hard chops. Does not care if you are injured or concussed. Can be bribed (Leroy pays extra to avoid being chopped). Player gets payback on Leroy here without direct backlash.

**AV (unnamed “X” promotion):** Fan with money, no in-ring experience, hated in the scene. Working for him is career-ending, but sometimes the only work. Screws wrestlers on pay, charges for match footage, keeps early bad matches on tape for later extortion. Semi-established guys manipulate him (refuse to lose, keep titles, iron-man matches that bore the crowd). Helps finance player’s own show in exchange for footage he can sell; harasses female host; tries to keep talent dependent on him.

**Coastal League Wrestling in Ternhaven (blacklisted AV-type promoter):** Everyone hopes it fails. Rival wrestlers plan to livestream and trash it. Player’s idea: announce an official livestream that actually shows a picture of the wrestlers who were trashing it beforehand. Show succeeds; later they try to get booked. Tag partner leaves over territorial dispute; player leaves in solidarity despite a championship storyline. Later tag partner screws player out of a show to book the enemy (Leroy) to keep others happy. Player quits wrestling.

**Other recurring beats:**
- Heels who refuse to be booed or plan the match so they can go into business for themselves. Fighting back can earn weird respect even if they stiff you.
- Veterans rewrite psychology so they hold most of the heat and the newer guy gets minimum shine.
- Unsafe rings: thin carpet foam over wood and steel, broken boards/turnbuckles, loose ropes that limit what you can do.
- Wrestlers dodging ring crew. Promoters indifferent to broken noses or concussions if the spot is still open.
- Untrained / out-of-shape / no-gear wrestlers booked to pad cards. Player can try to elevate them with pre-show training; others let them crash and burn.
- Interstate travel with tag partner Johnny (7-hour drives, planes) for 10-minute matches to escape local toxicity. Every promotion still has problems.
- Webseries / choose-your-own-adventure match filming idea. Filmographer tries to screw the player over media ownership. Wrestlers only promote if they think they will get enough votes.
- Charity show still charged full venue fee ($600) + bar rights. Rival promotions sabotage posters even though proceeds go to breast cancer. AV partially involved creates further problems.
- Tag match where “locals” refuse to lose until threatened with new opponents, then they adjust. A win is a win.
- Concussion from a finishing move when the opponent does not protect themselves; rumors of unsafety follow.
- Gimmick-name culture: you can know someone for years before learning their real name.

**Endings (stat-driven, not spelled out early):** Own show / reliable worker / burnout / toxic promoter / other emergent paths. Balance so “own show” is not the default majority outcome.

---

## 5. Art Status (assets on main)

All portraits are real PNGs pushed under `assets/`. Game HTML still needs to fully wire them (studio was mid-integration at handover).

| Folder | Character | Notes |
|--------|-----------|-------|
| `assets/bushido/wrestler/` | Player | 9 ring-gear portraits (angry, victory, defeat, laugh, facepalm, confused, determined…) |
| `assets/bushido/casual/` | Player | 4 casual looks |
| `assets/bushido/training/` | Player | 9 gym/practice looks |
| `assets/bushido/work/` | Player | 2 suit looks |
| `assets/crimson_star/` | Crimson Star (ex-TNT) | 5 portraits (neutral, shrug, thumbs-up, teaching, composed) |
| `assets/el_dragon/` | El Dragon (VPW) | 4 portraits (cigarette, shrug, claw, laughing) |
| `assets/leroy/` | Leroy (ex-Charlie) | 3 portraits (sly, smug, begging) |

Art style: animated / indie low-budget wrestler look. More characters and expression sets will arrive. Keep paths easy to swap.

---

## 6. Technical State

- Single-file HTML/JS/CSS visual novel (`index.html`) + `match.html` mockup.
- Electron wrapper present (`main.js`, `package.json`) for eventual desktop build.
- Local save with versioning.
- Two-portrait dialogue layout, speaker tags, result screens, typing text, animated bars.
- Recent systems pushed: post-match pay scenes, monthly booking board with calendar and gap activities, one-tap day job with overtime and chime, Continue/New Game.
- Portrait integration (Bushido left, others right) was in progress at handover — confirm it landed and that every character loads the correct real PNG by context/mood.
- Choice buttons only (dropdown removed). One-screen layout tightened. Real money numbers in dialogue. Stats capped. “Take No Bookings” button fixed.

---

## 7. Open Work / Next Priorities

1. Confirm portrait wiring is complete and every speaker uses the correct real assets.
2. Finish any remaining layout polish so the full scene (portraits + dialogue + choices + bars) fits without scrolling on laptop and is acceptable on phone.
3. Expand story beats with the remaining real experiences (webseries vote mechanics, more AV tape extortion, more interstate/Johnny scenes, more unsafe-ring and ring-crew moments).
4. Make every action (even one-tap) have visible feeling — animation, sound, portrait reaction, or pause — so nothing feels like pure click-through.
5. Balance endings so own-show is not the majority path.
6. Match screen: integrate colored body silhouettes + real face portraits, logo/crowd spots, and post-match celebration → promoter search flow.
7. Prepare for more user-supplied art. Keep asset paths and mood maps clean.
8. Eventually package as a proper desktop experience (Electron or similar) once the HTML prototype feels good.

---

## 8. Rules the Creator Has Repeated

- Do not show stat numbers on choice buttons.
- Player left, NPCs right.
- Do not spoil future promotions or the own-show path in the UI or early text.
- Every choice needs a payoff moment before the next scene.
- Real indie money numbers and petty politics over fantasy.
- Feeling and weight over speed.
- Art will continue to arrive; keep the system ready for it.

---

**Handover complete.** New agent: start by reading this file, checking the latest commit on main, and confirming the portrait integration before adding new beats.

## Scene paintings (saved 2026-12-11)

These are in `assets/moments/` and wired as painted backgrounds. Do not ask for them again.

| File | Moment key | Where it plays |
|---|---|---|
| `lunch-poster.png` | lunchPoster | Opening lunch break, the flier on the pole |
| `flyer-study.png` | flyerStudy | Wednesday night, the flier under the mail, the training call |
| `mall-flyers.png` | mallFlyers | Shopping centre flyer handout |
| `load-in.png` | loadIn | Kestrel Youth Hall, an hour before doors |
| `deadline-drive.png` | deadlineDrive | The math on the road, and the interstate drive |
| `bills.png` | bills | Pay week, end of the month |
| `on-call.png` | onCall | Kitchen table after the show |

