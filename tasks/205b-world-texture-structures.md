milestone: M25
check: npm run build && npx vitest run && node tools/accept5.mjs worldTexStruct && node tools/accept5.mjs worldNodes && node tools/accept5.mjs worldProps && node tools/accept5.mjs worldTrees && node tools/accept5.mjs worldUseFeat
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Do not use DEV_STATUS.md.

Part 2/3: textures for structures and props. src/map/worldTextures.js already exports getWorldTex(name) (returns null in node; always guard). Edit ONLY src/map/worldLandmarks.js, src/map/worldFeatures.js, src/map/worldProps.js, src/map/worldTrees.js.
1. worldLandmarks.js: the helper `mat = (c) => new THREE.MeshStandardMaterial({ color: c, flatShading: true })` at line ~9. Add a second helper `texMat(c, name)` that returns the same material but with `map = getWorldTex(name)` when it is non-null (clone the texture so repeat can be set: repeat.set(1,1) is fine for BoxGeometry faces). Use texMat(c,'wall') for castle/wall/tower bodies and texMat(c,'stone') for shrines, arches, pillars and mountains; keep emissive materials (lava, orb, spire, torch flame) WITHOUT a map. Grep for `mat(` usages to choose; do not rewrite geometry, only the material helper calls. Keep colour tints so zone identity stays.
2. worldFeatures.js (line ~9 `mat`): same: bridges, stairs, banks use texMat 'floor' or 'stone'; keep lava and river water materials untextured.
3. worldProps.js (line ~63 material): use 'stone' for rocks, 'wall' for ruins/fences, keep others as is.
4. worldTrees.js (line ~52 `mat`): apply the 'grass' texture to the foliage material only (not the trunk) when non-null.
Tint colours must stay as they are (the texture multiplies them), so multiply those colours by 1.4 when a map is applied to avoid darkening.
Do not touch any other file. If nothing needs fixing, make ONE tiny harmless edit: append the line "205b-world-texture-structures verified" to AUDIT_LOG.md.
