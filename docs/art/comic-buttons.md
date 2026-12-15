# Comic action thumbnails

Each WebP in `assets/comic-buttons/` is independently cropped. Changes to the caller, gear, booker or finish never change which generic move family is illustrated. The match still shows the actual wrestlers in the ring and VS plate. The live button title, cost and consequence remain the source of truth. Drawings are decorative and excluded from accessible button names.

- Match: hooked-leg pin, simple cover, lift, kick, forearm, stop, rope reach, tag, grip, defensive shell, regroup, referee reset, catching a breath, crowd work, collar-and-elbow lock-up, jumping side kick, timed double-team, selling a bump, birthday crowd, ring bell, camera positioning and the paper-hat spot. The snap suplex, sit-out powerbomb, flying crossbody and nearfall each have a dedicated panel.
- Crowd: open and contact clap frames, thumbs up, thumbs down, quiet guardrail. Reduced motion uses one still frame.
- Career: work, home mobility, gym weights, ring drill, recovery, promo, reel, tape, getting paid, booking, road trip, backstage, ring crew and merch.

Keep future frames bold at the actual button size. Draw the whole pose in a square first; fit it inside the card without zooming. Reuse by **action**, not opponent. Unmapped calls stay plain and keep the space for their text. Don’t reuse the crowd panel to fill a missing fallback. If a move changes with match context (such as a tag double-team versus a singles slam), pass the bout state to the art selection. Do not squeeze illustrations into the densest match grid or over the cost chips. Venue cards keep their specific location art when available.

## Review

`CHROMIUM=/path/to/chromium node tools/check-comic-hud.cjs` exercises the illustrated ring at PC sizes and checks the reduced-motion clap and damage HUD. `tools/check_week_group_fit.cjs` checks the weekly board fit; the existing phone assertion expecting three simultaneous visible prep buttons also fails on the parent, where the phone view paginates those actions.
