# Indie Heat

An indie wrestling career game about putting a match together, getting paid and deciding which calls are worth the price.

## Play in a browser

Open the standalone `IndieHeat.html` in a browser. From a source checkout, open `index.html` with `bout.js` and the `assets` directory beside it. Continue resumes the last decision or payoff.

Choose **The Circuit** for a three-month run starting with ring gear and match footage. Work at least four shows in three venues, cover the bills and finish with Body at 35 or higher. The Circuit has its own save and can be resumed through the title menu or transferred through **Save files**.

Work the match the room needs. A caretaker might need the ring down before curfew, a camera operator might need the comeback in a lit corner, or a home crowd might need somebody to boo. Check fuel costs before you book. Use free weeknights to rehearse an exchange, recover from the first knock, or bring fans in with a promo. Prep carries to the next show you work that month. A backstage offer can change your cash or reputation today and come back as a different decision next week. The booking board shows which bookers called back and what they offered. Later cards mix short slots, featured bouts with a near fall, and bouts that can go to a time-limit draw. Backstage deals can put you on one of those cards or pair you with a rookie who needs you to call the match. When you start teaming with Johnny, work the corner, keep track of who’s legal and decide whose stamina you’ll spend getting to the finish. If a promoter still owes you, you can chase the old envelope at a show or spend a weeknight trying to collect it.

## Play on Windows

Open `IndieHeat-Windows-x64.exe`. The portable executable contains the game and artwork and can run offline. Use **F11** or **Alt+Enter** to switch between fullscreen and windowed mode. The game remembers its window settings between launches.

To move a career from the HTML playtest, open **Save files** on its title screen or **Download save** in the career notebook. Then use **Save files** on the Windows title screen and select the downloaded JSON. The game asks you to apply the file before it replaces the local career.

## Build from source

Install the npm dependencies and Pillow for Python 3. Run the desktop development app with `npm start`. Build the offline HTML and portable Windows executable with the following commands.

```bash
npm ci
npm run build:html
npm run build:windows
```

The Windows build writes the portable executable to `dist/windows/IndieHeat-Windows-x64.exe`.

## Portraits

`PLAYER_ART` and `CAST_ART` in `index.html` map contexts and moods to PNGs under `assets/`. Characters awaiting supplied art use the existing drawn portraits. After adding or changing portrait art, run `python3 tools/frame_portraits.py` so the game can frame the new figure. Visual rules are in `DESIGN.md` and `ui.css`.
