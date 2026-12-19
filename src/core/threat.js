// 순수 적 위험 범위: 다음 턴에 모든 생존 적이 공격 가능한 타일 집합 (three/DOM 없음)
import { getMoveTiles } from '../combat/actions.js';
import { tileKey, inBounds, manhattan } from '../map/grid.js';

export function threatTiles(state) {
  const { grid, units } = state;
  const threat = new Set();
  for (const u of units) {
    if (!u.alive || u.team !== 'enemy') continue;
    const origins = getMoveTiles(state, u).concat([{ x: u.x, y: u.y }]);
    for (const o of origins) {
      for (let dx = -u.rangeMax; dx <= u.rangeMax; dx++) {
        for (let dy = -u.rangeMax; dy <= u.rangeMax; dy++) {
          const nx = o.x + dx;
          const ny = o.y + dy;
          if (!inBounds(grid, nx, ny)) continue;
          const d = manhattan(o.x, o.y, nx, ny);
          if (d >= u.rangeMin && d <= u.rangeMax) threat.add(tileKey(nx, ny));
        }
      }
    }
  }
  return threat;
}
