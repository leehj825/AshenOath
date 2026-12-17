milestone: M1
Create `src/config.js` (pure, no imports). It exports ONE named const `CONFIG = Object.freeze({...})` with exactly these keys:
- `TILE: 1`, `HEIGHT_STEP: 0.5`
- `camera: Object.freeze({ fov: 40, offset: Object.freeze({ x: 9, y: 11, z: 9 }), near: 0.1, far: 200 })`
- `tileColors: Object.freeze({ floor: 0x6b6f5a, grass: 0x4f7a3a, stone: 0x77777f, water: 0x2f5f8f, wall: 0x3a3a42 })`
- `highlight: Object.freeze({ move: 0x4aa3ff, attack: 0xff4a4a, select: 0xffd84a, opacity: 0.55 })`
- `zones: Object.freeze({ ashfield: Object.freeze({ sky: 0x1a1a22, fog: 0x1a1a22, fogDensity: 0.02, lightColor: 0xffd9a0, lightIntensity: 1.6, ambient: 0x404050 }) })`
- `teams: Object.freeze({ PLAYER: 'player', ENEMY: 'enemy' })`
Also add a second export `export default CONFIG;`.
Then create `tests/config.test.js` with 3 tests: CONFIG is frozen, `CONFIG.TILE === 1`, `CONFIG.zones.ashfield.fogDensity` is a number.
Done when `npm test` passes.
