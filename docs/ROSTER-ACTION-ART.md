# Opponent action art

Twelve standing identities now have an illustrated cover, strike and slam release. Covers are picked from the legal opponent’s standing artwork, including tags. If a billed name reuses a wrestler illustration, its art follows that visual identity. Wrestlers without their own new asset still use the generic cover and the existing exchange presentation.

| Wrestler | Signature strike | Optional heat spot |
| --- | --- | --- |
| Lucky Lachlan | Chest chop | Body slam |
| Rocco Steel | Short clothesline | Power slam |
| Tex Wilde | Short forearm | Body slam |
| Shane Danger | Spinning back elbow | Turning slam |
| Cal Mercer | Shoulder block | Scoop slam |
| Kid Venom | Knee lift | Quick scoop slam |
| Nate Vale | Uppercut | Hip toss |
| Connor | Discus clothesline | Sidewalk slam |
| Brayden “The Bull” Hart | Short kick | Snap slam |
| Al “The Duke” Mercer | Heavy forearm | Heavy body slam |
| The Accountant | Palm strike | Turning hip throw |
| Mister Clean | Low chop | Scoop slam |

In supported singles matches, selling the strike is the existing call, not a second reward or another decision. In a featured match, taking the slam gives a bigger immediate reaction at the cost of breath and wear. The player can decline and keep the original heat choices. Its requirements and actual effects appear before the call; the referee, injured players, the soft mat, the ropes and scripted shows can rule it out. The booked winner does not change. The Duke can appear on country cards after his story scene; Connor can appear on Ternhaven cards after the split if you stay on the route where he won the belt. Neither changes an authored match or title outcome. Reduced motion shows a clear grounded outcome without the lift trail or shake.

## Playable signature differences

- **Brayden** takes the exchange fast with a cutoff kick. It costs one Stamina and one Body wear, gets a quick Crowd reaction and sends you into the corner. His cover slides across rather than dropping straight down.
- **The Duke** makes the heavier slam worth more Crowd, but it needs more breath and brings a bigger hit to your back. Its ring shake and heavy press are stronger; its impact sound arrives at canvas contact.
- **Nate** can bring you from the ropes to centre for the hip toss. It costs no Stamina and earns some Trust, but buys less Crowd. His chest-to-chest cover leaves both of the pinned wrestler’s legs on the mat and uses the legal wrestler’s actual gear; the timed referee count and shoulder-up still own the result.

The pictured covers do not alter the official count or add another timing test. The choice cards use the actual resolver for stat previews.

To extend the set, add the stance file and move labels to `NPC_RING_STYLES` in `bout.js`, then add that identity’s transparent `cover`, `strike` and `slam` WebPs under `assets/wrestlers/action`. Strike and slam silhouettes attack to screen left. For contact above or below the default chest height, give the kit a `contactY` in ring coordinates and check it against the cutout in-game. Keep boots complete, pose contact low for the pin/throw, preserve the existing gear and face, and leave the canvas and the other wrestler out of the image. The game composes those layers. Update `tools/check-roster-action-art.cjs` with the new playable identity.

For a combined pose, review the full-size cutout before bundling it: follow both arms from shoulder to hand on **each** wrestler, check that each leg belongs to the right kit, and leave clear separation where limbs cross. Then check the actual in-ring frame on both camera widths. Passing the count or sprite-selection test does not certify the drawing.
