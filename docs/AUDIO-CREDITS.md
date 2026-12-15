# Indie Heat audio: sources and replacements

The original recordings in the first table are published as [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Credits are retained even though the source licenses do not require credit. These are locally bundled files, not streams. The existing synthesized stat cues, chant beats and other unmapped cues remain in the game.

| Game file | Source and author | Use |
| --- | --- | --- |
| `menu-rock.ogg` | [Rock Theme Song](https://opengameart.org/content/rock-theme-song), Umplix (`rock_theme_songloop.wav`) | Title/Circuit menu and driving arcade; use a smaller mix on the road. |
| `week-planner.ogg` | [Sherwood](https://opengameart.org/content/sherwood), Chris Murphy (zesona) | Weekly planner and booking board; no continuous score in the ring or over story dialogue. |
| `ui-tap.ogg`, `success.ogg`, `miss.ogg`, `count-in.ogg` | [Interface Sounds](https://kenney.nl/assets/interface-sounds), Kenney (`switch_004`, `confirmation_002`, `error_004`, `select_006`) | Navigation, locked moves, timed actions, lifts and other minigame feedback. |
| `bell.ogg`, `strike.ogg`, `canvas.ogg`, `pin-slap.ogg`, `rope-grab.ogg` | [Impact Sounds](https://kenney.nl/assets/impact-sounds), Kenney (`impactBell_heavy_002`, `impactSoft_medium_001`, `impactWood_heavy_001`, `impactWood_light_003`, `impactSoft_heavy_003`) | Open/finish bells, contact and canvas bumps, the referee's count and rope breaks. |
| `crowd-pop.ogg` | [Applause in a large hall or church](https://opengameart.org/content/applause-in-a-large-hall-or-church), eXpl0it3r | Brief applause for big moments. |

The sounds have been excerpted/trimmed, faded where needed and encoded as Ogg Opus. The music uses the supplied loops with no extra silence added. SFX volume and repeat pacing live in `game-audio.js`; match and minigame cue timestamps remain tied to the existing contact/press events, not to music.

To replace a sound or track, swap the same named file inside `assets/audio/` (Ogg Opus or Vorbis), and update its credit above. OR update the filenames and levels in `game-audio.js`. The offline packager embeds the audio from this directory into the same single HTML included in the Windows EXE; no internet or extra loose files are needed. **Sound** mutes both effects and music. **Music** is separate, on the main menu and under Pause / Save. The two settings are saved independently. Music starts after the first player input, not automatically before the browser allows it.

## Ring recordings supplied by Andrew Thatcher

These edits replace the corresponding stock cues in the private playtest. The
Kenney originals stay available in the source tree; the table above refers to
those originals. The supplied archives did not include license records. Keep
these source filenames to check the original terms before a public release.

| New local file | Supplied recording | Use |
| --- | --- | --- |
| `ring-opening.ogg`, `ring-finish.ogg` | Dragon Studio, `dragon-studio-ding-ding-631454.mp3` | One hit for opening, double ring at the finish. |
| `ring-punch.ogg` | Dragon Studio, `dragon-studio-hard-punch-sfx-515251.mp3` | Strikes, with restrained pitch changes for kicks and clotheslines. |
| `ring-heavy-bump.ogg` | Playzz, `playzz-thud-491559.mp3` | Heavy canvas landings; trim the silent lead. The second supplied thud has the same transient and is not doubled up. |
| `ring-mat-bump.ogg` | `u_x83es4hhhd-tabble-slamhit-498921.mp3` | Short, quieter bump for routine mat contact. |
| `ringside-rise.ogg` | `31736081-crowd-noise-friday-night-in-july-375091.mp3` | Brief, softer rise on a building crowd. |
| `ringside-roar.ogg` | `31736081-crowd-noise-sports-375087.mp3` | A bigger recorded crowd during hot exchanges or a finish. |

Timing cues, the referee's distinct hand slaps, boos and the separate story
applause stay in place. The crowd recordings are short reactions, not loops.
