# Opponent action art

Lucky Lachlan, Rocco Steel, Tex Wilde, Shane Danger, Cal Mercer and Kid Venom now each have an illustrated cover, strike and slam release. Covers are picked from the legal opponent’s standing artwork, including tags. If a billed name reuses a wrestler illustration, its art follows that visual identity. Wrestlers without their own new asset still use the generic cover and the existing exchange presentation.

| Wrestler | Signature strike | Optional heat spot |
| --- | --- | --- |
| Lucky Lachlan | Chest chop | Body slam |
| Rocco Steel | Short clothesline | Power slam |
| Tex Wilde | Short forearm | Body slam |
| Shane Danger | Spinning back elbow | Turning slam |
| Cal Mercer | Shoulder block | Scoop slam |
| Kid Venom | Knee lift | Quick scoop slam |

In supported singles matches, selling the strike is the existing call, not a second reward or another decision. In a featured match, taking the slam gives a bigger immediate reaction at the cost of breath and wear. The player can decline and keep the original heat choices. Its requirements and actual effects appear before the call; the referee, injured players, the soft mat, the ropes and scripted shows can rule it out. The booked winner does not change. Reduced motion shows a clear grounded outcome without the lift trail or shake.

To extend the set, add the stance file and move labels to `NPC_RING_STYLES` in `bout.js`, then add that identity’s transparent `cover`, `strike` and `slam` WebPs under `assets/wrestlers/action`. Strike and slam silhouettes attack to screen left. Keep boots complete, pose contact low for the pin/throw, preserve the existing gear and face, and leave the canvas and the other wrestler out of the image. The game composes those layers. Update `tools/check-roster-action-art.cjs` with the new playable identity.
