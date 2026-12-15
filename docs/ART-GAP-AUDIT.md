# Story artwork: placeholder replacement

## Birthday booking

| Beat | Art in use |
| --- | --- |
| Pat, the Kestrel booker who passes your name on | `assets/story-cast/party-booker.webp` on the party call, in the booking inbox and for the existing Kestrel booker |
| Short local drive | `assets/moments/party-local-drive.webp` shows the ring on its trailer, still in town |
| Ring crew choice | `assets/moments/party-crew-choice.webp` shows the half-built ring and a worker walking away to take a call; option cards use separate lift/crew art |
| Regional travel | `assets/locations/off-ring/regional-road-dawn.webp` replaces the simple SVG road in scripted travel scenes, not the playable driving mini-game |

The earlier arrival illustration and the separate party-side, match and pack-down treatments remain. The local private party is connected to a show you've worked, not branded as a Kestrel hall show or a Ternhaven show. Ternhaven's later party is a separate offer.


## Story cast and locations

| Beat | Replacement |
| --- | --- |
| Country promoter | `assets/story-cast/country-promoter.webp`: weathered face, work cap and flannel for the hall's owner |
| Dennis Karp | `assets/story-cast/dennis-karp.webp`: the one-man show still wearing the referee shirt |
| Backyard raffle organiser | `assets/story-cast/raffle-organiser.webp`: a volunteer with the raffle tickets, not another anonymous promoter |
| Redgum's kitchen before doors | `assets/locations/off-ring/redgum-canteen-empty.webp`: the empty shed counter; the later crowd panel remains separate |
| Unnamed hall car park | `assets/locations/off-ring/quiet-hall-car-park.webp`: unbranded after-show exterior; authored locations keep their own backgrounds |
| Country ring inspection | `assets/locations/off-ring/country-ring-check.webp`: quiet, empty hall before doors; the live match arena is unchanged |

Named bookers carry the same portraits into dialogue and any matching contacts or inbox messages. The story still gates the notebook on actually meeting them. An unknown promoter stays unknown. The car-park painting does not replace Wattleford or the pack-down artwork.

## Move-card art

Nate's hip toss uses `assets/comic-buttons/nate-hip-toss.webp` in Bushido's Story bouts. It's the instant after Nate releases him, shown separately from the existing in-ring animation. No reuse for Merc or Circuit avatars. The match call and result are unchanged.

## Remaining

Generic or deliberately anonymous contacts still use the fallback. A broader sweep of late career and Circuit mode would be needed to check every variant; the assets here are tied to the specific audited beats.

## Late-career decision panels

| Beat | Illustration | When it appears |
| --- | --- | --- |
| Daybreak webseries | `daybreak-camera-terms.webp` | The camera operator sets her terms and the player decides who keeps the footage. |
| Charity card load-in | `daybreak-missing-lights.webp` | The half-built ring and missing light bar, before deciding how to respond. |
| Your own show | `your-show-budget.webp` | Working out the costs and deciding whether to run the card; not during the alternative ending. |
| One More Saturday | `one-more-saturday-offer.webp` | The last offer the player can act on, only if the date choice is still open. |

The panels describe what's on the table, not which option the player picks. Outcomes switch back to the relevant room, including when resumed from a save. Text, choices and money stay live and the underlying decisions are unchanged.

## Interstate decisions

| Beat | Illustration | When it appears |
| --- | --- | --- |
| The undercard | `interstate-undercard.webp` | Untied boots and an unused practice mat show that the crew aren't ready, without depicting the outcome. |
| Twelve minutes | `interstate-soundcheck.webp` | The next hall's sound desk puts the long entrance track beside the ten-minute match limit. The decision now stays in that hall instead of returning to the drive backdrop. |

Both choices keep their original consequences and switch from the setup art to the venue after the choice, including when reloading. `tools/check-interstate-art.cjs` covers each outcome at desktop and compact sizes.

The two setup illustrations have been superseded by `declan-undercard.webp` and `declan-soundcheck.webp`. Declan's face, purple lightning gear and right-arm tattoo match his existing ring appearance. He has a live nameplate on both panels. The original still lifes are not presented on these pages anymore.

### Cleric Declan's finished art set

The approved design is a heavyweight Black wrestler with half-tied shoulder-length locs, a close beard, red-and-black singlet, white collar tab and burgundy ring boots. The gold-edged entrance vestment only appears before the bell. The undercard panel shows his two unprepared cronies, sound check shows him defending his track, and the aisle panel shows the crowd losing interest. The entrance illustration is only on the accepted match branch and does not make the player sit through a simulated twelve minutes.

