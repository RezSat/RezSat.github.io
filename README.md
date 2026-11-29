# RezSat portfolio

Personal portfolio for Yehan Wasura, deployed at https://rezsat.me. The original site is preserved on the `old` branch.

## Development

Serve the repository root with any static HTTP server:

```sh
python -m http.server 8000
```

Open http://localhost:8000. No dependencies or build step are required. Vercel serves the root directly; GitHub Pages is also supported.

```sh
node tests/verify.mjs
```

Checks local page links, page structure, entropy fixtures and the 50 KiB gzipped homepage budget (HTML, CSS, wireframe and favicon). The byte lab is separate from the homepage and never sends files over the network. File reads are limited to 4 MiB. The creative coding gallery uses existing OpenProcessing thumbnails; live sketches are external.

## Release checks

- Run the static tests above.
- Open the home, résumé, art and lab pages on a 320 px viewport, tablet and desktop. Verify keyboard navigation, reduced motion, file input, empty file and oversized file.
- Measure the deployed home with Lighthouse mobile and desktop (three runs each). Aim for 100 in all four categories; record results, not promises. Use real device measurements for INP and field data when available.
- Confirm Vercel production deployment and canonical domain.

The résumé is HTML and print-friendly. It intentionally omits the phone number and date of birth from the supplied CV.
