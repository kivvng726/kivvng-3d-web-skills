---
name: motion-spatial-parallax
description: Multi-layer damped spatial parallax and fixed-step angular spring physics for 3D interactive websites. Use to give flat viewport compositions instant foreground-to-background depth and tactile mechanical follow-through without nausea or jitter.
---

# Multi-Layer Spatial Parallax & Spring Feel

Reference spring solver: `references/Spring.ts`.

## 1. Multi-Layer Spatial Parallax
- **Goal**: Establish immediate Z-depth across a full-viewport 3D composition by driving 4 visual strata with distinct pointer multipliers and independent exponential smoothing.
- **Layer Hierarchy & Baseline Ratios**:
  1. **Background Plane / Backdrop**: Small CSS translate (`4px–8px`), slowest smoothing (`4.5`).
  2. **Camera Subtle Drift**: Tiny look-offset (`0.025–0.04`), medium smoothing (`6.5`).
  3. **3D Hero Subject**: Stronger angular/positional response (`0.05–0.08`), responsive smoothing (`7.0`).
  4. **Foreground Typography / HUD**: Optional counter-drift or subtle lag (`1.0–1.5x` background) to separate UI from the 3D world.
- **Constraints**:
  - Always use frame-rate-independent smoothing: `1 - Math.exp(-smoothing * dt)`.
  - Disable pointer parallax on coarse touch devices (`(pointer: coarse)`) to avoid fighting touch scroll.

## 2. Tactile Spring Physics (`AngularSpring`)
- **Rule**: Step springs at a **fixed timestep** (`fixedStep = 1 / 120`) inside the render loop so physical feel is identical on 60Hz, 120Hz, and 144Hz monitors.
- **Tuning Guide**:
  - `stiffness` controls response speed (too low feels sluggish/muddy; too high feels twitchy).
  - `damping` controls braking & overshoot (too low oscillates uncontrollably; too high feels robotic/dead).
  - Sweet spot for snappy mechanical hardware with a hint of inertia: `stiffness: 240–320`, `damping: 32–42`, with subtle `limitBounce: -0.25 to -0.35` when hitting physical joint stops.
- **Hierarchical Coupling (When Applicable)**: If the subject has parent-child joints, stagger stiffness from fastest at the leaf (e.g., head/pointer) to slowest at the base (e.g., pole/chassis) so motion cascades naturally rather than moving like a rigid block.
