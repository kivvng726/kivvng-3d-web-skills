---
name: 3d-art-direction-workflow
description: Art-direction-first workflow for building a stylized, interactive 3D website (Three.js, React Three Fiber, or any WebGL stack) with an AI agent. Covers reference gathering and keyword expansion, choosing an asset strategy (procedural code vs AI-generated vs downloaded models), procedural modeling with clean pivots, a per-subject degree-of-freedom audit, and a `/?debug` live tuning panel whose values are exported back into config. Use when starting or reworking a 3D hero, portfolio, product showcase, or experimental WebGL page where the look and the interaction feel have to be decided by a human eye. Works for any centerpiece subject (machine, product, character, architecture, abstract form).
---

# 3D Art Direction Workflow

The human is the art director. The agent builds systems the director can see and tune; it does not argue about adjectives. "Make it more premium" in chat is a sign that a parameter is missing from the debug panel.

Run the phases in order. Stop at each **Checkpoint** and wait for the user.

Before Phase 1, detect the stack: vanilla Three.js, React Three Fiber, Babylon, Spline export, or plain DOM/CSS 3D. Keep the project's existing conventions. Every code reference in this skill is written for vanilla Three.js + `postprocessing` and is easy to port; port it rather than adding a second renderer.

---

## Phase 1 — Reference brief (Checkpoint)

Read `references/reference-brief.md`.

1. Ask for the idea in one sentence and any references the user already has. If there are none, suggest search terms for Pinterest, Awwwards, Behance, Are.na, or film stills.
2. Expand keywords from the idea along five axes: **mood, style, palette, objects, layout**. Aim for 4–8 terms per axis.
3. Turn references into rules, not copies: composition axis, a 2–4 color palette with hex values, type and UI language, motion temperament.
4. Choose the centerpiece subject. Score candidates on: fits the mood, has readable parts that can move, silhouette that survives at small sizes, buildable with the chosen asset strategy.
5. Present a **Visual Direction Brief** (template in the reference file) and wait for approval.

## Phase 2 — Asset strategy (Checkpoint)

Read `references/asset-strategy.md` and recommend one route per asset, with the reason.

- Parts that must move independently or be hovered → **procedural code** by default.
- Static props, organic shapes, characters → AI 3D generation (Tripo, Meshy, Rodin, etc.) or downloaded models, then decimate and compress.
- Do not ask an agent to assemble complex mechanical models from several downloaded meshes without explicit spatial constraints (pivot positions, attachment points, dimensions). It reliably misplaces joints.

## Phase 3 — Procedural modeling

Read `references/procedural-modeling.md`.

- One builder function per part, returning a `THREE.Group` whose origin is the real pivot.
- Name every movable node; the rig, hover picking, and the outline effect find parts by name.
- Accept simplified geometry. Detail comes back in Phase 5 through lighting, AO, roughness variation, lens and outline effects.

## Phase 4 — Degree-of-freedom audit

Read `references/kinematic-discovery-schema.md`. Never copy another subject's rig.

1. Split the subject into a static frame and movable parts with a parent→child tree.
2. Give each movable part a DOF type and a trigger (`hover`, `pointer_follow`, `click`, `drag`, `scroll`, `idle`).
3. Write a `RigManifest` in code. Runtime and debug panel both read from it.
4. If the subject has no mechanical parts (a statue, a blob, a logo), use `soft_follow` / `breathe` entries instead of inventing joints.

## Phase 5 — `/?debug` tuning panel (Checkpoint loop)

Use `references/universal-debug-panel.ts`. It binds any config object to `lil-gui`, adds ranges, image upload, reset, local persistence, and **Copy Config JSON**.

Recommended folders, in this order (skip what the project lacks):

1. **Composition & camera**: subject scale/position/rotation; camera position, target, FOV, roll. If a camera director moves the camera every frame, bind the sliders to the director's targets, or they get overwritten.
2. **Rig feel**: generated from `RigManifest` via `attachRigControls`, one folder per part, plus a "pulse" button to test the spring.
3. **Stylized lens**: fisheye, outline, chromatic aberration (see `fx-marker-outline-fisheye`).
4. **Background, light, material**: background color + image upload + brightness; key / fill / ambient (hemisphere) / rim lights; AO, roughness per material family, bump, weathering.
5. **Everything else that has a number**: parallax strength, transition duration, video brightness, audio mix. If the user says a word like "smoother", find or add the number behind it.

The loop: user tunes → clicks Copy Config JSON → pastes it → agent writes the values into `config.ts` as the new defaults, keeping comments. Repeat until the user approves.

Gate the panel with `?debug` in the URL. Ship it to production only if the user wants a public debug page; otherwise also require `import.meta.env.DEV` (or the framework equivalent).

## Phase 6 — Spatial extension & production

1. Secondary pages live in the same 3D space; page changes are camera moves, not hard cuts. Use the same palette, outline, and lens settings.
2. Loader timeout: `Promise.race([preload, timeout(3500)])` so slow networks or blocked autoplay never trap the user on the loading screen.
3. Low-power mode: on `(pointer: coarse)` or width ≤ 820px, cap DPR around 1.15–1.5, drop shadows and SSAO, and shorten effect chains.
4. `prefers-reduced-motion`: disable parallax and boiling outlines, shorten transitions.
5. Git: commit after each approved milestone (brief, model, debug-locked, spatial pages, mobile). Deploy the build output to Netlify, Vercel, or Cloudflare Pages.

## Done when

- The user approved the brief, the asset plan, and the tuned look.
- All tuned values live in one config file; the debug panel only edits that config.
- The page loads within the timeout on a throttled connection and stays usable on a phone.
