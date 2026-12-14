# Yehan Wasura / RezSat

Static portfolio for rezsat.me. The homepage scrolls through six projects. The Work index provides direct links to each project. The prior archive, byte lab, creative coding gallery and résumé remain accessible.

## Edit and test

- Edit project records and shared HTML in `engine/build.py`, then run `python engine/build.py` from this directory. Commit the generated HTML and sitemap with the source. Hosting serves the committed files directly.
- Run `node tests/verify.mjs` for route, asset and byte-analysis checks.
- Serve the repository with `python -m http.server 8181`. Run `python tests/browser.py` using Python Playwright with Chromium. Set CHROME to an executable path if needed.

## Rendering

`engine/field.js` builds an indexed parametric surface in WebGL. The vertex shader samples each curve to calculate its frame and normals. Scroll position controls the surface, depth and disassembly. Scroll speed controls streak length. A p5.js canvas renders particles and a ribbon fallback. Drag to rotate, tap the model to split it, or swipe horizontally to change chapters. Motion stops offscreen and in background tabs. Reduced motion starts paused.

The local vendor files in v/ are p5.js 1.11.11, GSAP 3.13.0, Anime.js 3.2.2 and Manrope Latin variable. See the corresponding license files and GSAP header. The WebP previews are stills of the shader. The audio example uses the previous design's samples from print/.

## Mobile and sound

Touch devices use a smaller mesh and a requestAnimationFrame canvas loop capped near 30 Hz. Desktop loads p5.js dynamically. The wave button starts an original Web Audio score on demand. Each chapter selects a chord and schedules a bell with slightly detuned overtones. Audio is opt-in per document and suspends in the background. The Studio navigation link opens the Saturday co-founder page.

## Background and interactive artwork

The left edge and footer use runtime-generated turbulence advected down the fall and right across the molten pool. The canvases paint below all page content. About projects and lights the MediaPipe canonical face mesh (see engine/geometry-license.txt). Contact draws animated, curled petal filaments. Both react to pointer input and respect reduced motion.
