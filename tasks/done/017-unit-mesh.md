milestone: M2
Overwrite `src/entities/unitMesh.js` (render file). Imports: `* as THREE from 'three'`, `{ tileToWorld }` from '../map/grid.js', `{ tileTopY }` from '../map/mapRenderer.js'.
Export `createUnitMesh(unit)` -> `THREE.Group` (low-poly, flat shaded):
- body: `CylinderGeometry(0.28, 0.32, 0.7, 6)` at y 0.35; head: `IcosahedronGeometry(0.2, 0)` at y 0.85.
- Colors by `unit.classId`: warrior 0xb04040, dwarf 0x8a6a3a, archer 0x3f9a5a, mage 0x6a4ac0, cleric 0xe8e0c0, rogue 0x404a58, goblin 0x6aa83a, orc 0x4a7a2a, goblin_archer 0x8ab84a; fallback 0xcccccc. Player units get a thin ring: `TorusGeometry(0.38, 0.04, 6, 16)` rotated -PI/2 on X at y 0.03, color 0xffd84a; enemy ring color 0xff4a4a.
- Use `MeshStandardMaterial({ color, flatShading: true })`. Share geometries in a module-level cache; materials per color are cached too.
- `group.userData.unitId = unit.id`.
Export `placeUnitMesh(mesh, grid, unit)` -> sets mesh position from `tileToWorld(unit.x, unit.y)` for x/z and `tileTopY(tile)` for y, where `tile = grid.tiles[unit.y * grid.w + unit.x]`.
Export `setUnitMeshState(mesh, unit)` -> `mesh.visible = unit.alive`; scale the group to 0.85 on all axes when `unit.acted`, otherwise 1.
Done when `npm run build` passes (no tests).
