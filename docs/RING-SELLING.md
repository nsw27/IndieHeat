# Wrestling hit reactions

The ring's cosmetics follow resolved choices. A short hit can leave the wrestler planted and reeling; a forceful landing goes to the mat, then a one-knee recovery. That never changes the booked outcome, input window, wear or any count. The next call doesn't have to wait for a flourish.

- **Bushido and Merc:** each has a new standing recoil and one-knee recovery sprite, from a four-cell transparent atlas using their approved ring kit as reference. The player's alternate or Circuit look is not silently replaced by Bushido. Robby retains his dedicated down and get-up poses.
- **Featured opponents:** dedicated sells for Gabe, Shane, Leroy, Tex, Cleric Declan and Cal. The sprite picker resolves from the actual standing asset, not a name guessed from the match banner. These came from transparent pulp-comic atlases using the corresponding approved ready poses; Gabe kneels, Shane rocks back, Leroy folds up, Tex steadies his chest, Declan braces his feet and Cal catches himself.
- **Other opponents and training:** short reel, bigger stagger and planted rise use the legal wrestler's own sprite. Where there is an exact down pose it shows before the rise. Where there isn't, keep the wrestler on their feet and visibly off balance rather than borrowing another body.
- **Priority:** counts, injury signals, turn reveals and reduced-motion preferences take priority over supplemental reactions. Pause freezes scheduled beats; pending changes do not jump onto the next exchange.

Automated checks cover identity routing, the phase schedule and save-independent visuals. Windows fullscreen at both cameras and exact art registration on the live mat remain playtest checks.

## Expressive roster pass

Robby sells in exaggerated disbelief, Damian loses his swagger, Crimson plants his feet and grits his teeth, and Nate scrambles for his balance. These are distinct full-body reactions, not portrait crops; their gear is taken from the matching in-ring reference. Robby's standing sell also appears when he's the legal partner on a light hit, not when he's on the apron or taking a count. Damian's custom reaction is restricted to his billing because a Circuit entry shares the idle image. Captions, choices, costs, and results are unchanged.

Rocco Steel, Lucky Lachlan, Connor and Al “The Duke” Mercer now have distinct standing sales. When the booking uses a shared base sprite, the dedicated sell requires the named wrestler to be the one in the ring. Cutoffs after the opponents' tag don't inherit the opener's dedicated reaction.

Brayden “The Bull” Hart, The Accountant, Mister Clean and Mick “The Rig” Doyle each have a dedicated sell too. Their supplied ring kits are used as references, and alternate billings that reuse a base sprite retain their existing reaction unless they have their own verified art. Straight and curly quotes in a billed name both identify the same wrestler.

## Chop and grounded follow-up animation pass

- **Bushido's chop:** raised-hand wind-up, a separate contact cel, and an opponent reaction with a longer stun on a clean timing cue. Its crowd insert uses the same offline artwork resolver as the live sprites. A miss still plays the chop.
- **Lucky's chop:** Lucky's own high wind-up and open-hand contact cels run from the right corner. The legal wrestler keeps their own reaction. Other NPC strikes continue to use their own registered art.
- **Leg and elbow drops:** each has separate preparation, landing, and Bushido recovery cels. The opponent remains grounded until the landing/recovery sequence completes; they don't pop up into the move. Reduced motion shows a steady contact cel.
- **Grounded opponents:** Shane, Rocco, Cal, Gabe and Lucky each have matching mat and rise art for covered singles routes. Cal, Gabe and Lucky have newly drawn get-up cels. The hold is a single follow-up window, not a new match phase or a change to the booked result.

Run `node tools/check-ring-sprite-inventory.cjs` on a full checkout before packaging. It checks the live Bushido/Merc registrations, all registered NPC strike/slam/cover kits, dedicated sells, down/rise art, the original Circuit character kit and the three move cards. `check-grounded-drop-keyframes.cjs` verifies the three phases and the mat/ropes layer order; `check-named-recovery-cels.cjs` exercises Lucky's wind-up and the matched opponent recoveries. Inventory verifies registered files, not unique transition art for every alternate booking or wrestler.


## Billed wrestler identity pass

Dazza Blaze, Nico Voss and Brother Cade now have their own ring-ready, standing sell, grounded and pin-cover cels. Dialogue, the legal wrestler, and match replays use that same identity. The specific kits don't inherit another character’s signature attack merely because they previously shared their portrait.

The clean-grapple side panel also uses the legal opponent’s art; the fixed Mister Clean illustration remains limited to the authored Bushido/Mister Clean birthday match. Other alternate billings can still share intentionally unnamed roster art.

`check-distinct-billed-wrestlers.cjs` tests the shown cels and pin replays for all three names.
