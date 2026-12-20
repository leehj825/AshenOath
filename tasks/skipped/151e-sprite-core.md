milestone: M13
check: node -e "import('./src/entities/sprites.js').then(m=>{const d=new Uint8ClampedArray([10,240,20,255,200,30,30,255]);m.keyOut(d);process.exit(d[3]===0&&d[7]===255&&typeof m.spriteUrl==='function'&&typeof m.createSprite==='function'?0:1)}).catch(e=>{console.error(e);process.exit(1)})"
Do NOT write new tests; existing tests must pass. Small targeted edits.

Create ONLY `src/entities/sprites.js` (imports: `* as THREE from 'three'`). Character images live in `src/assets/sprites/<classId>.png`, drawn on a flat bright green background.
1. Collect URLs exactly like this (must not crash under plain node):
   let FILES = {};
   try { FILES = import.meta.glob('../assets/sprites/*.png', { eager: true, query: '?url', import: 'default' }); } catch {}
2. export function spriteUrl(classId): the URL whose path ends with `/<classId>.png`, else null.
3. export function keyOut(data): data is RGBA Uint8ClampedArray. For each pixel, if g > 90 and g > r * 1.35 and g > b * 1.35 set alpha to 0. Otherwise if g > max(r, b) set g = max(r, b) (removes green fringe).
4. export function createSprite(classId, height = 1.5): returns null if no URL. Otherwise returns a THREE.Sprite immediately (material transparent, alphaTest 0.1, visible = false), then loads the image with `new Image()`; on load draw it to a canvas, keyOut the ImageData, crop the canvas to the bounding box of non-transparent pixels, set material.map = new THREE.CanvasTexture(cropped) with colorSpace = THREE.SRGBColorSpace, needsUpdate, scale.set(height * w / h, height, 1), visible = true. sprite.center.set(0.5, 0) so the feet are at the origin.
