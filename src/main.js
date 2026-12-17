// M1 데모 진입점: 씬/지도/피커/하이라이트/턴 루프 배선
import { createScene } from './core/scene.js';
import { createDemoMap } from './map/demoMap.js';
import { buildMap } from './map/mapRenderer.js';
import { createHighlighter } from './map/highlights.js';
import { createPicker } from './map/picking.js';
import { reachable, standableTiles } from './map/pathfinding.js';
import { getTile, tileToWorld } from './map/grid.js';
import { CONFIG } from './config.js';

const canvas = document.getElementById('game');
const hud = document.getElementById('hud');

const scene = createScene(canvas);
const grid = createDemoMap();
const mapGroup = buildMap(grid);
scene.scene.add(mapGroup);
const hi = createHighlighter(scene.scene, grid);
const pick = createPicker(scene.camera, canvas, mapGroup);

const c = tileToWorld(grid.w / 2, grid.h / 2, 0);
scene.setTarget(c.x, 0, c.z);

canvas.addEventListener('pointerdown', (e) => {
  const t = pick(e.clientX, e.clientY);
  if (!t) {
    hi.clear();
    return;
  }
  const reach = reachable(grid, t, 4, 1, {});
  hi.show(standableTiles(reach, []), 'move');
  const tile = getTile(grid, t.x, t.y);
  hud.textContent = 'Tile ' + t.x + ',' + t.y + '  h=' + tile.h + '  type=' + tile.type;
});

window.addEventListener('resize', scene.resize);

function frame() {
  scene.render();
  requestAnimationFrame(frame);
}
frame();
