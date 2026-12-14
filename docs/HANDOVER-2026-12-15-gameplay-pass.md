# Handover: gameplay pass (15 Dec 2026)

Branch `claude/indie-heat-gameplay-pass`, from main at 04dfab4. Main, releases and the EXE were not touched.

Main already had the 14 Dec polish pass (harder rope, lift, chain, clap, near fall, five-count and promo). This pass covers the off-ring minigames, which a returning player could learn by heart.

## Changed
- **Road to Ternhaven** (`road-arcade.js`): each trip draws its own ten-row road from the booking, and keeps it through a reload. The rows close up toward the end, and late gaps often sit two lanes over. Fuel burns at 3.6 instead of 3.2, so a crash with no cans can leave you short. There are still five cans at $5 each, with the same $25 cap.
- **Pack-down:**
  - a 7-second clock that starts on your first grab;
  - the pieces reshuffle after each load;
  - the prompt no longer gives the order away;
  - a wrong grab gets a hint about what's on top.
  - If time runs out, the crew finishes the load and it doesn't count as clean. A clean load inside the clock still saves 1 Body, and skipping is unchanged.
- **Tape study:** six clips, two drawn for each night and kept through a reload. The payout is unchanged.

## Checks (Chromium on Linux)
- Passing: check-road-arcade, check-minigame-comic (its prompt text was updated), check-minigame-input (its prompt text was updated), check-tape-study and check_party_playtest.
- check-lift-chain times out at the 'Continue without timing' step on main at 04dfab4 as well, so this branch didn't cause it.

## Still open
- The hot tag's fake-and-dive read can be solved from the text: the rival's lane follows from your ring position.
- The match reel is a menu with no skill element.
- A real Windows playtest: fullscreen, 100% and 125% scaling, and save then relaunch.
