# Combat poses

The match loads independent transparent WebPs for Bushido and Merc: a planted guard, body-slam release, clothesline, and two-foot dropkick. Bushido also has a jumping side kick with the spare leg tucked. Merc’s big boot is one leg up and the other planted. Art is resolved by active gear and the landed move; it is never substituted onto Robby when he’s legal.

- Bushido’s existing Body-gated comeback is now shown as the jumping side kick. Its Stamina, Crowd and injury conditions are unchanged.
- Merc’s heel cutoff and visible cheap shot use the big boot. The later cutoff uses his clothesline. Merc can choose a body slam during his heat if he has 3 Stamina, 2 Trust and can lift safely; it costs one Body wear and leaves his opponent the booked finish.
- During a successful lift, the opponent’s own cut-out becomes a brief blurred color trail. The sharp downed sprite replaces it at canvas contact. If a cut-out isn’t available, a softened silhouette remains as fallback. Failed lifts don’t show a completed slam. Reduced-motion players get the grounded result without the animated insert.

Run `node tools/check-combat-poses.cjs` with Chromium/Playwright. The fully bundled QA preview must include the new WebPs if using a custom `GAME_URL`.
