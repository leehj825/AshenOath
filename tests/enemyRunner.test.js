// core/enemyRunner.js runEnemyPhase 단위 테스트 (vitest, fake timers)
import { describe, it, expect, vi } from 'vitest';
import { createGrid } from '../src/map/grid.js';
import { createUnit, createState } from '../src/core/state.js';
import { runEnemyPhase } from '../src/core/enemyRunner.js';

describe('runEnemyPhase', () => {
  it('runs two goblins to completion and hands the phase to the player', () => {
    vi.useFakeTimers();
    const grid = createGrid(12, 12);
    const g1 = createUnit('g1', 'goblin', 0, 0);
    const g2 = createUnit('g2', 'goblin', 1, 0);
    const w = createUnit('w', 'warrior', 10, 10);
    const state = createState(grid, [g1, g2, w]);
    state.phase = 'enemy';

    let steps = 0;
    let dones = 0;
    const { } = runEnemyPhase(state, {
      onStep: () => {
        steps += 1;
      },
      onDone: () => {
        dones += 1;
      },
    });

    vi.advanceTimersByTime(2000);

    expect(dones).toBe(1);
    expect(steps).toBe(2);
    expect(state.phase).toBe('player');
    expect(g1.acted).toBe(true);
    expect(g2.acted).toBe(true);
  });

  it('stops immediately when a winner is already set before the first tick', () => {
    vi.useFakeTimers();
    const grid = createGrid(12, 12);
    const g = createUnit('g', 'goblin', 0, 0);
    const w = createUnit('w', 'warrior', 10, 10);
    const state = createState(grid, [g, w]);
    state.phase = 'enemy';
    state.winner = 'enemy';

    let dones = 0;
    runEnemyPhase(state, { onDone: () => (dones += 1) });

    vi.advanceTimersByTime(2000);

    expect(dones).toBe(1);
    expect(g.x).toBe(0);
    expect(g.y).toBe(0);
  });

  it('cancel() before the first tick prevents onDone', () => {
    vi.useFakeTimers();
    const grid = createGrid(12, 12);
    const g = createUnit('g', 'goblin', 0, 0);
    const w = createUnit('w', 'warrior', 10, 10);
    const state = createState(grid, [g, w]);
    state.phase = 'enemy';

    let dones = 0;
    const handle = runEnemyPhase(state, { onDone: () => (dones += 1) });
    handle.cancel();

    vi.advanceTimersByTime(2000);

    expect(dones).toBe(0);
    expect(g.acted).toBe(false);
  });
});
