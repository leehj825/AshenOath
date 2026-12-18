// story.js 테스트

import { describe, it, expect } from 'vitest';
import { STORY, getZoneIntro, getBossIntro } from '../src/entities/story.js';

const SPEAKERS = ['알드릭', '보린', '리라', '미라', '세렌', '카엘', '내레이션'];

function checkLines(lines) {
  for (const line of lines) {
    expect(SPEAKERS).toContain(line.speaker);
    expect(typeof line.text).toBe('string');
    expect(line.text.length).toBeGreaterThan(0);
    expect(line.text.length).toBeLessThan(40);
  }
}

describe('STORY', () => {
  it('intro has 5 lines', () => {
    expect(STORY.intro).toHaveLength(5);
  });

  it('zoneIntro and bossIntro have length 5', () => {
    expect(STORY.zoneIntro).toHaveLength(5);
    expect(STORY.bossIntro).toHaveLength(5);
  });

  it('ending has 6 lines', () => {
    expect(STORY.ending).toHaveLength(6);
  });

  it('all lines have valid speakers and short text', () => {
    checkLines(STORY.intro);
    checkLines(STORY.defeat);
    checkLines(STORY.ending);
    for (const group of STORY.zoneIntro) checkLines(group);
    for (const group of STORY.bossIntro) checkLines(group);
  });

  it('defeat has 2 narration lines', () => {
    expect(STORY.defeat).toHaveLength(2);
    for (const line of STORY.defeat) expect(line.speaker).toBe('내레이션');
  });

  it('getZoneIntro(9) is an empty array', () => {
    expect(getZoneIntro(9)).toEqual([]);
  });

  it('zone 3 intro mentions 불씨 요새', () => {
    const text = STORY.zoneIntro[3].map((l) => l.text).join('');
    expect(text).toContain('불씨 요새');
  });
});
