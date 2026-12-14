# Indie Heat: playtest handover

Start on `review/indie-heat-venue-art-promo`. This handover follows gameplay source `f2e516654130d6f695c12f06f740e6bca68e7938`. `main` and the distributed Windows EXE are still `88d7963`; the review fixes are not in that EXE.

**On the branch:** larger VS portraits and compact call cards; birthday and regular singles choices with clearer tradeoffs; a simple cover that protects an injured or gassed wrestler without changing the booked winner; the tag five-count; clearer quote-desk pay and canteen tickets; one optional Ternhaven drive ($5 per can on arrival, up to $25 or the fare paid). The highway/back-road split was dropped.

**Verified:** a browser run at `3745e26` reached “Your Own Show” through all eight chapters and reopened the completed save. Later focused checks passed for tired finishes, locked moves, and the latest drive payout, skip and reload. Those checks aren’t a fresh end-to-end playtest or a native Windows check of this branch.

**Review next, before adding features:**
1. Play from the opening without a guide; then play the birthday show, a regular singles match, and a tag match with both a fresh and a tired wrestler. Every choice should show its upside, cost and any condition before selection. Remove or rewrite options that are strictly worse or depend on hidden story knowledge.
2. Play and skip each minigame. Compare the advertised result with the receipt and the actual wallet/stats, including misses, ties where applicable, low money and a reload. Keep short games worth the interruption; don’t make them mandatory just to manufacture stakes.
3. Capture crowded screens on a Windows laptop at 100% and 125% scaling and on a small phone. Check fullscreen, portrait crops, colour contrast, long names and the last row of buttons. Keep required choices and Continue visible. Then test save/relaunch with a real Windows build.

Read `docs/MATCH-IMPACT.md` and `docs/MINIGAMES.md` for rules. Keep the booked winner, promotion order and career saves intact. Leave main and releases alone unless Andrew approves the exact candidate.
