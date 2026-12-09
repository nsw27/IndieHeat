# Indie Heat

An indie wrestling career game about putting a match together, getting paid and deciding which calls are worth the price.

## Play in a browser

Open the standalone `IndieHeat.html` in a browser. From a source checkout, open `index.html` with `bout.js` and the `assets` directory beside it. Continue resumes the last decision or payoff.

Work the match the room needs. A caretaker might need the ring down before curfew, a camera operator might need the comeback in a lit corner, or a home crowd might need somebody to boo. Check fuel costs before you book. Use free weeknights to rehearse an exchange, recover from the first knock, or bring fans in with a promo. Prep carries to the next show you work that month. A backstage offer can change your cash or reputation today and come back as a different decision next week. The booking board shows which bookers called back and what they offered. Later cards mix short slots, featured bouts with a near fall, and bouts that can go to a time-limit draw. Backstage deals can put you on one of those cards or pair you with a rookie who needs you to call the match. When you start teaming with Johnny, work the corner, keep track of who’s legal and decide whose stamina you’ll spend getting to the finish. If a promoter still owes you, you can chase the old envelope at a show or spend a weeknight trying to collect it.

## Play on Windows

Open `IndieHeat-Windows-x64.exe`. The portable executable contains Electron, the game and its artwork.

## Build from source

Install the npm dependencies and Pillow for Python 3. Run the desktop development app with `npm start`. Build the offline HTML and portable Windows executable with the following commands.

```bash
npm install
npm run build:html
npm run build:windows
```

## Portraits

`PLAYER_ART` and `CAST_ART` in `index.html` map contexts and moods to PNGs under `assets/`. Characters awaiting supplied art use the existing drawn portraits.
