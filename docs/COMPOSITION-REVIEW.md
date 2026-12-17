# Comic composition review

This pass treats the reported frames as examples of problems shared across layouts. It changes presentation, not outcomes, saves or art identity.

| Screen family | Composition change |
| --- | --- |
| Front cover, character/name selection and utility dialogs | Cover/roster use framed art and separate title/action zones. Dialogs keep Close, Resume or Done in their own strip. |
| Chapter covers and Story dialogue | Establishing images have a place on the page. Dark lettering sits on opaque paper. Authored close-up/detail spreads keep their casts and existing art. |
| Story choices, results and epilogues | Choices have an independent, high-contrast panel; ending art and career summary share a spread with a separate Main menu action. |
| Month and week, bookings and receipts | Venue/weekly art no longer competes with action text; booking checkout and receipt Continue stay outside the part that may need scrolling. |
| Career notebook, injury map, messages and asset readers | Tabs and game controls are outside scrollable records; the inbox separates navigation and the message; Close stays accessible on poster reads. |
| Side activities | Common print frames for the reel, tape, merch, canteen and drive; controls have their own strip. |
| Ring, training and promos | Shared Story/Circuit layouts use shorter visual hierarchy and keep the match action and call controls in view. |
| Kayfabe | No preselected matchup; roster, continuous shared ring and fixed broadcast controls remain separate from the Story interface. |

## Release checks

- Browser tests use the actual game HTML, fixtures from the live renderers, and the shipped art. The screen inventory is not a full replay of every branching path.
- Assert that essential controls are in the viewport and not covered; inspect actual frames for clipping, decorative art leaking behind letters, low contrast, and empty space.
- Keep legitimately long material in its own reading pane (notebooks, full posters, detailed offers). Short core prompts, primary actions and the main game itself should not need page scrolling.
- On Windows manually verify fullscreen + windowed composition, a live controller, and different OS display-scale settings before replacing the playtest EXE.
