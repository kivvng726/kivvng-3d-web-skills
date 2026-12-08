# Reference Brief

Goal: turn a vague urge ("I want something uneasy and vertical") into rules an agent can build against.

## 1. Keyword expansion

Start from the idea and expand along five axes. Search each term on Pinterest / Awwwards / Behance / Are.na / film stills, keep 3–6 images per axis.

| Axis    | Ask                                                     | Example (uneasy, vertical axis site)                         |
| ------- | ------------------------------------------------------- | ------------------------------------------------------------ |
| Mood    | What should the visitor feel?                           | uneasy, watched, cold, late night                            |
| Style   | Which visual movement or medium?                        | industrial UI, experimental type, risograph, 3D-to-2D (toon) |
| Palette | Which 2–4 colors carry it?                              | ink black, signal red, one micro accent                      |
| Objects | Which things carry the mood and can be the centerpiece? | CCTV pole, radio mast, spiral stair, antenna                 |
| Layout  | How is the page composed?                               | central vertical axis, large margins, HUD labels at edges    |

Other worked seeds, to show the method generalizes:

- "Calm, nostalgic summer" → mood: slow, warm, faded; objects: electric fan, bicycle, vending machine; palette: sun-bleached cyan + cream; layout: low horizon.
- "Playful precision" → objects: Rubik's cube, mechanical watch, split-flap board; palette: primary colors on off-white; layout: grid with one rotated element.

## 2. From images to rules

For each kept reference, write one line: what to take, what to ignore. Then merge into rules:

- **Composition axis**: central vertical / diagonal / low horizon / frame-in-frame.
- **Palette**: hex values with roles (`bg`, `ink`, `signal`, `accent`). Keep the accent to one hue.
- **Type & UI language**: typeface families, label style, density.
- **Motion temperament**: mechanical-snappy / floaty / jittery / slow and heavy. This later sets spring stiffness and damping.

## 3. Choosing the centerpiece

Score each candidate 1–3 on:

1. Carries the mood on its own.
2. Has readable parts that can move (joints, arms, wheels, faces, layers). More parts means richer hover interaction.
3. Silhouette still reads at 300px tall.
4. Buildable with the planned asset route (see `asset-strategy.md`).

## 4. Visual Direction Brief (send this, then wait)

```md
**Idea**: one sentence
**Mood**: 3 words
**Composition**: axis + where the subject sits + where UI sits
**Palette**: bg #____ / ink #____ / signal #____ / accent #____
**Centerpiece**: subject, and why (moving parts, metaphor)
**Motion temperament**: e.g. mechanical, slightly heavy, small overshoot
**Pages**: home → works → about, and how the camera travels between them
**References**: 3–6 links/images, each with "take / ignore"
```
