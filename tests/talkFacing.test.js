// 대화할 때 서로 바라보기
import { describe, it, expect } from 'vitest';
import { conversationFacing, angleTo, turnStep } from '../src/ui/talkFacing.js';

const at = (x, z) => ({ position: { x, z }, rotation: { y: 0 } });
const people = { 카일런: at(0, 0), 브란: at(2, 0), 세렌: at(0, 2), 미라: at(20, 20) };
const objOf = (name) => people[name] ?? null;
const names = (pairs) => pairs.map(({ obj, target }) => {
  const name = (o) => Object.keys(people).find((k) => people[k] === o);
  return `${name(obj)}>${name(target)}`;
});

describe('conversation facing', () => {
  const lines = [{ speaker: '카일런' }, { speaker: '브란' }, { speaker: '내레이션' }];

  it('turns speaker and listener toward each other', () => {
    expect(names(conversationFacing(lines, 0, objOf))).toEqual(['카일런>브란', '브란>카일런']);
    expect(names(conversationFacing(lines, 1, objOf))).toEqual(['브란>카일런', '카일런>브란']);
    expect(conversationFacing(lines, 2, objOf)).toEqual([]);
  });

  it('makes nearby companions look at a lone speaker, not far ones', () => {
    const pairs = conversationFacing([{ speaker: '카일런' }], 0, objOf, Object.values(people));
    expect(names(pairs)).toEqual(['카일런>브란', '브란>카일런', '세렌>카일런']);
  });

  it('turns the short way and finishes on the target angle', () => {
    const a = at(0, 0);
    const b = at(1, 0);
    expect(angleTo(a, b)).toBeCloseTo(Math.PI / 2);
    a.rotation.y = -Math.PI * 0.9;
    expect(turnStep(a, Math.PI * 0.9, 0.1)).toBe(false);
    expect(a.rotation.y).toBeLessThan(-Math.PI * 0.9);
    expect(turnStep(a, Math.PI * 0.9, 3)).toBe(true);
    expect(a.rotation.y).toBeCloseTo(Math.PI * 0.9);
  });
});
