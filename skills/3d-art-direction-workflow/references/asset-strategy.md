# Asset Strategy

Pick a route per asset, not per project. A site can use procedural code for the interactive hero and AI-generated meshes for props.

| Route                                                                                         | Good for                                                                            | Weak at                                                                     | Notes                                                                                                                                                          |
| --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- | --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Procedural code** (Three.js primitives, `ExtrudeGeometry`, `TubeGeometry`, `LatheGeometry`) | Anything that moves per part or gets hovered: arms, joints, cables, screens, wheels | Organic detail, sculpted surfaces                                           | Exact pivots, tiny bundle, every part addressable by name. Default for the hero.                                                                               |
| **AI 3D generation** (Tripo, Meshy, Rodin, Hunyuan3D…)                                        | Single static props, characters, decorative objects                                 | Clean part separation; auto-split often breaks or fuses parts; heavy meshes | Generate one object at a time. Decimate, then export GLB with Draco/Meshopt and KTX2 textures.                                                                 |
| **Downloaded models** (Sketchfab, Poly Haven, Kenney…)                                        | Realistic props, environment pieces                                                 | Assembling several into one rig; inconsistent scale and pivots              | Check license. Re-center pivots in Blender before use.                                                                                                         |
| **Agent + Blender MCP assembly**                                                              | Simple layouts with explicit numbers                                                | Complex mechanical assembly without constraints                             | Give it dimensions, attachment points, and pivot coordinates, or it will misplace joints. A stronger model helps but does not remove the need for constraints. |
| **2D / video planes**                                                                         | Screens, posters, backgrounds                                                       | —                                                                           | Often the cheapest way to add richness.                                                                                                                        |

## Decision rules

1. Does the part move independently or react to hover? → procedural.
2. Is it static and organic? → AI generation or downloaded.
3. Is the generated mesh over ~2–3 MB after compression, or over ~150k triangles for a prop? → decimate further or replace with procedural.
4. Mixing routes: match scale in meters, match material model (all `MeshStandardMaterial` or all `MeshPhysicalMaterial`), and run everything through the same lights and post effects so they read as one world.

## Budget (desktop hero, guidance only)

- Draw calls under ~150, triangles under ~500k on screen.
- Total 3D payload under ~8 MB for first view; lazy-load secondary pages.
