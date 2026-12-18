// 순수 야영 대화 단위 테스트 (campTalks.js)
import { describe, it, expect } from 'vitest';
import { CAMP_TALKS, pickCampTalk } from '../src/entities/campTalks.js';

const NAMES = ['알드릭', '보린', '리라', '미라', '세렌', '카엘'];

describe('CAMP_TALKS', () => {
  it('has exactly 6 talks', () => {
    expect(CAMP_TALKS).toHaveLength(6);
  });

  it('ids are talk1..talk6', () => {
    CAMP_TALKS.forEach((t, i) => expect(t.id).toBe(`talk${i + 1}`));
  });

  it('every talk has exactly 3 lines', () => {
    CAMP_TALKS.forEach((t) => expect(t.lines).toHaveLength(3));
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
  it('rng () => 0.999 -> talk6', () => {
    expect(pickCampTalk(() => 0.999).id).toBe('talk6');
  });
});

export default { NAMES };
