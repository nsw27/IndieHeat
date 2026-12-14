# IndieHeat design review, 15 Dec 2026

Branch: `claude/indie-heat-gameplay-pass`. Main is untouched.

This answers four questions:

1. Are the minigames fun, and can we add more?
2. Are injuries, money and the rest clear, and is the grind fun?
3. How do we expand the promos, the wrestling, the politics, the drama and the betrayals?
4. What should come next, in order?

Promo and chat wording is still placeholder text owned by the writing pass. Everything below is about systems, layout and payoffs, not lines.

## What changed in this pass

| Change | Where | Test |
| --- | --- | --- |
| Pack-down now has a 7-second clock and reshuffles after each load, so it's a real scramble | `runPackDown` in index.html, clock CSS in ui.css | check-minigame-input, check-minigame-comic |
| Tape study draws 2 of 6 clips, so repeat weeks aren't the same quiz | `TAPE_READS`, `tapeReadsFor` | check-tape-study |
| Ternhaven drive is seeded per trip, with a late fuel row and more fuel burn | road-arcade.js | check-road-arcade |
| Three later-visit betrayals: Lachlan blames you after you cover for him, Shane takes $60 from the group pay ask, and Kid Venom puts your finish on his poster | backstage.js, `SHOW_CARDS` lateArc | check-backstage-betrayals |
| **Read the tell**: when someone takes a liberty and you eat the shot, you can tuck your chin on the real shoulder drop. If you bite on the hip fake, you lose 1 Crowd. | `runTuckRead` (index.html), `tuckReadReady` and the `tuck` delivery (bout.js) | check-tuck-read |
| The planner now says what’s left after the month-end bills | booking board notes in index.html | check_booking_board |
| **Month in numbers**: the month-end card shows money in and out by source, the net, changes to Body, Rep and Crowd, sore spots and what they block, and next month's bills | `monthLedger`, `tallyMonth` | check-month-ledger |

## 1. Are the minigames fun?

The minigames that work best ask you to read something and then act on it. The weak ones are menus, or "press on the flash".

- **Strong:**
  - Rope break, because it's physical and has a deadline.
  - The comeback clap, because of its rhythm.
  - The tag five-count, because you push your luck and can bail early.
  - Hot tag, because you read the corner.
  - The Ternhaven drive.
  - Pack-down, now that it has a clock.
- **Fine but thin:**
  - Tape study, which is multiple choice. More clips help, but it's still a quiz.
  - Merch table and canteen rush.
- **Weak:**
  - The match reel is a menu with art.
  - The mat-cam count, the timing needle and the new tuck share a "press at the cue" verb.
  - The tuck at least adds a fake you have to ignore.

**Rule going forward:** every new minigame should exercise a different decision. That decision can be reading a bluff, pushing your luck, managing a resource, remembering a sequence, or negotiating. Don't add another reaction bar.

**New minigames worth adding, best first:**

1. **Haggle with the booker.**
   - You push for more money while a patience meter drops. Each push is a line with a visible risk.
   - Walking away early keeps the relationship. Overreaching costs Rel and may lose the date.
   - This is a new kind of decision, and it ties straight into money.
2. **Read the room before the match.**
   - Two or three locker-room moments. You pick the detail that gives away who's planning something.
   - Payoff: an early warning that unlocks a better option when the liberty or finish change happens.
   - It ties betrayals to skill rather than luck.
3. **Hold the sell.**
   - During the opponent's heat, you hold a button through his taunts and release on the crowd's peak for a better hope spot.
   - Releasing early wastes it.
   - It teaches crowd psychology, which is the core of the match system.
4. **Heckler on the mic.**
   - Mid-promo, someone shouts. You pick the timing and the type of reply: ignore, quick answer or turn it on the opponent.
   - It feeds the promo's Crowd result.
5. **Physio week.**
   - A short stretch-and-hold pattern. A clean session takes 1 more strain off the worst spot.
   - It makes recovery an action rather than a skipped week.

## 2. Is the grind clear, and is it fun?

**Before this pass**
- Money, Body and injuries changed in many small results, each written as prose.
- The bills screen was a paragraph.
- Players had no single place to see where the money went, what's sore and what that will block. Most of the grind was invisible, so it felt random rather than earned.

