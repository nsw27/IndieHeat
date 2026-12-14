# Combined Windows playtest candidate

This candidate imports Claude's three commits through `0bc97d09aab4172f34fcc6ca981b32e32884bc98` (choice clarity and harder minigames) and carries the ring-verification work from `83008e26acfa1a130077fe3998d269c327bc1fbb` (the timing window and trailer progress). It does not replace main or the previous Windows baseline.

The integration fixes short-screen clipping in later match calls, uses two full-width calls per page on small phones, and rejects promo answers submitted after the clock expires. Rope, lift, chain, and pack-down checks now follow the actual cues. Required actions, payouts, costs and the booked finish have not been changed by the layout pass. No double-duty minigame.

The focused playtest covers late booking confirmations; crowded matches at 1024×576, 390×844 and 360×640; the birthday, singles and tag flows; win, failure and skip payouts; and browser save/reload. Older failures noted in Claude's handover are not a claim that the whole repository suite is green. Test native Windows fullscreen, 100% and 125% scaling, and save/exit/relaunch on a real PC before promoting a baseline. Do not start paid CI or publish a release without separate approval.
