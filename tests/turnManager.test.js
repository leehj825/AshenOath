// turnManager 테스트
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createState, createUnit } from '../src/core/state.js';
import {
  checkWinner,
  startPhase,
  isPhaseOver,
  endPhase,
} from '../src/core/turnManager.js';

function makeState() {
  const grid = createGrid(4, 4);
  const p = createUnit('p', 'warrior', 0, 0, 'Hero');
  const e = createUnit('e', 'goblin', 3, 3, 'Goblin');
  return createState(grid, [p, e]);
}

describe('checkWinner', () => {
  it('returns null with both teams alive', () => {
    const state = makeState();
    expect(checkWinner(state)).toBe(null);
  });

  it("returns 'player' when the only enemy is dead", () => {
    const state = makeState();
    state.units[1].alive = false;
    expect(checkWinner(state)).toBe('player');
    expect(state.winner).toBe('player');
  });

  it("returns 'enemy' when player units are dead", () => {
    const state = makeState();
    state.units[0].alive = false;
    expect(checkWinner(state)).toBe('enemy');
    expect(state.winner).toBe('enemy');
  });
});

describe('startPhase', () => {
  it("resets acted for the team's alive units", () => {
    const state = makeState();
    const p = state.units[0];
    p.acted = true;
    p.moved = true;
    startPhase(state, 'player');
    expect(state.phase).toBe('player');
    expect(p.acted).toBe(false);
    expect(p.moved).toBe(false);
  });
});

describe('isPhaseOver', () => {
  it('is false until every unit has acted, then true', () => {
    const state = makeState();
    startPhase(state, 'player');
    expect(isPhaseOver(state)).toBe(false);
    state.units[0].acted = true;
    expect(isPhaseOver(state)).toBe(true);
  });
});

describe('endPhase', () => {
  it('player -> enemy, turn stays 1', () => {
    const state = makeState();
    startPhase(state, 'player');
    endPhase(state);
    expect(state.phase).toBe('enemy');
    expect(state.turn).toBe(1);
  });

  it('enemy -> player, turn becomes 2', () => {
    const state = makeState();
    startPhase(state, 'enemy');
    endPhase(state);
    expect(state.phase).toBe('player');
    expect(state.turn).toBe(2);
  });

  it('does nothing when a winner exists', () => {
    const state = makeState();
    state.units[1].alive = false;
    startPhase(state, 'player');
    endPhase(state);
    expect(state.phase).toBe('player');
    expect(state.turn).toBe(1);
    expect(state.winner).toBe('player');
  });
});
