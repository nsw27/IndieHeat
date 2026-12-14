# Opponent down poses

Down frames live in `assets/wrestlers/downed/`. Each is its own transparent WebP. The match uses the actual standing portrait to choose this frame, not the display name or caller type. This matters for rotating visitor portraits and for teams whose apron partner is not the legal wrestler. If two billed names already share a standing illustration, the matching down pose follows that illustration as well.

## When they appear

- **Landed slam:** On contact both wrestlers share the forward canvas mark. The loser compresses, rebounds and settles against a planted shadow; the ring springs and the ropes ripple. Restore the stance at the next exchange.
- **Landed dropkick or clothesline:** Give the standing art its initial recoil, then swap to the down frame.
- **Winning pin:** Keep the losing opponent on the mat through the referee count and the in-ring outcome. If an extra slam leads directly into a winning pin, count one only after contact.
- **Missed lift, booked loss, DQ, count-out, rumble elimination:** Don’t use the opponent’s pinfall artwork to illustrate those results. A landed move during a live exchange is independent of the eventual booked result.
- **Reduced motion:** Show the clear static image without the impact animation. The booked winner, timing scoring, career stats and save format are unchanged.

## Preparing a pose

Use the matching original portrait as the direct identity reference. Preserve face, hair, build, tattoos, and visible gear. Draw the complete wrestler on their back from a three-quarter ringside angle, with head left and boots right. Keep the contact pose broad and low, show the face and main kit, and vary the hand placement and expression to sell the character. No scenery, second wrestler, dramatic effects or baked-in shadow. Crop the transparent padding. For replacement art, update its three normalized contact points from the lower opaque edge beneath the shoulders, hips and boots. The ring camera owns floor placement, shadow, and rope layers.

Regression: `node tools/check-opponent-down-art.cjs` (Playwright/Chromium). Use the unbundled entry point, or set `GAME_URL` to a local QA preview that includes the down sprites.
