// mapgen.js 단위 테스트 (vitest)
import { describe, it, expect } from 'vitest';
import { generateMap } from '../src/map/mapgen.js';
import { getTile, neighbors4 } from '../src/map/grid.js';
import { CONFIG } from '../src/config.js';

const THEMES = ['ashfield', 'thornwood', 'crypt', 'fortress', 'throne'];
const { mapW, mapH, enemyArea, spawns } = CONFIG.campaign;

function floodReach(grid, sx, sy) {
  const seen = new Set();
  const q = [[sx, sy]];
  seen.add(`${sx},${sy}`);
  while (q.length) {
    const [x, y] = q.shift();
    for (const n of neighbors4(grid, x, y)) {
      const k = `${n.x},${n.y}`;
      if (seen.has(k)) continue;
      const t = getTile(grid, n.x, n.y);
      if (!t || t.blocked) continue;
      seen.add(k);
      q.push([n.x, n.y]);
    }
  }
  return seen;
}

function inPlayerArea(x, y) {
  return x >= 0 && x <= 3 && y >= 12 && y <= 15;
}

function inEnemyArea(x, y, area) {
  return x >= area.x0 && x <= area.x1 && y >= area.y0 && y <= area.y1;
}

describe('mapgen', () => {
  it('사이즈는 16x16', () => {
    const g = generateMap(1, 'ashfield');
    expect(g.w).toBe(16);
    expect(g.h).toBe(16);
    expect(g.tiles.length).toBe(256);
  });

  it('같은 시드+테마는 결정론적', () => {
    const a = generateMap(7, 'crypt');
    const b = generateMap(7, 'crypt');
    expect(JSON.stringify(a.tiles)).toBe(JSON.stringify(b.tiles));
  });

  it('서로 다른 시드는 적어도 하나 다름', () => {
    const refs = [];
    for (let s = 1; s <= 5; s++) refs.push(JSON.stringify(generateMap(s, 'fortress').tiles));
    let diff = false;
    for (let i = 1; i < refs.length; i++) {
      if (refs[i] !== refs[i - 1]) diff = true;
    }
    expect(diff).toBe(true);
  });

  it('player/enemy 영역은 항상 비차단 (seed 1..30, 5테마)', () => {
    for (let s = 1; s <= 30; s++) {
      for (const th of THEMES) {
        const g = generateMap(s, th);
        for (let y = 0; y < mapH; y++) {
          for (let x = 0; x < mapW; x++) {
            const t = getTile(g, x, y);
            if (inPlayerArea(x, y) || inEnemyArea(x, y, enemyArea)) {
              expect(t.blocked).toBe(false);
            }
          }
        }
      }
    }
  });

  it('flood (1,13)가 (13,2) 도달 (seed 1..30)', () => {
    for (let s = 1; s <= 30; s++) {
      const g = generateMap(s, 'throne');
      const seen = floodReach(g, 1, 13);
      expect(seen.has('13,2')).toBe(true);
    }
  });

  it('spawn 타일은 비차단', () => {
    for (let s = 1; s <= 30; s++) {
      const g = generateMap(s, 'ashfield');
      for (const [x, y] of spawns) {
        expect(getTile(g, x, y).blocked).toBe(false);
      }
    }
  });

  it('crypt base type은 stone, ashfield base type은 grass', () => {
    const c = generateMap(3, 'crypt');
    const a = generateMap(3, 'ashfield');
    let cStone = false;
    let aGrass = false;
    for (let y = 0; y < mapH; y++) {
      for (let x = 0; x < mapW; x++) {
        const ct = getTile(c, x, y);
        if (ct.type === 'stone' && !ct.blocked) cStone = true;
        const at = getTile(a, x, y);
        if (at.type === 'grass' && !at.blocked) aGrass = true;
      }
    }
    expect(cStone).toBe(true);
    expect(aGrass).toBe(true);
  });
});
