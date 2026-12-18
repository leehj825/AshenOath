// zones 데이터 테스트

import { describe, it, expect } from 'vitest';
import { ZONES, getZone } from '../src/entities/zones.js';
import { getClass } from '../src/entities/classes.js';

describe('ZONES', () => {
  it('5개 권역', () => {
    expect(ZONES).toHaveLength(5);
  });

  it('zone 4 boss는 ash_lord', () => {
    expect(ZONES[4].boss).toBe('ash_lord');
  });

  it('모든 pool/boss classId 존재', () => {
    for (const zone of ZONES) {
      for (const id of zone.pool) expect(getClass(id)).toBeTruthy();
      expect(getClass(zone.boss)).toBeTruthy();
    }
  });

  it('모든 pool class의 team은 enemy', () => {
    for (const zone of ZONES) {
      for (const id of zone.pool) expect(getClass(id).team).toBe('enemy');
    }
  });

  it('getZone(7)는 crypt', () => {
    expect(getZone(7).id).toBe('crypt');
  });

  it('getZone(-1)는 ashfield', () => {
    expect(getZone(-1).id).toBe('ashfield');
  });
});
