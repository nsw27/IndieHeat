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
