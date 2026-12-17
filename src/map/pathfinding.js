// BFS 이동 범위 계산 (blocked·jump·move·적 유닛 차단 반영, three/DOM 없음)
import { getTile, neighbors4, tileKey } from './grid.js';

export function reachable(grid, start, move, jump, opts = {}) {
  const result = new Map();
  result.set(tileKey(start.x, start.y), {
    x: start.x,
    y: start.y,
    cost: 0,
    from: null,
  });

  const enemyAt = (x, y) =>
    !!opts.units &&
    opts.units.some((u) => u.x === x && u.y === y && u.team !== opts.team);

  const queue = [{ x: start.x, y: start.y }];

  while (queue.length) {
    const a = queue.shift();
    const aTile = getTile(grid, a.x, a.y);
    if (!aTile) continue;
    const aCost = result.get(tileKey(a.x, a.y)).cost;

    for (const b of neighbors4(grid, a.x, a.y)) {
      const bKey = tileKey(b.x, b.y);
      if (result.has(bKey)) continue;
      const bTile = getTile(grid, b.x, b.y);
      if (!bTile || bTile.blocked) continue;
      if (Math.abs(bTile.h - aTile.h) > jump) continue;
      if (aCost + 1 > move) continue;
      if (enemyAt(b.x, b.y)) continue;

      result.set(bKey, { x: b.x, y: b.y, cost: aCost + 1, from: tileKey(a.x, a.y) });
      queue.push({ x: b.x, y: b.y });
    }
  }

  return result;
}
