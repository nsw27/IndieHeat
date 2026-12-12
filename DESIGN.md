# Indie Heat — Visual Design Rules

Read this before changing anything that is drawn on screen. These rules exist because past layout passes kept stacking one-off fixes on top of each other (the inline `<style>` in `index.html` has the same selectors overridden three or four times). Follow the rules, use the tokens, and put new visual rules in `ui.css`.

## 1. Where styles go

- **`ui.css` is the design layer.** It loads after the inline `<style>` in `index.html` and holds the tokens (spacing, type, colour, shape) and the composition rules for each screen. The HTML build inlines it.
- **Do not add another block of overrides to the bottom of the inline `<style>`.** If a rule there is wrong, fix or delete that rule, or override it once in `ui.css` with a comment that says why.
- Use the tokens. No new raw hex colours, pixel gaps, radii or shadows unless you add them as a token first.
  - Spacing: `--sp-1` 4px … `--sp-7` 48px.
  - Type: `--fs-xs` 12 · `--fs-sm` 14 · `--fs-md` 16 · `--fs-lg` 19 · `--fs-xl` 24 · `--fs-2xl` 32 · `--fs-display`.
  - Colour: `--c-ground`, `--c-scrim`, `--c-edge` (the poster frame colour), `--c-accent` (logo orange), `--c-hot` (damage, danger), `--c-ink`, `--c-ink-2`, `--c-ink-3`.
  - Shape: `--r-sm` 3px for frames and buttons, `--r-md` 6px only for small chips. `--shadow-hard` (comic offset) for anything you click or read; `--shadow-soft` only to lift a panel off a painting.

## 2. Composition: the painting is the stage

Every story screen has three layers. Keep them in this order of importance.

1. **The scene painting** (full screen background). It carries the place, the time and the mood.
2. **The people**: the player portrait on the left, the person they talk to on the right.
3. **The words**: the dialogue box at the bottom, with the location caption riding on top of it.

Rules that follow from that:

- **The dialogue box is as tall as its text.** It sits at the bottom of the middle column. It must never stretch to fill the screen: an empty dark slab over the painting is the most common failure. Text gets about four lines of reserved room so the box does not jump as it types.
- **Never put a panel over the middle of a painting.** Painted moments put their subject in the centre. Titles and cards go in the lower third, aligned left (see the chapter card).
- **Text on a painting needs a scrim.** Put location names, captions and labels on a dark gradient (`--c-scrim` fading to transparent), never straight onto the art. Small coloured text on a busy painting is unreadable.
- **One focal point per screen.** If a new element competes with the portrait or the dialogue, make it smaller or quieter, not brighter.
- **Effects are seasoning.** Grain, haze, light beams, shakes and glows are already in place. Do not add new ones to fix a layout that looks flat; fix the spacing and hierarchy instead.

## 3. Portraits and art framing

- Portrait art is a cut-out PNG with transparency. **Run `python3 tools/frame_portraits.py` after adding or changing portrait art.** It measures the figure in each image and writes `portrait-frames.js`.
- The game frames each portrait from that measurement (`frameArt` in `index.html`, section 1 of `ui.css`): the figure is scaled by its own height and pinned by the top of the head, so every character's face is the same size at the same eye line. `--frame-zoom` controls the shot: 1.65 is a waist-up medium shot for dialogue cards, 1.25 shows more body for the short desk cards.
- **Do not set `object-position` or `transform: scale()` on a portrait to fix one image.** If one image frames badly, the art needs trimming, or the measured box is wrong. Re-run the tool.
- Scene paintings (`assets/moments/`) are full-bleed with `object-fit: cover`. When you add one, check where its subject is, and keep UI out of that area.
- Player always on the left, facing right. Anyone they talk to on the right (cards flip with `.flip`).

## 4. Buttons and choices

- **All story choices look the same.** Colour must not hint that one option is better (the game never reveals what a choice does). Do not colour choices by position.
- Colour carries meaning only where the meaning is real: weeknight activity cards are coloured by kind (gym, rest, work, promo), stat bars by stat.
- One primary action per screen in the light `Continue` style. Everything else is secondary.
- Minimum height 44px, visible focus ring, hard comic shadow, `--r-sm` corners.

## 5. Type

- Display and labels: Barlow Condensed, uppercase, tracked. Body and dialogue: Atkinson Hyperlegible Next, sentence case.
- Dialogue 20px at desktop, line length capped at about 68 characters.
- Nothing below 12px. Hints and labels use `--c-ink-3`, not a dimmer red or grey of their own.

## 6. Checking your work

- Look at the screen at 1366×768, 1920×1080 and a phone (390×844) before you call it done.
- Check a narration line, a two-person conversation, a choice screen, the booking board, a weeknight, a match and the chapter card.
- Ask: can I see the painting? Are both faces clear and the same size? Is any box bigger than what's in it? Does anything overlap the art's subject?
