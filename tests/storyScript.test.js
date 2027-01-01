import { describe, it, expect } from 'vitest';
import { visibleLines } from '../src/story/conditions.js';
import { getEnding } from '../src/entities/story.js';
import { PROLOGUE } from '../src/story/prologue.js';
import { PROLOGUE_SCRIPT } from '../src/story/prologueScene.js';

const text = (ls) => ls.map((l) => l.text).join('|');

describe('대본', () => {
  it('프롤로그 컷신이 모든 대사를 순서대로 보여준다', () => {
    const said = PROLOGUE_SCRIPT.filter((s) => s.say).map((s) => s.say.text);
    expect(said).toEqual(PROLOGUE.map((l) => l.text));
  });

  it('조건부 줄은 조건이 맞을 때만 남는다', () => {
    const lines = [{ text: 'a' }, { text: 'b', if: 'seren_spared' }, { text: 'c', if: 'kael' }];
    expect(text(visibleLines(lines, { flags: {}, party: [] }))).toBe('a');
    expect(text(visibleLines(lines, { flags: { seren_fate: 'spared' }, party: [{ charId: 'kael' }] }))).toBe('a|b|c');
  });

  it('후일담은 결말과 세렌의 운명에 따라 다르다', () => {
    const of = (fate, choice) => text(getEnding({ flags: { seren_fate: fate } }, choice));
    const all = ['relight', 'extinguish'].flatMap((c) => [of('slain', c), of('spared', c)]);
    expect(new Set(all).size).toBe(4);
  });
});
