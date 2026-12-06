# Adaptive Kinematic Discovery Schema (DOF → Dynamic `/?debug` Panel)

Before writing interaction code or `lil-gui` controls for a 3D centerpiece, analyze its mechanical anatomy and emit a `RigManifest`. Never hardcode another object's rig (such as a 3-layer surveillance spring) onto a subject with different physics.

## 1. Standard DOF Taxonomy

| DOF Type | Physical Behavior | Typical Examples | Required Debug Parameters |
| :--- | :--- | :--- | :--- |
| `pan_tilt_gimbal` | 2-axis aiming (`yaw`, `pitch`) toward pointer or target | CCTV camera, spotlight, robot eye | `stiffness`, `damping`, `maxYawDeg`, `maxPitchDeg`, `pointerFollowStrength` |
| `revolute_hinge` | Single-axis bounded or free rotation | Bicycle handlebar, car door, robotic elbow, watch hands | `axis` (`x`/`y`/`z`), `minDeg`, `maxDeg`, `stiffness`, `damping` |
| `discrete_group_slice` | Quantized rotation of a subset of meshes with snap alignment | Rubik's cube layer, mechanical split-flap display, vault dial | `turnDurationMs`, `snapStiffness`, `snapDamping`, `sliceGap`, `autoShuffleRate` |
| `prismatic_slide` | Linear translation along one axis | Bicycle fork suspension, camera zoom barrel, drawer, piston | `axis`, `minOffset`, `maxOffset`, `stiffness`, `damping`, `compressionScale` |
| `continuous_spin` | Momentum-driven rotation with angular friction | Bicycle wheels, vinyl record platter, turbine, cassette reel | `baseRpm`, `dragImpulse`, `angularFriction`, `hoverBrake` |

## 2. Example Manifests Across Different Subjects

### Example A — Surveillance Pole (Hierarchical Multi-Layer)
```ts
export const cctvRigManifest = [
  { id: 'cameraHeads', dof: 'pan_tilt_gimbal', trigger: 'pointer_follow', params: { stiffness: 301, damping: 40, maxYawDeg: 55, maxPitchDeg: 35 } },
  { id: 'mountingArms', dof: 'revolute_hinge', trigger: 'hover', params: { axis: 'y', minDeg: -12, maxDeg: 12, stiffness: 105, damping: 19 } },
  { id: 'mainPole', dof: 'revolute_hinge', trigger: 'hover', params: { axis: 'y', minDeg: -12, maxDeg: 12, smoothing: 6 } },
];
```

### Example B — Bicycle (Steering + Spin + Suspension)
```ts
export const bicycleRigManifest = [
  { id: 'handlebarFork', dof: 'revolute_hinge', trigger: 'pointer_follow', params: { axis: 'y', minDeg: -38, maxDeg: 38, stiffness: 180, damping: 22 } },
  { id: 'frontRearWheels', dof: 'continuous_spin', trigger: 'scroll', params: { baseRpm: 12, dragImpulse: 4.5, angularFriction: 0.94 } },
  { id: 'frontSuspension', dof: 'prismatic_slide', trigger: 'click', params: { axis: 'y', minOffset: -0.14, maxOffset: 0, stiffness: 260, damping: 16 } },
  { id: 'crankPedals', dof: 'continuous_spin', trigger: 'scroll', params: { gearRatio: 0.45 } },
];
```

### Example C — Rubik's Cube (Discrete Slices + Orbit)
```ts
export const rubiksRigManifest = [
  { id: 'cubeSlices', dof: 'discrete_group_slice', trigger: 'click', params: { turnDurationMs: 280, snapStiffness: 320, snapDamping: 26, sliceGap: 0.015 } },
  { id: 'wholeCube', dof: 'pan_tilt_gimbal', trigger: 'drag', params: { stiffness: 120, damping: 18, inertiaDecay: 0.92 } },
];
```

## 3. Auto-Generating `lil-gui` From `RigManifest`
1. Create one top-level folder `Dynamic Rig & Motion` in `lil-gui`.
2. For each item in `RigManifest`, create a subfolder named after `item.id` (`${item.id} (${item.dof})`).
3. Bind sliders only to the keys present in `item.params` using physically sensible min/max ranges (`stiffness: 10..400`, `damping: 1..40`, angles in degrees, linear offsets relative to object bounding box).
4. Include a `Trigger Demo Pulse` button inside each subfolder so the art director can test spring/snap feel without leaving the panel.
