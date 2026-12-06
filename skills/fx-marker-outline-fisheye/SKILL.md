---
name: fx-marker-outline-fisheye
description: Add Spider-Verse style 2.5D hand-drawn boiling marker outlines and restrained corner-normalized barrel fisheye with subtle chromatic aberration to Three.js / postprocessing scenes. Use whenever a 3D webpage looks too sterile or CGI-flat and needs bold graphic stylization without obscuring model details.
---

# Stylized Post-FX: 2.5D Marker Outline + Restrained Barrel Fisheye

Two lightweight `postprocessing` effects that immediately elevate procedural or minimal 3D geometry into stylized graphic art.

## 1. Spider-Verse 2.5D Marker Outline (`references/MarkerOutlineEffect.ts`)
- **Goal**: Replace rigid, uniform 3D Fresnel/edge outlines with a loose, hand-drawn, frame-boiling double-line marker stroke that only appears on hover/selection.
- **Visual Behavior**:
  - Render the selected/hovered mesh into a blurred mask (`fieldTexture`).
  - Extract an iso-contour slightly below `0.5` (`uIso`) so the stroke wraps loosely around the silhouette.
  - Normalize width with screen derivatives (`dFdx`/`dFdy`) for consistent CSS-pixel thickness.
  - Displace UVs with low-frequency value noise stepped at `boilFps` (e.g. `8 fps`) for authentic hand-animated boiling, plus `uBreak` for natural pen lift gaps and `uSecondOpacity` for a looser outer double-stroke.
- **Constraints**:
  - Only activate (`uOpacity = 1`) when a target object is hovered or locked—never leave it permanently cluttering idle geometry.
  - Keep `boilFps` between `6–10` (higher looks like digital jitter; lower feels frozen).
- **Recommended Baseline Parameters**:
  - `width: 12–16`, `iso: 0.45`, `spread: 3.3`, `frequency: 5.4`, `amplitude: 0.0086`, `breakAmount: 0.24`, `boilFps: 8`, `secondLineOpacity: 0.85`.

## 2. Corner-Normalized Barrel Fisheye + Edge CA (`references/FisheyeEffect.ts`)
- **Goal**: Add subtle surveillance/cinema lens tension without black corner borders or motion sickness.
- **Visual Behavior**:
  - Apply `uv_sample = c + p * f(r) / f(r_corner)` inside `mainUv` so the frame always fills 100% of the viewport (`uFill = 1`) and outlines distort together with the 3D scene.
  - Keep `uK` restrained (`0.18–0.35`) and `uCA` tiny (`0.0015–0.0035`)—the viewer should *feel* lens depth rather than notice a gimmick.
- **Debug Exposure**: Always expose `baseK`, `k2`, `chromaticAberration`, and the marker outline sliders in `/?debug` so the art director can sweep extremes and dial back to restraint.
