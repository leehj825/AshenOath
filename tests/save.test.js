// save.js 테스트

import { describe, it, expect } from 'vitest';
import { SAVE_KEY, saveCampaign, loadCampaign, clearSave } from '../src/core/save.js';
import { createCampaign, completeNode } from '../src/core/campaign.js';

function fakeStorage() {
  return {
    data: {},
    getItem(k) {
      return k in this.data ? this.data[k] : null;
    },
    setItem(k, v) {
      this.data[k] = String(v);
    },
    removeItem(k) {
      delete this.data[k];
    },
  };
}

describe('save', () => {
  it('round trips a campaign', () => {
    const storage = fakeStorage();
    const c = createCampaign();
    completeNode(c);
    expect(saveCampaign(storage, c)).toBe(true);
    expect(loadCampaign(storage)).toEqual(c);
  });

  it('load from empty storage is null', () => {
    const storage = fakeStorage();
    expect(loadCampaign(storage)).toBeNull();
  });

  it('invalid JSON is null', () => {
    const storage = fakeStorage();
    storage.data[SAVE_KEY] = '{ not json';
    expect(loadCampaign(storage)).toBeNull();
  });

  it('JSON missing cleared is null', () => {
    const storage = fakeStorage();
    storage.data[SAVE_KEY] = JSON.stringify({ zoneIndex: 0, nodeIndex: 0, depth: 0, finished: false, endlessUnlocked: false, endless: false });
    expect(loadCampaign(storage)).toBeNull();
  });

  it('setItem throwing makes saveCampaign return false', () => {
    const storage = fakeStorage();
    storage.setItem = () => {
      throw new Error('full');
    };
    expect(saveCampaign(storage, createCampaign())).toBe(false);
  });

  it('clearSave then load gives null', () => {
    const storage = fakeStorage();
    saveCampaign(storage, createCampaign());
    clearSave(storage);
    expect(loadCampaign(storage)).toBeNull();
  });
});
