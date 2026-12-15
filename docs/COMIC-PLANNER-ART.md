# Comic planner art
The PC planner uses layered, full-colour scene illustrations with live character labels,
costs, bonuses and rules. The stats are live bars, not baked into the art. Short
windows still use the existing planner tabs and can open the same inbox and injury map.

## Production assets
`assets/comic-planner/` holds web-optimised illustrations for the seven routine actions
(office work, ring training, weights, at-home mobility, rehearsing timing, rest and
filming a promo), the birthday show ticket and a dark ink texture for the panel chrome.
The in-game portrait is the existing approved Bushido art. The engraved interface
symbols live in `comic-hud.js` as small, scalable, decorative vectors.

The new scenes were made with the built-in image generator using the supplied comics
mock-up for print treatment and the existing burgundy casual portrait for continuity.
Common direction: inked black lines, saturated local colours, crosshatching and
halftone, no baked typography, right-weighted action and a clean left for live copy.
Locations, ages and clothing were specified per scene. The CSS crop is independent of
the native asset so artwork does not dictate the card dimensions.

`tools/check-comic-planner.cjs` checks that each card loads distinct art, the career
meters remain on screen, and the trip percentage changes with the actual wallet.
