// 데모 지도: 12x12 순수 격자 생성 (three/DOM 없음)
import { createGrid, setTile } from './grid.js';

export function createDemoMap() {
  const grid = createGrid(12, 12);

  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      setTile(grid, x, y, { type: 'grass' });
    }
  }

  for (let x = 4; x <= 7; x++) {
    setTile(grid, x, 5, { type: 'stone', h: 1 });
  }

  for (let x = 5; x <= 6; x++) {
    setTile(grid, x, 4, { type: 'stone', h: 2 });
  }

  for (let y = 2; y <= 4; y++) {
    setTile(grid, 3, y, { type: 'wall', h: 1, blocked: true });
  }

  for (let x = 8; x <= 9; x++) {
    for (let y = 8; y <= 9; y++) {
      setTile(grid, x, y, { type: 'water', h: 0, blocked: true });
    }
  }

  return grid;
}
