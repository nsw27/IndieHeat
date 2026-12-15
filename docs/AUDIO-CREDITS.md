# Indie Heat audio: sources and replacements

All recordings below are published as [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Credits are retained even though the source licenses do not require credit. These are locally bundled files, not streams. The existing synthesized stat cues, chant beats and other unmapped cues remain in the game.

| Game file | Source and author | Use |
| --- | --- | --- |
| `menu-rock.ogg` | [Rock Theme Song](https://opengameart.org/content/rock-theme-song), Umplix (`rock_theme_songloop.wav`) | Title/Circuit menu and driving arcade; use a smaller mix on the road. |
| `week-planner.ogg` | [Sherwood](https://opengameart.org/content/sherwood), Chris Murphy (zesona) | Weekly planner and booking board; no continuous score in the ring or over story dialogue. |
| `ui-tap.ogg`, `success.ogg`, `miss.ogg`, `count-in.ogg` | [Interface Sounds](https://kenney.nl/assets/interface-sounds), Kenney (`switch_004`, `confirmation_002`, `error_004`, `select_006`) | Navigation, locked moves, timed actions, lifts and other minigame feedback. |
| `bell.ogg`, `strike.ogg`, `canvas.ogg`, `pin-slap.ogg`, `rope-grab.ogg` | [Impact Sounds](https://kenney.nl/assets/impact-sounds), Kenney (`impactBell_heavy_002`, `impactSoft_medium_001`, `impactWood_heavy_001`, `impactWood_light_003`, `impactSoft_heavy_003`) | Open/finish bells, contact and canvas bumps, the referee's count and rope breaks. |
| `crowd-pop.ogg` | [Applause in a large hall or church](https://opengameart.org/content/applause-in-a-large-hall-or-church), eXpl0it3r | Brief applause for big moments. |

The sounds have been excerpted/trimmed, faded where needed and encoded as Ogg Opus. The music uses the supplied loops with no extra silence added. SFX volume and repeat pacing live in `game-audio.js`; match and minigame cue timestamps remain tied to the existing contact/press events, not to music.

To replace a sound or track, swap the same named file inside `assets/audio/` (Ogg Opus or Vorbis), and update its credit above. OR update the filenames and levels in `game-audio.js`. The offline packager embeds the audio from this directory into the same single HTML included in the Windows EXE; no internet or extra loose files are needed. **Sound** mutes both effects and music. **Music** is separate, on the main menu and under Pause / Save. The two settings are saved independently. Music starts after the first player input, not automatically before the browser allows it.
