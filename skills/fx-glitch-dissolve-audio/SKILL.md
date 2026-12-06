---
name: fx-glitch-dissolve-audio
description: Dual-texture horizontal-slice Glitch Dissolve Three.js ShaderMaterial for video/media transitions, paired with Web Audio API state-driven underwater lowpass filtering and procedural convolution reverb. Use when switching showcase media or transitioning between spatial page states (e.g. Gallery to About overlay).
---

# Glitch Dissolve Shader + State-Driven Underwater Audio

Reference implementations:
- `references/GlitchDissolveMaterial.ts`
- `references/BackgroundAudio.ts`

## 1. Dual-Texture Horizontal-Slice Glitch Dissolve
- **Goal**: Replace generic crossfades when switching videos/images on a 3D screen with a directional horizontal UV slice & RGB-split shader transition.
- **Visual Behavior**:
  - Maintain aspect-ratio `coverUv()` for both `uFrom` and `uTo` textures so different video resolutions never stretch.
  - Modulate `energy = smoothstep(0.08, 0.28, p) * (1.0 - smoothstep(0.78, 1.0, p))` so slices ramp cleanly from zero, peak mid-transition, and settle with zero residual artifacts at `p = 0` and `p = 1`.
  - Quantize vertical bands (`floor(vUv.y * 16.0)`) and offset `uFrom` / `uTo` in opposite directions along `uDirection` (`+1` next / `-1` prev).
- **Debug Parameters**: Expose `duration` (`0.6–2.0s`), `brightness`, `horizontalSliceStrength` (`0–0.4`, baseline `0.16`), and `rgbSplitAmount` (`0–0.03`).

## 2. State-Driven Underwater Audio Filter (Web Audio API)
- **Goal**: Deepen spatial immersion when opening an overlay/modal (such as an `ABOUT` page) by smoothly submerging background music instead of muting or pausing it.
- **Signal Graph**:
  - Split `MediaElementAudioSourceNode` into a **Dry path** (`dryGain`) and a **Wet submerged path** (`lowpass 480Hz Q=2.1` → `lowpassDeep 820Hz Q=0.85` → `lowshelf bassBoost 170Hz +7dB` → `wetGain` + procedural noise-decay `ConvolverNode` reverb at `0.26`).
  - Ramp all gains and filter frequencies smoothly over `0.72s` (`linearRampToValueAtTime`) on state toggle.
  - **Loudness Compensation**: Raise `masterGain` slightly during submerged state (`0.42 -> 0.68`) so steep high-frequency attenuation feels *underwater* rather than simply quieter.
  - **Autoplay Policy**: Arm a one-shot `pointerdown`/`keydown` listener to resume `AudioContext` cleanly without throwing uncaught promise errors.
