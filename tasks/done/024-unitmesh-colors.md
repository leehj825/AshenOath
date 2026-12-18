milestone: M3
Edit `src/entities/unitMesh.js` (render file, under 80 lines; read it fully). Change only:
1) Add colors by classId to the existing color table: mage already exists; add goblin_shaman 0x7a5ac8, ogre 0x7a5a3a, ash_knight 0x55555f, ash_lord 0x2a1a30.
2) Add a size table: ogre 1.5, ash_knight 1.4, ash_lord 1.6; every other class 1. `createUnitMesh` sets `group.userData.baseScale` to that number and `group.scale.setScalar(baseScale)`.
3) In `setUnitMeshState`, the acted scale becomes `baseScale * 0.85`, else `baseScale` (read `mesh.userData.baseScale ?? 1`).
Done when `npm run build` passes (no tests).
