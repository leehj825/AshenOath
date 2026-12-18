// turnManager 테스트
import { describe, it, expect } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createState, createUnit, unitAt } from '../src/core/state.js';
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

describe('endPhase torch & reinforcement', () => {
  function makeState(rng = () => 0) {
    const grid = createGrid(12, 12);
    const p = createUnit('p', 'warrior', 0, 0, 'Hero');
    const e = createUnit('e', 'goblin', 0, 1, 'Goblin');
    return createState(grid, [p, e], {
      spawns: [{ x: 11, y: 0 }],
      rng,
    });
  }

  it('drains the torch on a new round', () => {
    const state = makeState();
    startPhase(state, 'enemy');
    endPhase(state);
    expect(state.torch).toBe(9);
  });

  it('rolls reinforcement at turn 10 with rng 0', () => {
    const state = makeState(() => 0);
    state.turn = 9;
    startPhase(state, 'enemy');
    endPhase(state);
    expect(state.turn).toBe(10);
    expect(unitAt(state, 11, 0)).not.toBeNull();
  });

  it('does not reinforce when the roll misses', () => {
    const state = makeState(() => 0.99);
    state.turn = 9;
    startPhase(state, 'enemy');
    endPhase(state);
    expect(unitAt(state, 11, 0)).toBeNull();
  });

  it('does not change the torch when ending the player phase', () => {
    const state = makeState();
    startPhase(state, 'player');
    const before = state.torch;
    endPhase(state);
    expect(state.torch).toBe(before);
  });

  it('does nothing when a winner already exists', () => {
    const state = makeState();
    state.units[1].alive = false;
    startPhase(state, 'player');
    const torch = state.torch;
    const turn = state.turn;
    endPhase(state);
    expect(state.torch).toBe(torch);
    expect(state.turn).toBe(turn);
    expect(state.winner).toBe('player');
  });
});

describe('startPhase chant resolution', () => {
  function makeChantState(goblinHp) {
    const grid = createGrid(8, 8);
    const mage = createUnit('m', 'mage', 0, 0, 'Mage');
    const goblin = createUnit('g', 'goblin', 3, 0, 'Goblin');
    goblin.hp = goblinHp;
    const state = createState(grid, [mage, goblin]);
    mage.chant = { skillId: 'fireball', tx: 3, ty: 0 };
    return state;
  }

  it('damages the goblin and consumes the chant', () => {
    const state = makeChantState(30);
    startPhase(state, 'player');
    expect(state.units[1].hp).toBe(14);
    expect(state.events.length).toBe(1);
    expect(state.units[0].chant).toBe(null);
    expect(state.units[0].acted).toBe(true);
  });

  it("does not resolve the player mage's chant during enemy phase", () => {
    const state = makeChantState(30);
    startPhase(state, 'enemy');
    expect(state.units[0].chant).not.toBe(null);
    expect(state.events.length).toBe(0);
  });

  it('a chant that kills the last enemy sets winner to player', () => {
    const state = makeChantState(10);
    startPhase(state, 'player');
    expect(state.winner).toBe('player');
  });

  it('a mage without a chant stays unacted after startPhase', () => {
    const state = makeChantState(30);
    state.units[0].chant = null;
    startPhase(state, 'player');
    expect(state.units[0].acted).toBe(false);
  });
});
