milestone: M16
check: node tools/accept4.mjs wolfBody
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create ONLY `src/entities/rig/wolfRig.js` (the file does not exist yet). Read the export list of src/entities/unitParts.js first (add, box, cone, sphere, cylinder, shade, PAL) and src/entities/unitMesh.js lines 1-20 for imports. Export `buildWolf(colour = 0x6a5a4a)` returning { root, parts, clips, pose(name, t) }. THIS TASK DOES THE BODY ONLY, under 90 lines.
root: THREE.Group, wolf faces +z, ground at y=0, length about 1.1, shoulder height about 0.55. parts: body, chest, head, jaw, earL, earR, tail, legFL, legFR, legBL, legBR - each a THREE.Group (pivot at shoulder/hip, neck, jaw hinge, tail base) added to root (or to body/chest/head), meshes as children (use add(group, geo, colour, x, y, z)). Grey-brown fur (colour) with lighter belly/muzzle (shade), dark ears and tail tip, glowing yellow eyes, white teeth on the jaw: at least 5 distinct colours.
clips = ['idle','run','bite','hit','die']. pose(name, t): for now only reset every part's rotation and position to its rest values (store rest values when building) and do nothing else; the next task adds the motions.
