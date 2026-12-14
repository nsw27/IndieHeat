# Handover: Dec 14 integration on main

Start from **main**. It holds the Dec 14 review branch (`review/indie-heat-dec14-match-polish`, 05c9c9c) plus the work that was on main before. Main and `claude/indie-heat-dec14-integration` are the same commit. No new exe has been built since v0.3.54.

## What's on main

- Everything from the review branch: illustrated dropkick and slam poses, move-specific sound and impact, mat-level rope crawls for Bushido and Merc, the referee's two-count close-up, hot tag corner read, tape study, promo takes with the PC-first live-stream layout, match reel, merch queue, Redgum canteen rush, all 15 venue plates, pre-bell choices, travel cash before booking. See docs/MATCH-IMPACT.md and docs/MINIGAMES.md.
- From the old main, carried over by hand:
  - Comeback clap ring feedback: the crowd's phones flash and the player stomps on each clap, then glows gold when he fires up. It never touches the cue timer.
  - Rope break ring feedback: red ring edges when the next shot is close, the front ropes shake on a successful grab, the ring jolts on a miss. The crawl itself only plays in the first-person panel, so it doesn't play twice.
  - Main's phone fix for the promo wasn't needed. The review branch's promo doesn't use the `beat` class that a phone rule hides.
- New fix: in tag matches the legal player showed as a green outline placeholder. He's now the illustrated Bushido. Merc keeps his own gear.

## Checks

Run with `NODE_PATH=<playwright node_modules> CHROMIUM=<chromium> GAME_URL=file://<repo>/index.html node tools/<name>.cjs`.

Passing on main: check-rope-pov, check-minigame-input, check-minigame-comic, check-match-impact, check-hot-tag, check-nearfall-cam, check-challenge-pause, check-locked-moves, check_tag_finish, check_active_match_portraits, check_match_recap_layout, check-dec13-playtest, check-first-player, check-arena-comic.

Failing the same way on the review branch before integration (older, not caused by the merge): check_tag_read (/Costs 1 stamina/), check_party_playtest, check_story_continuity (/fill a short slot/), check_singles_choices.

## Known issues, not fixed

- Early in the body slam, Bushido can show twice for a moment: the big near-camera stance and the mid-ring figure at once. Same on the review branch. Look at `move-trade-stance` and `bushido-body-slam-key` in ui.css and when `data-action-pose` is set.
- Merc's dropkick has no kick pose. He stands still while the opponent flies back. It needs a Merc dropkick illustration, not Bushido's.
- The four failing checks above.

## Next pass

1. Fix the slam double-figure.
2. Play one singles and one tag match: the kick connects before the crowd reacts, the slam lands on the canvas, everyone stays inside the ropes, Merc never wears Bushido's gear.
3. Add distinct silhouettes and contact effects where a move needs them, not bigger flashes over the wrestlers.
4. Polish pass on the remaining mini-games so each feels finished: pack-down (trailer art is rough) and the match timing bar. Double duty is a saved idea; don't start it until the existing mini-games are polished.
5. Test short desktop (1024×576) and phone (390×844, 360×640) layouts, with reduced motion.

## Building the exe

Not done. Andrew said no for now. When he asks for one:

- It needs `npm ci` (Electron 45.6.2 and electron-builder 26.0.12 from package.json). Ask Andrew before installing them.
- Then `npm run build:windows`. The exe lands at `dist/windows/IndieHeat-Windows-x64.exe`.
- Publishing a GitHub release or starting a paid build needs Andrew's approval.

Still needs real Windows testing: native fullscreen (F11 and Alt+Enter), display scaling, and save then relaunch.

## Rules that still apply

- The player is always on the left, NPCs on the right.
- Never spoil future promotions or the own-show path.
- The player has an office job (he sends quotes at a desk). Promo and chat lines are placeholders; another agent owns that writing.
- Andrew helps people out; he doesn't ask to borrow petrol money.
- Keep the booked finish intact. Mini-games are optional and change a small, visible payoff.
- Still Andrew's call: whether Body can end near zero, stat labels on choices, and the goals board proposal.

## Follow-up from main at 88d7963

The older issue list above describes the integration snapshot, not current main. By 88d7963 the illustrated Merc dropkick and the mutually exclusive stance/action poses were already present. The follow-up keeps the match rules, timing windows and payouts intact, adds a visible timing-button cue when the needle enters the gold zone, and marks the next trailer slot during pack-down. Test the actual timing, not just text labels. Double duty and Windows packaging remain out of scope. Keep Claude's subsequent polish branch separate until its stricter minigames and updated tests have been reconciled.
