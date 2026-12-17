milestone: M1
Overwrite `src/core/scene.js` (render file, uses three). `import * as THREE from 'three'; import { CONFIG } from '../config.js';`
Export `createScene(canvas)` returning `{ renderer, scene, camera, light, render, resize, setZone, setTarget }`:
- `renderer = new THREE.WebGLRenderer({ canvas, antialias: true })`, `setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
- `scene = new THREE.Scene()`; `camera = new THREE.PerspectiveCamera(CONFIG.camera.fov, 1, CONFIG.camera.near, CONFIG.camera.far)`.
- `light = new THREE.DirectionalLight()` at position (6, 12, 4); add it and a `THREE.AmbientLight` to the scene. Keep the ambient light as `scene.userData.ambient`.
- `setTarget(x, y, z)`: stores target in `scene.userData.target = new THREE.Vector3(x,y,z)`, sets `camera.position` = target + CONFIG.camera.offset (x,y,z), then `camera.lookAt(target)`.
- `setZone(name)`: reads `CONFIG.zones[name]`; sets `scene.background = new THREE.Color(z.sky)`, `scene.fog = new THREE.FogExp2(z.fog, z.fogDensity)`, `light.color.set(z.lightColor)`, `light.intensity = z.lightIntensity`, ambient color `z.ambient`. Does nothing if the zone is missing.
- `resize()`: `renderer.setSize(innerWidth, innerHeight, false)`, `camera.aspect = innerWidth / innerHeight`, `camera.updateProjectionMatrix()`.
- `render()`: `renderer.render(scene, camera)`.
- Call `setZone('ashfield')`, `setTarget(0,0,0)` and `resize()` once before returning.
Done when `npm run build` passes (no tests for this file).
