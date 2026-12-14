# Covers and kick-outs

Bushido, Merc and Robby each have their own low cover and shoulder-up pose. Their footwear and knees meet the same canvas plane as the person being pinned. The referee uses separate hand-up and hand-down illustrations at each count. The visiting wrestler's reusable cover is shot from behind so it doesn't give an unillustrated opponent a different face. A named opponent keeps their existing downed sprite through a near fall.

- **Actual pins:** The cover comes down before count one, holds through three, and clears before the result pose and bell. An extra slam still hits and settles before the referee starts. Wins and booked losses use the same count.
- **Near falls:** Timing inputs and their existing result are unchanged. At two, the pinned wrestler raises a shoulder and the cover breaks. There is no third slap and no bell. Untimed play still shows the two-count and release. The full frame stays readable in reduced motion without the toss-off or shoulder animation.
- **Tags:** The legal wrestler uses their own kit. The timer never changes which wrestler is legal, the booked result, or the save format.

Regression: `node tools/check-ring-cover-animations.cjs` with Chromium/Playwright.
