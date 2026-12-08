# Procedural Modeling

## Rules

1. **One builder per part.** `buildArm(opts): THREE.Group`. Options carry dimensions and material keys, never magic numbers inside the function.
2. **Origin = pivot.** Build geometry offset from the group origin so `group.rotation` rotates around the real joint. Never fix pivots later with nested wrapper hacks.
3. **Name movable nodes** (`group.name = 'arm.L.upper'`). The rig, raycast picking, and outline mask look parts up by name.
4. **Mark hit areas.** Add an invisible, slightly larger proxy mesh (`userData.hit = 'cam-03'`) for hover picking so thin parts are easy to hover.
5. **Share materials by family** (`paint`, `metal`, `rubber`, `glass`, `emissive`) so the debug panel can tune roughness per family.
6. **Bevel and detail cheaply.** `RoundedBoxGeometry`, small chamfers, bolts as instanced meshes, cables as `TubeGeometry` along a `CatmullRomCurve3` with sag.
7. **Instance repeats.** `InstancedMesh` for rungs, bolts, rivets, lights.

## Skeleton

```ts
import * as THREE from "three";

export interface PartOptions {
  length: number;
  radius: number;
  material: THREE.Material;
}

export function buildArm({ length, radius, material }: PartOptions) {
  const pivot = new THREE.Group(); // origin = shoulder joint
  pivot.name = "arm";
  const beam = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius, length, 16),
    material,
  );
  beam.rotation.z = Math.PI / 2;
  beam.position.x = length / 2; // geometry hangs off the pivot
  pivot.add(beam);

  const tip = new THREE.Group(); // child joint at the end
  tip.name = "arm.tip";
  tip.position.x = length;
  pivot.add(tip);
  return { pivot, tip };
}

export function buildCable(
  from: THREE.Vector3,
  to: THREE.Vector3,
  sag = 0.15,
  material: THREE.Material,
) {
  const mid = from.clone().lerp(to, 0.5);
  mid.y -= sag;
  const curve = new THREE.CatmullRomCurve3([from, mid, to]);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.01, 6), material);
}
```

## Prompt the agent with

- Real-world proportions in meters.
- The parent→child tree you want, e.g. `pole → bracket[n] → arm → yoke → head`.
- Which nodes must be pivots and their axes.
- Which material family each part uses.
