# Indie Heat: visual coverage for the next playtest

## What is ready, and what is not

The main story has enough distinct art to run a visual playtest now. The remaining work is not writing more chapters or illustrating every line. It's making sure the important scene changes read visually, the recurring wrestlers look like themselves, and a booked loss or a winning cover doesn't swap in someone else's body.

This is a source/artwork audit, not a full-campaign playthrough or native Windows sign-off. A registered illustration may be conditional or shared; the scene count is not a claim that all routes were played.

| Scope | Verified inventory |
| --- | --- |
| Story | 8 chapters / 39 source scene blocks; 66 registered special-moment illustrations in addition to venue backgrounds, portraits and the ring renderer. |
| Match art | 14 wrestler-specific strike/slam/cover families, plus 29 distinct downed-pose keys. A family uses the standing-art identity instead of trusting the match label. |
| Circuit | 14 prebuilt playable wrestlers, excluding the custom starter option. Bushido and Merc use their own player art pipelines; the numbers above are not a per-wrestler list of every special player pose. |
| Visual verification | Gabe’s story decision and ring presentation, including his counted cover; both short desktop sizes. Asset audit checks the registered files are present. |

## What got fixed here

**Gabe Ward** is one of the first named opponents the player can remember, but the debut used the same face, body and pin art as Brayden. Gabe now has his own grounded stance, strike, slam, downed pose and cover in navy-and-cream gear, plus a side-door panel showing the veteran who won't call the match in advance. The original “Match plan” choices, booked loss and save positions are intact.

## Remaining priority, in order

1. **Dazza Blaze**: a repeat opponent and rematch hook, but his standing art, strike/slam, and pin all currently resolve to Damian’s kit. Separate him first. *Jet Palmer* and *Dean Crowe* also share that base art. For a brief guest like Dean, a distinct dialogue portrait is enough unless he gets a playable match.
2. **Nico Voss, The Big Fella, Brother Cade**: Nico and The Big Fella still share the Brayden kit; Brother Cade uses The Accountant’s. For a speaking-only appearance, make a unique portrait or a shared scene panel; build a full pose set only if they wrestle on screen. Mick already has the one-off boot-lacing panel, but his reusable portrait/stance still falls back to a stock figure.
3. **The Kick / immediate aftermath**, then **Ternhaven’s training before doors**: the first still leans on the generic show backdrop during the injury turning point; the second has strong character choices without its own teaching/coach payoff image. Prioritise showing the moments that change a relationship or a player restriction. Quiet connective dialogue can keep using the relevant room.
4. **End-to-end short-window review**: full runs of original/legacy routes and promotions at real Windows scaling. The routes most likely to surface a mismatch are a last-minute Kestrel slot, the first tag into Framehouse, Ternhaven's split, and the promote/keep-wrestling endings.

Bushido, Merc, Robby and Crimson already have distinct presentation systems. The shortage there is consistency and context, not a lack of pictures. For opponents with bespoke introductions or decisive moments, check that the VS face, action cut-outs and eventual cover tell the same story.

Reproduce the inventory with `CHROMIUM=/path/to/chromium node tools/audit-story-art-coverage.cjs`. The script enumerates the registered Story plates, checks the runtime art lookups for 23 named Story wrestlers, inventories Circuit and validates referenced files rather than counting unused files in the art directory.
