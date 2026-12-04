# PocketPad app icon

The PocketPad app icon (adopted 2026-12-04): a charcoal gamepad on green above, and a green keyboard and white cursor on a charcoal band below.

Colours: green `#1CD760`, charcoal `#111215`, white `#FFFFFF`. The split between green and charcoal sits at 65/108 of the height.

| File | Use it for |
|---|---|
| `pocketpad_icon.svg` | Master artwork, square and full-bleed (no rounded corners). Edit or export from this. |
| `pocketpad_icon_1024.png`, `_512`, `_192`, `_180`, `_64`, `_48`, `_32` | Square, full-bleed PNGs. Use them for store listings (Play 512, App Store 1024), favicons and web manifests. |
| `pocketpad_icon_rounded.svg`, `pocketpad_icon_rounded_1024.png` | The icon with iOS-style rounded corners and transparent outside. Use it in videos, slides, web cards and anywhere the icon appears as an object. |
| `pocketpad_icon_marks.svg`, `pocketpad_icon_marks_1024.png` | Only the gamepad, keyboard and cursor on a transparent background, at their icon positions. Use it to animate the parts or put them over another background. |
| `pocketpad_icon_macos.svg`, `pocketpad_icon_macos_1024.png` | macOS app icon on Apple's template: an 824 px rounded tile with a soft shadow, centred on a transparent 1024 canvas. |
| `pocketpad_social_1200x630.png` (`.html` is its source) | Social share image (og:image / twitter:image) for the website. |
| `android_adaptive_background.*`, `android_adaptive_foreground.*` | The Android adaptive icon layers (108 dp canvas, marks scaled to fit the 66 dp safe circle). |

The app's launcher icons are generated from copies in `game_controller/assets/icons/app_icon*.png` with `dart run flutter_launcher_icons`.

Do not redraw or recolour the icon. Take it from these files.
