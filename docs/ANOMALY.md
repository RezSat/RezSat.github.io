# ANOMALY / 404 — Creative and engineering brief

## Assignment

Build the personal portfolio of Yehan Wasura (RezSat) as an explorable, cinematic underground research facility constructed around an impossible machine. It is an experience first, a portfolio second. The owner approved this direction after rejecting a conventional editorial landing page and a flat radial research atlas. Do not iterate on either rejected visual concept.

Repository: RezSat/RezSat.github.io. Production: https://rezsat.me, automatically deployed by Vercel from main. Original pre-redesign backup: old (f741682688f9cd685b98f905a6045dd36ecafc0c). Current starting revision: 2d07e5fe600154f45792dd8c8ed4dec72b1e1d21. Direct work on main is authorized by the owner, but only push coherent, tested increments. Inspect remote head before writing; do not rewrite history or move old. Preserve CNAME, existing public routes and factual portfolio content. The current atlas is not an approved visual design.

## Read the owner's engineering skills first

Read https://github.com/RezSat/agent-skills, its AGENTS.md and ENGINEERING_STANDARDS.md, especially skills/rezsat/engineering-style/SKILL.md and skills/rezsat/engineering-delivery/SKILL.md. Load the relevant language/framework and testing/review skills as applicable. If operating in supported Codex environment, follow capsule-workflow/SKILL.md after verifying its prerequisites. Do not apply Layro automatically to a non-React experience. Follow the owner's actual engineering style, natural commit messages and evidence-driven verification.

Inspect the existing pages, project repositories and public profiles. Existing résumé route and archive contain factual material. Do not invent awards, credentials, client details, performance numbers or research outcomes. Preserve privacy: no publishing phone, birth date, private client screenshots or unpublished research without explicit authorization.

## Creative direction — non-negotiable

Combine The Impossible Machine with The Anomaly:
- Monumental subterranean brutalist architecture, deep industrial containment chambers and catwalks. A suspended impossibly intricate machine is the visual centre, not a decorative background.
- Cinematic, photorealistic or physically credible materials: cast concrete, graphite, machined titanium, brushed steel, cable bundles, dark glass, worn metal, oil-darkened seams, small industrial markings, subtle particles and restrained warm amber lighting.
- Deliberate scale, depth, occlusion, atmospheric perspective, hard light and shadow, volumetric or convincingly approximated fog, controlled specular highlights. Art direction evokes the atmosphere of Control, Interstellar and Portal, not copies of their assets or locations.
- Sophisticated restrained in-world typography and instrumentation. No generic neon hacker UI, cute illustrations, cartoon geometry, low-poly toy forms, pixel art, ubiquitous card grids, split hero, sticky marketing navbar, rotating torus as the whole experience, or simplistic orbit/graph map.
- The machine has an uncanny layered architecture: concentric bearing assemblies, nested chambers, radially arranged mechanical modules, suspended fragments, asymmetric conduits, internal light, glimpses of impossible mathematical structures. Avoid generic kitbash clutter; every major shape needs intentional composition and scale.
- Original or properly licensed assets only. Reference images from the ChatGPT discussion are mood references, not files provided to Codex. Obtain/generate original concept imagery and scene geometry using available approved tools; record provenance. Never claim that an unavailable reference was faithfully reproduced.
- The page must look visually compelling in a still screenshot before adding motion. Do not hide low-quality art behind bloom, glitches, grain, excessive darkness or loading screens.

## Experience design

Arrival: visitors materialize at a catwalk or threshold looking into a vast chamber. The impossible machine dominates the composition; there is a clear visual focal point, scale cues and enough detail to reward examination. A short optional cinematic movement reveals spatial depth. No mandatory intro; immediately usable, skip accessible, reduced-motion respected. Name and role emerge as restrained diegetic text or an instrument readout, not a generic hero heading. Use a low-footprint navigation affordance, e.g. facility directory or key-operated map. Do not require memorizing controls.

