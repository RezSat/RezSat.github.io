# RezSat portfolio

A spatial engineering archive at https://rezsat.me. The homepage is a navigable map of eight research and project nodes, with a linear index at /archive/. Native HTML, CSS and a small enhancement module; every record is readable without JavaScript. The original site is preserved on the old branch.

Serve the repository root with `python -m http.server 8000`. Run `node tests/verify.mjs` for static links, structure, byte lab fixtures and the compressed homepage budget. No build or install step.

Before claiming performance or responsiveness, measure the deployed site with Lighthouse and inspect actual mobile and desktop browser layouts. The byte lab analyzes local files up to 4 MiB. The art gallery links to OpenProcessing.
