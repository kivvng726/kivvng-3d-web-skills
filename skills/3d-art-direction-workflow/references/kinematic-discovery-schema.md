# Degree-of-Freedom Audit → `RigManifest`

Analyze the subject before writing interaction code. Each subject has its own physics; a 3-layer CCTV spring rig on a bicycle feels wrong.

## 1. DOF types

| DOF                    | Behavior                                            | Examples                                           | Typical params                                                       |
| ---------------------- | --------------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------- |
| `pan_tilt_gimbal`      | 2-axis aim at pointer/target                        | CCTV head, spotlight, eye, turret, desk lamp head  | `stiffness`, `damping`, `maxYawDeg`, `maxPitchDeg`, `followStrength` |
| `revolute_hinge`       | 1-axis bounded rotation                             | handlebar, door, elbow, laptop lid, watch crown    | `axis`, `minDeg`, `maxDeg`, `stiffness`, `damping`, `limitBounce`    |
| `continuous_spin`      | rotation with momentum and friction                 | wheel, fan, vinyl, turbine, globe                  | `baseRpm`, `impulse`, `friction`, `hoverBrake`                       |
| `prismatic_slide`      | linear travel on one axis                           | suspension, drawer, lens barrel, piston, key press | `axis`, `minOffset`, `maxOffset`, `stiffness`, `damping`             |
| `discrete_group_slice` | quantized group turn with snap                      | Rubik's layer, split-flap, dial, carousel          | `steps`, `turnMs`, `snapStiffness`, `snapDamping`                    |
| `soft_follow`          | whole object leans/drifts toward pointer, no joints | statue, logo, blob, product bottle                 | `maxTiltDeg`, `maxOffset`, `stiffness`, `damping`                    |
| `breathe`              | idle loop                                           | glow pulse, floating, scale breathing              | `period`, `amplitude`, `phase`                                       |
| `deform`               | vertex/shader deformation                           | cloth, jelly, soft body, displacement on hover     | `strength`, `radius`, `recover`                                      |

## 2. Hierarchy rule

When parts are nested (`base → arm → head`), give the leaf the fastest, largest response and the root the slowest, smallest. Motion then cascades through the structure instead of moving as one block. Typical ratios: leaf stiffness ≈ 3× root; root amplitude ≤ ¼ of leaf.

## 3. Manifest shape

```ts
export type Dof =
  | "pan_tilt_gimbal"
  | "revolute_hinge"
  | "continuous_spin"
  | "prismatic_slide"
  | "discrete_group_slice"
  | "soft_follow"
  | "breathe"
  | "deform";
export type Trigger =
  "hover" | "pointer_follow" | "click" | "drag" | "scroll" | "idle";

export interface RigEntry {
  id: string; // node name in the scene graph, or a group key
  dof: Dof;
  trigger: Trigger;
  parent?: string; // id of the parent entry, for cascading
  params: Record<string, number | string | boolean>;
}
```

## 4. Examples

```ts
// A · Surveillance pole: three cascading layers
export const cctv: RigEntry[] = [
  {
    id: "cameraHead",
    dof: "pan_tilt_gimbal",
    trigger: "pointer_follow",
    parent: "arm",
    params: { stiffness: 300, damping: 40, maxYawDeg: 55, maxPitchDeg: 35 },
  },
  {
    id: "arm",
    dof: "revolute_hinge",
    trigger: "hover",
    parent: "pole",
    params: { axis: "y", minDeg: -12, maxDeg: 12, stiffness: 105, damping: 19 },
  },
  {
    id: "pole",
    dof: "revolute_hinge",
    trigger: "hover",
    params: { axis: "y", minDeg: -4, maxDeg: 4, stiffness: 40, damping: 12 },
  },
];

// B · Bicycle: steering, spin, suspension
export const bicycle: RigEntry[] = [
  {
    id: "fork",
    dof: "revolute_hinge",
    trigger: "pointer_follow",
    params: { axis: "y", minDeg: -38, maxDeg: 38, stiffness: 180, damping: 22 },
  },
  {
    id: "wheels",
    dof: "continuous_spin",
    trigger: "scroll",
    params: { baseRpm: 12, impulse: 4.5, friction: 0.94 },
  },
  {
    id: "suspension",
    dof: "prismatic_slide",
    trigger: "click",
    params: {
      axis: "y",
      minOffset: -0.14,
      maxOffset: 0,
      stiffness: 260,
      damping: 16,
    },
  },
];

// C · Rubik's cube: discrete slices + whole-object drag
export const cube: RigEntry[] = [
  {
    id: "slices",
    dof: "discrete_group_slice",
    trigger: "click",
    params: { steps: 4, turnMs: 280, snapStiffness: 320, snapDamping: 26 },
  },
  {
    id: "cube",
    dof: "soft_follow",
    trigger: "drag",
    params: { maxTiltDeg: 180, stiffness: 120, damping: 18 },
  },
];

// D · Non-mechanical subject (a marble bust)
export const bust: RigEntry[] = [
  {
    id: "bust",
    dof: "soft_follow",
    trigger: "pointer_follow",
    params: { maxTiltDeg: 8, maxOffset: 0.03, stiffness: 60, damping: 14 },
  },
  {
    id: "halo",
    dof: "breathe",
    trigger: "idle",
    params: { period: 4, amplitude: 0.15 },
  },
];
```

## 5. Runtime

- Drive every numeric DOF with the fixed-step spring in `motion-spatial-parallax/references/Spring.ts`.
- Read `params` from the manifest every frame (not once at startup) so debug sliders apply live.
- `attachRigControls(gui, manifest)` in `universal-debug-panel.ts` builds one folder per entry automatically.
