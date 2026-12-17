# PocketPad ad: direction and workflow

## Direction: "Face buttons"
- **Colour.** The four face buttons every PocketPad layout carries, in the app's own values: Y `#EBC933`, X `#2771ED`, B `#D53633`, A `#3FA945`. Each scene is flooded with one. Aurora violet and Golden Trim black appear only for those skins.
- **Type.** Archivo (the website's face) at its condensed black cut, fitted to the width of the frame. Headlines only, no small labels, no two-word fragments with full stops.
- **Grounds are flat.** No pattern behind a phone; the steering wheel behind the race is the one exception, because it turns with the real tilt.
- **Headlines stay one normal size** (no giant single-word frames; the owner rejected the "CONTROLLER" one).
- **Joins.** A button's colour floods the frame, the diagonal skin line, or a cut on the beat.
- **Recurring beat.** One layout per second and one skin per beat; ends in sixteen phones (one per 16th, one bar) whose four colours become the icon's four buttons.
- **Touches** are one plain dot. No cartoon hands (the owner found them cringey), no floating-sticks scene.
- **Footage.** The type, the panel and the wheel lean with the phone's measured roll (`tools/measure_tilt.py`).
- **Sound.** Drift phonk, 120 BPM, A minor (`audio/ad_track.py`). Pops are pitched, never clicks.

## Workflow
1. Diagnose what looks templated in the last cut.
2. Take colour, type and shapes from the product itself.
3. Style frames of every scene in both formats (`tools/stills.sh`) before animating. Critique, fix, repeat.
4. Time everything in `src/ad/time.ts`; picture and sound read the same frames.
5. Render, check strips at every join, then check audio lag, the silence before the drop and loudness.
6. Deliver with `tools/render_ad.sh`.

Skills used: video-director, video-shotcraft, remotion-*, cinetic, frontend-design.
