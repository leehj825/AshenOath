// Tests for src/config.js
import { describe, it, expect } from 'vitest';
import { CONFIG } from '../src/config.js';

describe('CONFIG', () => {
  it('is frozen', () => {
    expect(Object.isFrozen(CONFIG)).toBe(true);
  });

  it('TILE is 1', () => {
    expect(CONFIG.TILE).toBe(1);
  });

  it('ashfield fogDensity is a number', () => {
    expect(typeof CONFIG.zones.ashfield.fogDensity).toBe('number');
  });

  it('torch.max is 10', () => {
    expect(CONFIG.torch.max).toBe(10);
  });

  it('reinforce.maxTotal is 6', () => {
    expect(CONFIG.reinforce.maxTotal).toBe(6);
  });

  it('camp.perBattle is 2', () => {
    expect(CONFIG.camp.perBattle).toBe(2);
  });

  it('camp is frozen', () => {
    expect(Object.isFrozen(CONFIG.camp)).toBe(true);
  });

  it('campaign.zoneCount is 5', () => {
    expect(CONFIG.campaign.zoneCount).toBe(5);
  });

  it('campaign.endless.maxCount is 10', () => {
    expect(CONFIG.campaign.endless.maxCount).toBe(10);
  });

  it('campaign.playerStarts has 6 entries', () => {
    expect(CONFIG.campaign.playerStarts.length).toBe(6);
  });

  it('campaign.endless is frozen', () => {
    expect(Object.isFrozen(CONFIG.campaign.endless)).toBe(true);
  });
});
