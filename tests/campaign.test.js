// campaign 진행/무한 회랑 테스트

import { describe, it, expect } from 'vitest';
import {
  createCampaign,
  nodeId,
  getCurrentNode,
  completeNode,
  startEndless,
  completeEndless,
  isNodeAvailable,
} from '../src/core/campaign.js';

describe('campaign', () => {
  it('new campaign is at 0-0 type battle', () => {
    const c = createCampaign();
    expect(c.zoneIndex).toBe(0);
    expect(c.nodeIndex).toBe(0);
    expect(c.cleared).toEqual([]);
    expect(c.finished).toBe(false);
    expect(c.endlessUnlocked).toBe(false);
    expect(c.endless).toBe(false);
    expect(c.depth).toBe(0);
    expect(c.battles).toBe(0);
    expect(nodeId(0, 0)).toBe('0-0');
    expect(getCurrentNode(c).nodeType).toBe('battle');
  });

  it('completeNode x2 reaches 0-2 boss', () => {
    const c = createCampaign();
    completeNode(c);
    expect(c.nodeIndex).toBe(1);
    completeNode(c);
    expect(c.zoneIndex).toBe(0);
    expect(c.nodeIndex).toBe(2);
    expect(getCurrentNode(c).nodeType).toBe('boss');
  });

  it('boss completion returns zoneCleared and moves to zone 1 node 0', () => {
    const c = createCampaign();
    completeNode(c);
    completeNode(c);
    const res = completeNode(c);
    expect(res.zoneCleared).toBe(true);
    expect(res.campaignCleared).toBe(false);
    expect(c.zoneIndex).toBe(1);
    expect(c.nodeIndex).toBe(0);
  });

  it('completing 15 nodes finishes campaign', () => {
    const c = createCampaign();
    let last = null;
    for (let i = 0; i < 15; i++) last = completeNode(c);
    expect(c.finished).toBe(true);
    expect(c.endlessUnlocked).toBe(true);
    expect(last.campaignCleared).toBe(true);
    expect(c.battles).toBe(15);
  });

  it('cleared has 15 unique ids', () => {
    const c = createCampaign();
    for (let i = 0; i < 15; i++) completeNode(c);
    expect(c.cleared.length).toBe(15);
    expect(new Set(c.cleared).size).toBe(15);
  });

  it('startEndless false before finishing, true after', () => {
    const c = createCampaign();
    expect(startEndless(c)).toBe(false);
    for (let i = 0; i < 15; i++) completeNode(c);
    expect(startEndless(c)).toBe(true);
    expect(c.endless).toBe(true);
    expect(c.depth).toBe(0);
  });

  it('completeEndless increments depth and battles', () => {
    const c = createCampaign();
    for (let i = 0; i < 15; i++) completeNode(c);
    startEndless(c);
    expect(c.battles).toBe(15);
    completeEndless(c);
    expect(c.depth).toBe(1);
    expect(c.battles).toBe(16);
    completeEndless(c);
    expect(c.depth).toBe(2);
    expect(c.battles).toBe(17);
  });

  it('completeNode does nothing while endless', () => {
    const c = createCampaign();
    for (let i = 0; i < 15; i++) completeNode(c);
    startEndless(c);
    completeEndless(c);
    const battlesBefore = c.battles;
    const clearedBefore = c.cleared.length;
    const depthBefore = c.depth;
    const res = completeNode(c);
    expect(res).toEqual({ zoneCleared: false, campaignCleared: false });
    expect(c.battles).toBe(battlesBefore);
    expect(c.cleared.length).toBe(clearedBefore);
    expect(c.depth).toBe(depthBefore);
    expect(c.zoneIndex).toBe(4);
    expect(c.nodeIndex).toBe(2);
  });

  it('isNodeAvailable current true, next false', () => {
    const c = createCampaign();
    expect(isNodeAvailable(c, 0, 0)).toBe(true);
    expect(isNodeAvailable(c, 0, 1)).toBe(false);
  });
});
