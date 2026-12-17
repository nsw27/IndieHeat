# Controller play
Standard-mapped controllers use the same actions as mouse and keyboard. Press any mapped control to show controller focus. A mouse click or a keyboard press returns to the regular presentation.
 
- D-pad or left stick: focus a tile or button.
- A / Cross: choose or confirm. In timed sequences it responds to the press, not release.
- LB/RB / L1/R1: browse move cards. A / Cross commits the focused move.
- B / Circle: back or close the current overlay.
- Menu / Options: open Pause/Save during play, or apply the current text field.
- To enter a name, highlight the field and press A / Cross. Move around the on-screen keyboard with the D-pad or stick. X / Square deletes; choose Done to apply, or Cancel to discard.

Save import still uses the Windows/browser file picker, which may need another input device. Standard mapping and focus behavior can be tested in Chromium with `CHROMIUM=/path/to/chromium node tools/check-controller-pc.cjs` (requires Playwright). Set `GAME_URL` to test the packaged offline HTML. This is a simulation of controller input, not a physical Windows-controller test.
