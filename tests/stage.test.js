// 컷신 무대: 배우가 서고 걷는 바닥은 평평해야 한다
import { describe, it, expect } from 'vitest';
import { rampartTile, cryptTile } from '../src/core/stage.js';
import { PROLOGUE_SCRIPT } from '../src/story/prologueScene.js';

describe('prologue stages', () => {
  it('keeps every actor position and walk on flat ground', () => {
    const spots = [];
    let tile = rampartTile;
    const at = {};
    for (const step of PROLOGUE_SCRIPT) {
      if (step.backdrop) tile = step.backdrop === 'crypt' ? cryptTile : rampartTile;
      if (step.set) { at[step.set.id] = [step.set.x, step.set.z]; spots.push([tile, ...at[step.set.id]]); }
      if (step.walk) {
        const [sx, sz] = at[step.walk.id], [tx, tz] = step.walk.to;
        for (let t = 0; t <= 1; t += 0.1) spots.push([tile, sx + (tx - sx) * t, sz + (tz - sz) * t]);
        at[step.walk.id] = [tx, tz];
      }
    }
    for (const [fn, x, z] of spots) {
      // 들어오기 전 화면 밖(가장자리)에 서는 것은 빼고 본다
      if (Math.abs(x) >= 7) continue;
      expect(fn(Math.round(x), Math.round(z)).h, `${x},${z}`).toBe(0);
    }
  });
});
