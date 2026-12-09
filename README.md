# Indie Heat

An indie wrestling career game about putting a match together, getting paid and deciding which calls are worth the price.

## Play in a browser

Open the standalone `IndieHeat.html` in a browser. From a source checkout, open `index.html` with `bout.js` and the `assets` directory beside it. Continue resumes the last decision or payoff.

The training drill introduces listening to your opponent. On show night, agree on a plan or check the ring, then read their cues and save enough stamina for the finish. Backstage, decide how to approach the promoter about your envelope. Keep an eye on fuel costs when taking bookings.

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
