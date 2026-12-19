// 순수 횃불/시야: 시야 반경·가시칸 집합·횃불 소모/회복 (three/DOM 없음)
import { CONFIG } from '../config.js';
import { tileKey, inBounds, manhattan } from '../map/grid.js';

export function sightRadius(state) {
  const mods = state.modifiers || {};
  const r = CONFIG.torch.sightMin + Math.ceil(state.torch * CONFIG.torch.sightPerTorch);
  return Math.max(0, r - (mods.sightPenalty || 0));
}

export function visibleSet(state) {
  const { grid, units } = state;
  const r = sightRadius(state);
  const seen = new Set();
  for (const u of units) {
    if (!u.alive || u.team !== 'player') continue;
    for (let y = 0; y < grid.h; y++) {
      for (let x = 0; x < grid.w; x++) {
        if (inBounds(grid, x, y) && manhattan(u.x, u.y, x, y) <= r) {
          seen.add(tileKey(x, y));
        }
      }
    }
  }
  return seen;
}

export function isVisible(state, x, y) {
  return visibleSet(state).has(tileKey(x, y));
}

export function drainTorch(state) {
  const mods = state.modifiers || {};
  const amount = 1 + (mods.torchDecay || 0);
  state.torch = Math.max(0, state.torch - amount);
  return state.torch;
}

export function refillTorch(state, amount) {
  state.torch = Math.min(CONFIG.torch.max, state.torch + amount);
  return state.torch;
}
