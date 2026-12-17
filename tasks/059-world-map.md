milestone: M5
Overwrite `src/map/worldMap.js` (render file, under 120 lines; if you need more, move label/path helpers into private functions in the same file but stay compact). Imports: `* as THREE from 'three'`, `{ CONFIG }` from '../config.js', `{ ZONES }` from '../entities/zones.js', `{ isNodeAvailable, nodeId }` from '../core/campaign.js'.
Export `createWorldMap(scene)` -> `{ show(campaign, camera), hide(), pick(raycaster), update(dt), dispose() }`. A diorama in a `THREE.Group` (added to the scene only while shown):
- Base slab: `BoxGeometry(24, 0.4, 9)` color 0x2a2a30 at y -0.2, flatShading MeshStandardMaterial.
- Zone z (0..4) sits at x = -9.6 + z * 4.8. Its 3 nodes sit at (x, 0.3, nodeIndex*2.4 - 2.4... use z = -2.4 + nodeIndex*2.4). Node mesh: `CylinderGeometry(0.6, 0.7, 0.4, 8)` for 'battle', `CylinderGeometry(0.85, 1.0, 0.7, 6)` for 'boss'. `mesh.userData = { zoneIndex, nodeIndex }`.
- Colors in `show(campaign)`: cleared (id in `campaign.cleared`) 0x4f7a3a; available (`isNodeAvailable`) 0xffd84a; every other 0x55555c. Boss nodes that are not cleared/available use 0x703030. Available node bobs up and down 0.15 in `update(dt)` (keep a running time).
- Thin connector boxes (`BoxGeometry(0.1,0.05,len)`, color 0x888890) between consecutive nodes of a zone, and one between the boss node of zone z and node 0 of zone z+1 (a straight thin box between the two points, rotated with `lookAt`).
- A zone label sprite above each zone (CanvasTexture 256x64, white bold 28px text `ZONES[z].name`), at y 1.6, z -3.6, scale (4, 1, 1).
- If `campaign.endlessUnlocked`: an extra node at x 12.5 (z 0) `OctahedronGeometry(0.8)` color 0xb070ff with `userData = { endless: true }` plus a label '무한 회랑'. Its color/bob also applies when `campaign.endless`.
- `show(campaign, camera)`: rebuild/recolor, add the group to the scene, set `camera.position.set(0, 13, 11)` and `camera.lookAt(0, 0, 0)`.
- `pick(raycaster)` -> `userData` object of the nearest intersected node mesh (recursive on the group), or `null`.
- `hide()` removes the group from the scene. `dispose()` hides and disposes all geometries/materials/textures.
Done when `npm run build` passes (no tests).
