// BFS 이동 범위 계산 (blocked·jump·move·적 유닛·ZOC 차단 반영, three/DOM 없음)
import { getTile, neighbors4, tileKey, terrainAt } from './grid.js';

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
    // 지형 비용이 다르므로 누적 비용이 가장 낮은 칸부터 확장
    queue.sort((m, n) => result.get(tileKey(m.x, m.y)).cost - result.get(tileKey(n.x, n.y)).cost);
    const a = queue.shift();
    const aEntry = result.get(tileKey(a.x, a.y));
    if (!aEntry) continue;
    const aTile = getTile(grid, a.x, a.y);
    if (!aTile) continue;
    const aCost = aEntry.cost;

    // 시작 타일은 항상 확장; ZOC 타일(시작 제외)은 확장하지 않음(진입만 가능)
    if (aEntry.from !== null && !opts.ignoreZoc && isZocTile(grid, a.x, a.y, opts.units, opts.team)) {
      continue;
    }

    for (const b of neighbors4(grid, a.x, a.y)) {
      const bKey = tileKey(b.x, b.y);
      const bTile = getTile(grid, b.x, b.y);
      if (!bTile || bTile.blocked) continue;
      if (Math.abs(bTile.h - aTile.h) > jump) continue;
      const cost = aCost + terrainAt(grid, b.x, b.y).moveCost;
      if (cost > move) continue;
      if (result.has(bKey) && result.get(bKey).cost <= cost) continue;
      if (enemyAt(b.x, b.y)) continue;

      result.set(bKey, { x: b.x, y: b.y, cost, from: tileKey(a.x, a.y) });
      queue.push({ x: b.x, y: b.y });
    }
  }

  return result;
}

// neighbors4 중 team의 적(zoc === true)이 서 있는 칸이 있으면 ZOC 타일
export function isZocTile(grid, x, y, units, team) {
  if (!units) return false;
  for (const n of neighbors4(grid, x, y)) {
    for (const u of units) {
      if (u.x === n.x && u.y === n.y && u.team !== team && u.zoc === true) {
        return true;
      }
    }
  }
  return false;
}

// reach 값 중 유닛이 차지하지 않은 칸만 반환 (start cost 0도 포함)
export function standableTiles(reach, units) {
  const out = [];
  for (const v of reach.values()) {
    const occupied = units.some((u) => u.x === v.x && u.y === v.y);
    if (!occupied) out.push({ x: v.x, y: v.y });
  }
  return out;
}

// 시작의 이웃에서 목표까지 from 링크를 역추적; 목표 부재/시작이면 []
export function pathTo(reach, x, y) {
  const start = tileKey(x, y);
  const entry = reach.get(start);
  if (!entry || entry.from === null) return [];
  const path = [];
  let cur = start;
  while (cur !== null) {
    const e = reach.get(cur);
    if (!e || e.from === null) break;
    path.push({ x: e.x, y: e.y });
    cur = e.from;
  }
  path.reverse();
  return path;
}

// 목표 칸까지 지형을 돌아가는 실제 거리(이동 비용). 유닛은 무시한다.
// 직선거리만 보면 벽을 사이에 두고 서로 멈춰 서므로 접근 판단에는 이 값을 쓴다.
export function distanceField(grid, goal, jump) {
  const dist = new Map([[tileKey(goal.x, goal.y), 0]]);
  const queue = [{ x: goal.x, y: goal.y }];
  while (queue.length) {
    queue.sort((m, n) => dist.get(tileKey(m.x, m.y)) - dist.get(tileKey(n.x, n.y)));
    const a = queue.shift();
    const aTile = getTile(grid, a.x, a.y);
    const cost = dist.get(tileKey(a.x, a.y)) + terrainAt(grid, a.x, a.y).moveCost;
    for (const b of neighbors4(grid, a.x, a.y)) {
      const key = tileKey(b.x, b.y);
      const t = getTile(grid, b.x, b.y);
      if (t.blocked || Math.abs(t.h - aTile.h) > jump) continue;
      if (dist.has(key) && dist.get(key) <= cost) continue;
      dist.set(key, cost);
      queue.push(b);
    }
  }
  return (x, y) => dist.get(tileKey(x, y)) ?? Infinity;
}
