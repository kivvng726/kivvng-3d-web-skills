---
name: 3d-art-direction-workflow
description: Art-direction-first workflow for building highly stylized, interactive Three.js / WebGL 3D websites with AI. Guides reference analysis, procedural modeling with clean kinematic hierarchy, adaptive DOF (degree-of-freedom) motion discovery for any 3D subject (CCTV tower, bicycle, Rubik's cube, watch, etc.), a dual-layer `/?debug` real-time visual director panel with JSON export, and production optimization. Use whenever building an interactive 3D hero, portfolio, product showcase, or experimental WebGL site where visual taste and tactile interactivity matter.
---

# 3D Art Direction Workflow (Reference → Procedural Rig → Adaptive `/?debug` Director)

Do **not** jump straight into writing 3D scene code or debating vague adjectives ("make it look more premium / more dramatic") in chat. Treat the human as the **Art Director** and expose every aesthetic & kinetic decision as a real-time controllable system.

Execute this workflow in **5 strict phases**, pausing for human approval at the marked checkpoints.

---

## Phase 1 — Visual Proposition & Reference Anatomy (Human Checkpoint)

Before writing any code:
1. Ask the user for (or analyze their provided) visual references (Pinterest, Awwwards, photography, typography) plus 1–3 mood/aesthetic constraints.
2. Extract concrete **visual rules**—never copy layouts blindly:
   - **Compositional Axis**: Central vertical axis, asymmetric diagonal, horizon-low dominance, etc.
   - **Color System**: Strict 2–3 token palette (e.g. `#08080B` ink black + `#E5092F` signal red + optional single micro-accent).
   - **Subject Selection Criteria**: Prefer a centerpiece object with **explicit mechanical/structural hierarchy** AND **emotional metaphor** (e.g., surveillance pole = joints + being watched; Rubik's cube = discrete planes + puzzle tension; bicycle = steering/wheels/suspension + kinetic speed).
3. Present a concise **Visual Direction Brief** (Axis, Palette, Subject, Emotional Tone, Page Spatial Flow) and wait for the user to approve or adjust before building.

---

## Phase 2 — Procedural Modeling Over Static Meshes

For an interactive hero centerpiece that requires per-part motion:
- **Prefer Three.js procedural geometry** (`src/scene/buildSubject.ts`) over auto-assembled external meshes or auto-split AI 3D generations whenever joints, arms, cables, wheels, or faces must move cleanly.
- **Why**: Procedural components guarantee exact pivot origins, clean parent-child transform hierarchy, tiny bundle size, and 100% programmatic control.
- **Visual compensation rule**: Accept slightly simplified silhouette realism in Phase 2—richness and "non-plastic" tactility are deliberately restored in Phase 4 via **AO, roughness, bump/weathering, 4-point lighting (especially Rim Light), fisheye, and stylized outlines**.

---

## Phase 3 — Adaptive Kinematic Discovery (NEVER Hardcode One Object's Rig)

**CRITICAL**: Do NOT blindly copy a 3-layer spring rig from another project onto an unrelated object. Every 3D subject has its own natural physics and degrees of freedom (DOF).

Read `references/kinematic-discovery-schema.md` and perform a **Kinematic Discovery Audit** on the user's specific 3D subject:
1. Decompose the subject into **Static Frame** vs. **Articulated Parts** (`parent -> child` hierarchy).
2. Classify each movable part's **DOF Type**:
   - `revolute_hinge` (1-axis rotation: bicycle handlebars, pedals, wheels, doors)
   - `pan_tilt_gimbal` (2-axis aiming: CCTV heads, spotlights, turrets)
   - `discrete_group_slice` (snap-to-grid group turns: Rubik's cube faces, mechanical flip clocks)
   - `prismatic_slide` (linear travel/compression: bike fork suspension, camera lens zoom barrel, pistons)
   - `continuous_spin` (inertial flywheel/rotor: vinyl platter, fan blades, bicycle wheels)
3. Map each movable part to an **Interaction Trigger** (`hover`, `pointer_follow`, `click`, `drag`, `scroll`, `idle`) and **Physical Feel Parameters** (`stiffness`, `damping`, `maxAngle` / `maxTravel`, `inertiaDecay`, `snapThreshold`).
4. Output a compact `RigManifest` object in code so both the interaction runtime and the `/?debug` panel read from the exact same source of truth.

---

## Phase 4 — Dual-Layer `/?debug` Visual Director Panel (`lil-gui`)

Enable a live `/?debug` mode (gated behind `import.meta.env.DEV && new URLSearchParams(location.search).has('debug')`) using `lil-gui`, structured into **two distinct layers**:

### Layer A — Universal Visual Director Controls (Always Present)
Use `references/universal-debug-panel.ts` as the baseline structure:
1. **Composition & Camera**: Subject `scale`, `scaleX/Y/Z`, `positionX/Y/Z`, `rotationX/Y/Z`; Camera `position`, `target`, `fov` (note: if a `CameraDirector` drives the camera every frame, bind GUI sliders to `CameraDirector` targets so sliders never get overwritten!).
2. **Stylized Lens & Post-Processing**: Barrel fisheye (`baseK`, `k2`, `chromaticAberration`) and optional 2.5D marker outline (`width`, `iso`, `spread`, `frequency`, `amplitude`, `breakAmount`, `secondLineOpacity`).
3. **Stage, Background Audition & 4-Point Lighting**:
   - Background solid color + **live local image upload `<input type="file">`** (critical for auditioning multiple backgrounds under locked framing!) + background brightness & parallax.
   - `exposure`, `environmentIntensity`, **Key Light** (direction/modeling), **Fill Light** (shadow lift), **Hemisphere Light** (ambient tie-in), and **Rim Light** (high-intensity edge separation that fuses the 3D subject into the UI palette).
4. **Surface & Anti-Plastic Material**: `aoEnabled`, `aoIntensity`, `aoRadius`, `aoBias`, per-material `roughness` (paint/metal/frame), `bumpStrength`, and `weathering`.
5. **Lock-In Workflow Button (`Copy Config JSON`)**: Add a top-level action button that serializes the current live `config` object to the clipboard as formatted JSON so the user can paste it straight back to lock final values into `src/config.ts`.

### Layer B — Adaptive Kinematic Controls (Generated From Phase 3 `RigManifest`)
Dynamically loop over `RigManifest` to create one `lil-gui` folder per articulated group, exposing only the real parameters that matter for that object's DOF (e.g., handlebar spring stiffness + wheel friction for a bicycle; slice turn speed + magnetic snap stiffness for a Rubik's cube).

---

## Phase 5 — Spatial Extension & Production Hardening

Once the hero look is locked in via `/?debug`:
1. **Spatial Consistency**: Extend secondary pages (e.g., `WORKS` / `GALLERY`) into the same 3D space with continuous camera motion instead of jarring flat page jumps.
2. **Loader Safety Timeout (Mandatory)**: Wrap startup texture/video preloading in `Promise.race([preloadPromise, timeout(3500)])` so slow networks, restricted autoplay, or headless/mobile browsers NEVER hang permanently on the loading screen.
3. **Mobile Degradation (`reducedQuality`)**: Automatically detect coarse pointers or `innerWidth <= 820` to cap DPR (`<= 1.15`), disable shadow maps, and bypass heavy SSAO passes.
4. **Git Checkpoints**: Commit cleanly after each locked visual milestone (`modeling`, `debug-locked`, `spatial-works`, `mobile-opt`) before deploying (e.g., Netlify / Vercel).
