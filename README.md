# ANOMALY / 404

Procedural containment chamber and personal engineering portfolio at https://rezsat.me. The initial vertical slice uses WebGL2, GLSL, generated geometry and camera interpolation; independently rendered WebP plates provide an interactive fallback. The linear portfolio is at /archive/ and the engineering record at /engineering/. The old branch preserves the original website.

Serve the repository root using `python -m http.server 8000`. No dependency install or build step is required for Vercel. Run `node --check chamber.mjs` and `node tests/verify.mjs`.

Offline rendering uses Node, Python, NumPy, Pillow and Mesa EGL/OpenGL ES 3. From the root, `node tools/extract-geometry.cjs '[0,3,17,0,5.35,-3]' 1.6` writes geometry and shader inputs to /tmp, then `python tools/render-plates.py entry '[0,3,17,0,5.35,-3]'` renders a 1280x800 plate. Append `-p` to the plate name and use aspect 0.5818181818 for 640x1100 portrait output. See poses in chamber.mjs for the remaining camera locations.

Verification: native EGL rendering and Chromium rendered-plate interactions were tested. Real browser GPU behavior, Lighthouse and device FPS remain unverified. See /engineering/ for details.
