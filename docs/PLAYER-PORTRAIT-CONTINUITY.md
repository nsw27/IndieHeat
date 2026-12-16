# Bushido’s portraits and wardrobe

The sidebar shows what Andrew is wearing at that point in the story, not what he wore in the last scene or what the venue normally hosts. In-match character art, the booked finish, the player's name and save format are unchanged.

| Context | Sidebar wardrobe |
| --- | --- |
| Office and office lunch break | Approved navy suit and red tie |
| Home, planner, travel, fuel stop, crew work, hall entry, borrowed ring return and physio | Approved casual burgundy tee and denim portrait |
| Wrestling drills and drill results | Charcoal training tank and blue shorts, without a dumbbell |
| Active weights session | Same gym kit, visibly lifting; use the neutral exercise portrait if the set was called off |
| Redgum counter and canteen receipt | Sleeveless black shirt, kitchen apron and blue headband from the canteen illustration |
| Dressing room, curtain, and actual match prep | Blue ring gear, headband, intact black pads and gloves; a quiet pre-bell gesture |
| Live match, in-gear promo/photo and post-match reactions | Approved ring lineup and scene-specific recap portrait; Merc and Robby keep their own identities when they should be visible |

The four new transparent cutouts were created with the built-in image tool using existing Bushido art to anchor his wavy chestnut hair, beard, facial structure and illustration style. Wardrobe briefs: **redgum-counter**: match the existing canteen panel, apron over a black sleeveless shirt. **between-drills**: charcoal tank and blue shorts, listening with a relaxed hand at the hip, no props. **weights-session**: the same gym kit while checking a dumbbell curl. **before-the-bell**: glance toward the curtain while adjusting a glove, blue ring gear. All four use the anatomical left samurai sleeve and the anatomical right skull/heart group. Don't horizontally flip them to turn a pose around.

Run `node tools/check-player-wardrobe.cjs` with Playwright available to exercise the profile transitions. It checks decoded assets at 1366×768, 1024×576 and 390×844, including work → planner, prep → ring, birthday travel → crew → in-gear photos, canteen → receipt, drill results and masked billing. `python tools/frame_portraits.py` measures the transparent artwork for its in-game frame.
