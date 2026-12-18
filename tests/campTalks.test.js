// 순수 야영 대화 단위 테스트 (campTalks.js)
import { describe, it, expect } from 'vitest';
import { CAMP_TALKS, pickCampTalk } from '../src/entities/campTalks.js';

const NAMES = ['알드릭', '보린', '리라', '미라', '세렌', '카엘'];

describe('CAMP_TALKS', () => {
  it('has at least 14 talks', () => {
    expect(CAMP_TALKS.length).toBeGreaterThanOrEqual(14);
  });

  it('ids are talk1..talk14', () => {
    CAMP_TALKS.forEach((t, i) => expect(t.id).toBe(`talk${i + 1}`));
  });

  it('every talk has 4-6 lines', () => {
    CAMP_TALKS.forEach((t) => {
      expect(t.lines.length).toBeGreaterThanOrEqual(4);
      expect(t.lines.length).toBeLessThanOrEqual(6);
    });
  });

  it('every speaker is one of the 6 names', () => {
    CAMP_TALKS.forEach((t) =>
      t.lines.forEach((l) => expect(NAMES).toContain(l.speaker))
    );
  });

  it('every text is a non-empty string under 40 chars', () => {
    CAMP_TALKS.forEach((t) =>
      t.lines.forEach((l) => {
        expect(typeof l.text).toBe('string');
        expect(l.text.length).toBeGreaterThan(0);
        expect(l.text.length).toBeLessThan(40);
      })
    );
  });
});

describe('pickCampTalk', () => {
  it('rng () => 0 -> talk1', () => {
    expect(pickCampTalk(() => 0).id).toBe('talk1');
  });
  it('rng () => 0.999 -> talk14', () => {
    expect(pickCampTalk(() => 0.999).id).toBe('talk14');
  });
});

export default { NAMES };
