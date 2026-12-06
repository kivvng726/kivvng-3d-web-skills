---
name: ui-text-scramble
description: Zero-dependency electronic signal Text Scramble decode micro-interaction for navigation links, channel tags, project titles, and status readouts. Use whenever plain text swaps or hover states feel flat and need tactile sci-fi / brutalist / editorial feedback.
---

# UI Text Scramble (Electronic Signal Decode)

Reference implementation: `references/textScramble.ts`.

## Goal
Turn navigation hovers, tab switches, and dynamic label updates into crisp electronic signal decoding—without shifting layout width or hurting readability.

## Visual Behavior
- On `pointerenter`, `focus`, or text change, lock characters progressively from left to right over `260ms–380ms` while unresolved slots cycle through `ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&/<>[]`.
- Preserve all whitespace characters verbatim so line wrapping never jumps.
- Cancel any in-flight `requestAnimationFrame` on the same element before starting a new scramble to prevent flicker during rapid mouse sweeps.

## Constraints & Accessibility
- **Mandatory**: Respect `matchMedia('(prefers-reduced-motion: reduce)').matches` by snapping directly to `finalText`.
- Store the canonical string in `element.dataset.text` so repeated hovers never read corrupted mid-scramble text as the new target.
- Prefer monospace or tabular-nums (`font-variant-numeric: tabular-nums`) on scramble labels to prevent horizontal jitter.

## Acceptance Criteria
- Rapidly sweeping the cursor across 5 nav links produces zero stuck gibberish and zero layout shift.
- Every label settles cleanly to its exact original string within `<= 400ms`.