**Now**
- The month-end card adds it up: In versus Out by source, the net, and changes to Body, Rep and Crowd.
- It shows strain per body part out of 12, and marks a spot as an injury at 5.
- It says what that strain blocks next month: no lifts, short matches only, local shows only, or not fit to wrestle.
- It explains how rest (−2 on every sore spot) and physio (−4 on the worst) clear strain.
- It gives next month's bills and how many work weeks would cover any gap.

**Still to do, smallest first**
- **Forecast on the planner (done in this pass):**
  - The board already showed trip costs, what's left and the first shortfall.
  - It now also says what's left after the month-end bills, or how short you'd be, before any pay you earn.
- **Goals with numbers:**
  - The board shows featured-singles readiness (for example "Rep 12/20").
  - Other unlocks that run on Rep or Crowd thresholds are invisible.
  - Show them the same way, without naming future promotions.
  - This answers "why should I want better stats?"
- **Body as a resource, not a punishment:**
  - Say on every match card how much Body each style of call costs.
  - Most cards already show this. Check that none hides it.
- **A monthly target card:**
  - One concrete aim per month, such as "Clear the training balance" or "Get a clip worth sharing", with a small bonus.
  - A grind is fun when you're working toward something you chose.

## 3. Expanding the promos, the wrestling, the politics, the drama and the betrayals

### Promos
- **Callbacks to grudges.**
  - If someone burned you backstage (`s.peers[name] === 'burned'`), the next promo against them unlocks a pointed option with a bigger Crowd payoff and a Rel risk with that venue.
  - The new betrayal arcs already record the peer and set up rematches, so the data is there.
- **Back-and-forth promos.** The opponent cuts back in after your line, and you answer. That's two beats rather than one.
- **Promo heat carries into the match.** A strong promo gives the match a higher starting Crowd. A flat one starts it lower. Show this on the match screen as "From your promo: +1 Crowd".
- **A heckler beat** (minigame 4 above).

### Wrestling
- **Opponent styles.**
  - Brawler, technician, showman and a careless worker.
  - Each one makes different calls strong, and the opponent card says which.
  - This turns "pick the best-looking button" into "read who you're in with".
- **Match psychology bonus.**
  - Following the arc (shine, heat, hope, comeback, finish) in a clean order earns a small Crowd bonus at the end.
  - The phase tabs already exist, so this mostly needs feedback.
- **More things going off-script.**
  - The liberty is the only real surprise in a match.
  - Add a no-sell, a partner missing a tag, and a finish changed through the ref mid-match. Each gets an optional reading minigame like the tuck, never a forced loss.

### Politics, drama and betrayals
- **Who-owes-who board on the People page.**
  - Favours you've done, favours you're owed, and who has burned you.
  - The peer and Rel data already exist. This makes them visible and gives the politics a memory the player can plan around.
- **Consequence chains.**
  - Someone you trusted vouches for you at another venue, and someone who burned you has the booker's ear.
  - Both show up later as a line on an offer, plus a small Rel change.
- **A rumour mill.**
  - Choices create a rumour, like "can't take a shot" or "doesn't drop", that travels to other venues.
  - You can answer it with a clip or a promo. That gives the drama a cost you can do something about.
- **Your own temptations.**
  - The game offers the player chances to cut corners, but Andrew's character doesn't take them.
  - Make refusing pay off later, because the people who did take them get caught out.
  - Never make the player the one asking for petrol money.

## 4. Suggested order

1. **Play-test this pass:** the three betrayal arcs, Read the tell, Month in numbers and the pack-down clock.
2. **Show the other unlocks as goals with numbers** on the board.
3. **Build the booker haggle minigame**, the first new decision type.
4. **Add promo callbacks to grudges**, and carry promo heat into the match.
5. **Add the who-owes-who board** on the People page.
6. **Add opponent styles.**
7. **Build the read-the-room minigame**, tied to liberties and finish changes.

Each step stands alone and keeps the rules:
- The booked winner never changes.
- Minigames stay optional, with small payoffs that are shown up front.
- The player stays on the left and NPCs on the right.