The match uses his own full-figure stance, strike, slam, downed art and cover, with a separate close-up when the interstate crowd actually boos him. The old purple wrestler remains available to Mick “The Rig” Doyle and other unrelated uses. Declan's original match rewards, booked finish and decisions were kept. `tools/check-declan-kit.cjs` exercises the art and actual match entry; `tools/check-interstate-art.cjs` covers both choices and save/resume at four window sizes.

The story now distinguishes Declan from the two wrestlers he brings: their six-hour drive earns respect, but the crew avoids training, setup and pack-down and races through finishers. Declan can pace a hold; he just won't do it until the player calls for it. The pack-down beat only follows the match when the player takes it.

At the interstate heat beat there are three distinct trade-offs. Working the hold gives a small Crowd/Trust gain without a bump; feeding the finisher gives the largest Trust gain, costs Stamina and Body, and cools the room; giving the audience space to boo raises Crowd most but costs Trust. The number previews come directly from the same resolver as the buttons. The front row's one-clap reaction is separate from Declan's affront at being booed, and neither changes the booked finish.

### Interstate pack-down payoff

The first hall’s undercard decision now returns after the tag match at the original drive-home step, before the following weekend’s Declan offer. Help before doors and the wrestler in jeans takes the other end of the board: no extra pack-down wear. Leave them to it and the crew leaves the boards behind: −2 Body at the end of the night. It costs −2 Body up front to help, while passing keeps that energy for the match. The unrelated second hall’s pack-down stays as written. Older saves without a recorded choice and players with an active ring medical restriction do not pick up a retroactive pack-down charge. No story step was inserted or reindexed.

### Ternhaven booking pitch

The first Ternhaven step replaces the original recap with a kitchen-table choice. Both pitches use the interstate tag footage, include a follow-up after silence, and offer flyer/ring work. Public promo builds Crowd Appeal (+2); a full private tape builds Reputation (+2) without drawing fans. Both lead to the same tag slot, preserve the $80 trip and $50-per-wrestler crew-work offer, and put the booker’s reply in the in-game inbox. The first visit and the existing tag-card payment are not duplicated. Later saves keep their existing story indexes and do not re-play the pitch.

### Bushido and Robby’s first tag

At the convention Robby watches Bushido’s singles match from the rail. No tag or partnership is awarded there. A player who skips the convention can still meet him at the one-off card. That card is a new, non-recurring Story venue before the Redgum camera test; it does not move any numbered story step or enter booking rotation. An older save past the camera test does not replay the origin.

Wade Kells promises fifty each, books himself opposite Mick “The Rig” Doyle in an hour-long hardcore main, and vanishes with the ring still up. Bushido laces Mick’s boots backstage. The first tag is playable with the existing tag rules, a refused run-through, crowd-led calls and no rehearsed double-team. The planned loss is still the planned loss. Match development stats remain, but there is no generic envelope from the organiser. Bushido and Robby return the borrowed ring to Marlowe, who watches their match back and asks for a singles tape. His later Framehouse booking references that handoff; the fresh route no longer repeats Mick’s boot-lacing scene. Injury stoppages retain the medical recap and send Robby and the crew to do the lifting.

### Marlowe’s playable Framehouse trial

If the player returned the borrowed ring, the first Framehouse card now plays as the promised four-minute singles trial rather than a narrated result. Its opening and stiff middle beat give real choices: give the camera a clear exchange, answer the hit and make the opponent less cooperative, or call it short and save wear. The booker asks for one readable exchange on tape without changing the booked loss. A usable clip reaches the existing reel editor; a clean finish with enough Crowd, Trust and camera coverage earns Marlowe’s existing longer-slot consideration. An outcome-specific review plays over the new tape-desk illustration. The original first-trip debit is charged once, and older saves can finish the former narrated route without replaying the new bout.

At the one-off show, Robby calls Bushido a pushover for lacing Mick’s boots and gets a direct answer. The hour-long hardcore main now has a dedicated illustrated exit beat: a child cries, families leave, and Wade and Mick keep working through their planned spots. The scene contrasts what they ignore with the way the player and Robby pay attention to the room. It does not add a playable hardcore match, another cost, or a change to the booked tag result.

Wade Kells now has a named Story portrait on the booking dialogue and a second, bloodied portrait when he tells the referee not to stop the main event. Both are the same muscular Māori wrestler with a carnival-clown look, orange-sashed singlet and white/blue greasepaint. Two illustrated match cutaways show Wade and Mick still working as the canvas bleeds red and the seats empty, then the existing walkout and abandoned pay table follow. These are story cutaways, not an additional playable bout. Wade never becomes a recurring booker and there is still no pay from the one-off.
