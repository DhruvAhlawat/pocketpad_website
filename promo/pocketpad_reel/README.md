# PocketPad ad

`deliver/pocketpad_ad_<9x16|16x9>.mp4` (31.5 s) and `deliver/pocketpad_short_<9x16|16x9>.mp4` (21.5 s). Direction and workflow: `DESIGN.md`. Source: `src/ad/` (timing in `time.ts`), music: `audio/ad_track.py`. Render: `bash tools/render_ad.sh`.

Earlier versions are in `deliver/previous/`; the rest of this file describes them.

# PocketPad demo reel

Social videos for PocketPad, 1920x1080 and 1080x1920 at 60 fps. App screens are the real app, rendered from its own widgets. Gameplay is real footage of the phone in hand.

## Versions (`deliver/pocketpad_<16x9|9x16>_<version>.mp4`)
| Version | Length | What it is |
| --- | --- | --- |
| `quick` | 16 s | Gameplay from the first frame, then the logo |
| `drop` | 22 s | "Need a controller?", Wi-Fi search, the tone drop lands on gameplay |
| `race` | 40 s | Full demo, opens on the racing footage |
| `rpg` | 40 s | Full demo, opens on the RPG footage |
| `friends`, `need`, `battery` | 40 s | Full demo with the drawn hooks |

The full demos all have an 8 s gameplay section (light turn, hard turns, RPG) before the logo.

## Change things
- Versions: `src/cuts.ts`. Gameplay shots, captions and framing: `src/footage.ts`. Timing: `src/timeline.ts` (120 BPM grid).
- Gameplay selects: edit `SELECTS` in `tools/make_selects.py`, then `python tools/make_selects.py <folder with the headset recordings>`. It writes `public/footage/*.mp4` (not in git).
- Music: `audio/score_<audio>.json`, one per structure.
- App screens: re-capture with `game_controller/test/screenshots/promo_reel_capture_test.dart` and `companion/pc_companion_ui/test/promo_dashboard_capture_test.dart` (`--dart-define=SCREENSHOT_DIR=<this>/public/app`), then `python tools/patch_captures.py public/app/remote/*.png`.

## Render
```bash
npm install                          # node_modules currently lives on D: via a junction
bash tools/render_all.sh             # everything, or: bash tools/render_all.sh quick drop
```
`npx remotion studio` to preview. `BRIEF.md` and `TREATMENT.md` describe the first version of the film.
