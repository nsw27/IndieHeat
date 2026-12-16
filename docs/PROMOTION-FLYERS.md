# Promotion flyers

These are diegetic layouts, deliberately less polished than the game UI. The approved in-game character art is composited rather than redrawn. The board's printed bookings and outcomes are not changed by these assets.

| Art file | Size | Design |
| --- | ---: | --- |
| `one-night-only.webp` | 820×1110 | Wade's oversized self-booking, neon lightning, an off-colour candid of Mick and two different-quality mini photos for Bushido and Robby. |
| `coastal-comeback.webp` | 1060×740 | The Ternhaven promoter fills roughly half the handbill. The actual visiting tag team is a pair of pasted-on, mismatched photos. He is advertised to speak, not promised a title match. |
| `redgum-shed-show.webp` | 740×1040 | Green scan lines, red/gold text, outsized regulars and the last-minute Bushido thumbnail. |
| `wal-hall-show.webp` | 680×960 | Cheap photocopy, double-rule type, Crimson Star dominates while Tex Wilde looks like a photo copied from a different print run. |
| `framehouse-live.webp` | 1170×620 | Low-budget online video banner with different colour and exposure either side, a cheap REC stamp and Marlowe in a small producer's credit. |

Game assets live under `assets/promotion-posters/`. Named promotions have optional flyers in the career Promotions guide, and Wade's flyer appears during the first-tag opening. The Bushido-branded stock is hidden when a career uses another name.

The print-texture stock was generated with the built-in ImageGen tool: a four-panel atlas of dingy halftone photocopy paper, tacky magenta lightning, yellow/cyan offset sunburst and green desktop-PDF scan lines, without lettering or figures. The lettering, names, crops and mismatched photo treatments were composited from the approved art; text and characters were not generated into the posters.

## Second run: let the regulars sell the cards

These five alternate handbills leave Bushido, Robby and the bookers off the art so the established roster gets real billing. Each is built from separate approved portraits; colour casts, print contrast, framing and crop are deliberately inconsistent.

- **Redgum / The Shed Regulars:** Rocco Steel, Lucky Lachlan and Brayden “The Bull” Hart.
- **Kestrel Youth Hall:** Gabe Ward, Damian and The Accountant.
- **Country Hall roadshow:** Al “The Duke” Mercer, Shane Danger and Mister Clean. Appears after the Duke's introduction.
- **Framehouse featured wrestlers:** Cal Mercer and Nate Vale.
- **Interstate:** Cleric Declan takes up most of the handbill and advertises his entrance. Appears only after his story introduction.

These are promotion samples, not guarantees about the next card or its booking order. They don't use the player-name gate.

## Poster as a story prop

The Redgum canteen scene now shows the misleading original flyer. At home, the player can see it again before deciding how to answer the fans. The chef option visibly edits the same composite and shows both the fan and Redgum's reactions. It earns one Crowd Appeal while costing one Redgum goodwill (within the existing caps); the plain apology does neither. The poster uses the current ring name, not fixed lettering baked into an image.

Ternhaven's authored comeback message can show its actual flyer as an optional attachment. It never appears before the booker replies and doesn't promise a match outside the existing offer. The stock Bushido flyer remains hidden for other ring names.

## Newspaper reveal

Wade's flyer, the Daily Chronicle, the Redgum original and chef edit, the revised Ternhaven card and Daybreak's changed bill now use a one-time newspaper spin. The animation enlarges the printed piece at screen centre and gives it a readable beat before returning to the normal page. It does not stop the story: a click or key dismisses it, and Escape dismisses the animation without opening Pause. The durable reveal flag is separate from any story reward.

Read full size reopens the actual art in a dismissible, keyboard-accessible viewer. Gallery and inbox art uses the same viewer; it spins on first enlargement only. Reduced motion skips the animation without skipping the art or the story. The layout and keyboard paths are covered by `tools/check-poster-reveals.cjs`.