The core is the spatial hub. Inspect physical points of interest to discover engineering records; intentional camera transitions reveal actual new environments instead of merely swapping a panel on the same background. No unrestricted FPS movement required. Design a guided exploration model that works on mouse, keyboard and touch. Provide direct links and a fast accessible linear index for anyone who wants the information rather than the experience.

World expansion:
| Environment | Actual content / interaction |
| --- | --- |
| The Core | Systems engineering, InMan native Rust v2, machine components and portfolio navigation |
| Compiler chamber | Ceylonicus/CeylonicusC bilingual language; source -> lexer -> AST -> LLVM IR -> executable, with grounded examples |
| Disassembly chamber | Reverse engineering interest, Executable Animator, byte entropy and histogram experiment; explode and inspect layered objects; no uploaded files or execution |
| Mathematical laboratory | Mathematishia Rust symbolic algebra, data science education and experiments; actual computational visualization where appropriate |
| Production facility | Saturday engineering; FlowerPark, Trinity Sports, Pablos private decision-support description, RezSat Tools (147 documented routes as in résumé) |
| Optical anomaly / atelier | Original creative coding, shader studies, OpenProcessing gallery, procedural phenomena |
| Archive | Published Medium research notes, résumé, education, contact, GitHub/Instagram/LinkedIn |

Use the public README sources to verify projects and claims: github.com/RezSat/InMan, /CeylonicusC, /Ceylonicus, /mathematishia, /executable-animator, /Data_Science__Machine_Learning-Projects, profile README at /RezSat. Additional links: https://medium.com/@RezSat, https://instagram.com/yehanwasura, https://tools.rezsat.me, https://flowerprk.com, https://trinitysports.lk. Verify specific article URLs before showing them.

## Phase 1 — ship the entrance, not a fake full world

Deliver a visually exceptional, functional entrance and core chamber first. Build one polished vertical slice: opening, inspect a machine component, show a real project record, return to the core, reach the existing accessible archive and routes. Include an engineering page describing only what is actually implemented. Do not invent six empty rooms, nonfunctional hotspots, pseudo-benchmarks, AI placeholder cards or a faux progress bar. Mark later rooms clearly as planned in the engineering documentation, not as dead interactions.

1. Inspect existing architecture, Vercel deployment and asset/toolchain availability. Keep static output compatible with Vercel. Establish a rollback ref if useful, in addition to old.
2. Create a visual exploration: original environment study and machine design, 2–3 alternate camera compositions; choose the strongest using real rendered screenshots. Store small reference/contact sheets outside the initial runtime path.
3. Implement a high-quality chamber with real spatial depth and cohesive materials. Prefer authored Blender/glTF geometry where procedural modeling falls short; procedural modules are encouraged where they actually look good. A 2.5D concept image may be used for a preview or honest fallback, not passed off as the complete 3D deliverable.
4. Implement working entry/skip, hotspot selection, real project content, back/return, accessible direct navigation, touch layout and no-WebGL fallback. Preserve /archive/, /lab/, /art/, /resume/ and public links.
5. Inspect actual screenshots, test journeys, profile, fix defects, commit and deploy. Do not stop at scaffolding. If missing art tools or GPU environment prevents visual verification, explain the blocker and deliver the best tested slice without claiming artistic completion.

## Technical direction — choose for the experience

The owner explicitly welcomes experimental stacks and real motion. Do not choose a framework out of fashion, and do not avoid an appropriate library just to minimize bundle size.

Suggested starting point: Vite + TypeScript + Three.js with static HTML entry and an independent semantic content layer. GSAP for camera/scene choreography and timelines; consider Anime.js for intricate DOM typography only if a separate library earns its cost. Use custom GLSL and procedural geometry for distinctive visual elements. Evaluate WebGPU only when it provides a measurable benefit; maintain a tested WebGL2 or static accessible fallback. Rust/WASM or workers for actual heavy computation, not a token gimmick. Profile JS alternatives before adding WASM. Evaluate available Blender tooling and offline asset baking, glTF/GLB compression (Meshopt or Draco where supported), KTX2/Basis compressed textures and LOD. Pin compatible package versions and document why.

