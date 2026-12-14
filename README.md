# RezSat / Afterimage

[Desktop capture](docs/afterimage/desktop.webp) · [Phone capture](docs/afterimage/mobile.webp)

Yehan Wasura’s portfolio. One idea runs through the page. Look at the same information in a different form. The opening prints turn equations into a butterfly, a loop and a flower. The sound study maps bytes from the actual site to notes. The portfolio continues through programming languages, algebra, working software and writing.

## Run and test

Serve the repository root with `python -m http.server 8181`. No build step or runtime dependencies.

- `node tests/verify.mjs` checks local routes, anchors, print budgets and byte-lab fixtures.
- With Python Playwright and Chromium installed, run `python tests/browser.py` against that server. Set `CHROME` to a local Chromium executable if needed. The graphics test permits software WebGL for one test context only.
- `python tools/impressions.py` regenerates the six static WebPs with NumPy, SciPy and Pillow. It is an offline authoring tool. The local font subsets have their OFL licenses alongside them.

## Runtime limits

The initial HTML includes the full project index. Native anchors and disclosure controls work without scripting. No analytics, remote fonts or framework hydration. A local Chromium cold load with no HTTP compression measured about 154 KiB at 360 × 800 (2×) and 336 KiB at 1366 × 768 (1×), including fonts and the first print. Alternate prints load on selection. The flower and audio module load on intersection. The sound study opens an audio context only on Play and closes it on Stop, completion or page hide.

A pointer can activate a 240 × 240 shader patch. It targets at most about 30 draws per second, backs off after slow frames and stops 560 ms after input. Coarse pointers, data saver, low reported CPU or memory and denied WebGL use a tap magnifier instead. Reduced motion disables both effects and smooth scrolling. No animation loop runs at rest.

The captures and checks use Chromium emulation. Physical Realme C21 and Latitude 5400 frame pacing, battery draw and peak memory are unmeasured. Before release, check repeated print switches, rapid scrolling, backgrounding during audio and OS motion changes on both devices.

The previous ANOMALY home remains in Git history. Its engineering notes, archive, sketch gallery, byte lab and résumé routes remain intact.
