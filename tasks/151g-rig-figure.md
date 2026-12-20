milestone: M15
check: node tools/check_rig.mjs figure
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create TWO files by adapting the reference code (read tools/ref/rig.js and tools/ref/figure.js):
1. `src/entities/rig/rig.js`: copy BONES and PARENT only (no finger bones).
2. `src/entities/rig/figure.js` (under 120 lines): export `buildFigure(look = {})` returning `{ root, hips, j, hipsRest, dims }`.
   - `import * as THREE from 'three'` (no globalThis). Reuse `add, box, cylinder, sphere, PAL` from '../unitParts.js' (`add(group, geometry, color, x, y, z, rx, ry, rz)`); do not create your own materials.
   - Base dims (metres, feet on y=0): ankle 0.1, shin 0.34, thigh 0.34, pelvisDrop 0.06, pelvisHalf 0.11, waist 0.06, chest 0.36, neck 0.07, shoulderHalf 0.21, upper 0.27, fore 0.24, headR 0.17, handR 0.06, footLen 0.24, footW 0.12, footH 0.08. `D = {...base, ...look.dims}`.
   - Radii: torso 0.15, chestX 0.18, chestZ 0.12, neck 0.06, upperArm 0.065, forearm 0.055, thigh 0.085, shin 0.07.
   - Colours `C = { body: 0x6a7a90, legs: 0x4a3a2a, skin: PAL.skin, shoes: 0x2e241c, hair: PAL.hairBrown, ...look.colours }`.
   - Joints and joint hierarchy exactly as in the reference buildFigure (Left = +x, facing +z). hipsRest = rest y of hips.
   - Body parts hung from joints like the reference: tapered limbs as `cylinder(rTop, rBottom, length, 8)` placed at half length below the joint, upper chest wider than waist, hand spheres, feet boxes pointing +z.
   - Face on the head joint: head sphere (subdivision 1) centred at y = neck + headR, two eyes (PAL.eye boxes) on the +z side, a small nose, hair cap on top/back.
   - Finally call `look.gear?.(j, D, C)` so callers can attach equipment to joints.