Keep input, camera state, scene lifecycle, asset loading, quality selection and UI state cohesive and understandable. No unnecessary engine abstraction. Dispose of textures, geometries and listeners when leaving scenes. Handle device/context loss, failed imports/assets, network interruption and cancellation. Avoid decoding heavy content on the critical initial path. Preload only required entry assets; lazy-load secondary rooms when useful. Don't load third-party tracking. No autoplay audio; opt-in only. No remote user file processing.

## Performance and responsive acceptance

A visually complex game-like experience can be fast without being a zero-JS site. Optimize the actual user experience, not the benchmark at the cost of art.

- Aim for Lighthouse mobile/desktop performance 100 where feasible, report actual measurements and constraints instead of claiming a guaranteed score. Do not serve special content to Lighthouse, defer content merely to game metrics or fabricate numbers.
- Measure cold entry transfer size, JS parse/execute, LCP, CLS and interaction latency; use 2.5 s LCP, 0.1 CLS and 200 ms INP as good Core Web Vitals thresholds where measurable. Distinguish lab proxies from field metrics. Record browser/device, viewport, throttling, cache state, commit and run count.
- Target stable 60 fps on representative desktops and usable 30 fps minimum on representative midrange phones under the agreed quality tier; record frame-time percentiles and long tasks rather than marketing claims. Device classes are acceptance targets, not results. Measure draw calls, triangles, texture budgets and memory where observable.
- Adapt DPR, shadows, post-processing, LOD, texture resolution and particles to actual capability/frame time. Avoid continuously rendering idle or hidden tabs unnecessarily; preserve responsive controls. Desktop composition and mobile camera paths must be intentionally designed, not merely squeezed. Handle 320px portrait, landscape, tablet, desktop and ultrawide; avoid tiny targets and horizontal overflow.
- Use semantic HTML, visible focus, correct keyboard order, accessible text outside canvas, prefers-reduced-motion, no trapped focus, no hover-only access, direct project links and a useful no-JS/no-WebGL path.
- Establish an initial byte and frame budget from the actual art spike, document it, then enforce appropriate regressions. Do not promise an arbitrary tiny payload before asset quality is understood.

## Engineering showcase

Create /engineering/ as a first-class public case study. This is part of the portfolio, not a generic technology list. Include design/art provenance, real architecture diagram, renderer and camera state, scene/asset pipeline, progressive loading, quality tiers, shader/computational experiments, design decisions and rejected alternatives, actual benchmark methodology/results, screenshots and commit links. Explain what remains unimplemented. Link to source and the accessible index. No invented profiling or fake badges. Keep the engineering page accessible independent of the renderer.

## Release verification and handoff

Use actual npm/build/test commands for chosen stack. Add automated tests for navigation state, quality selection, loading/failure paths and existing byte-lab behavior where relevant. Use Playwright or equivalent to check Chromium desktop/mobile, keyboard/touch, deep links, skip, return, reduced motion and fallback; inspect screenshots, not just test exit codes. Run cross-browser checks when available. Run Lighthouse on real deployed build if available, repeat under documented conditions, and record measurements. Check Vercel deployment status and public URL. Do not claim 100/100 or universal device compatibility until measured.

Before pushing, review the actual diff against the starting revision, verify no unrelated work is overwritten and no secrets/private material included. Use descriptive commits per engineering-style. Owner authorizes main deployment but keep the old branch unchanged. Report exactly what was shipped, what was actually tested, results, changed architecture, known limitations and deployment commit.

The highest priority is a truly distinctive, visually convincing cinematic experience with working engineering underneath it. The first scene should be worth showing on its own.
