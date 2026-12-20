// 순수 "동료 어깨 너머 학습" 로직: 인접 공유흘로 기술 습득 (three/DOM 없음)
import { getSkill } from '../entities/skills.js';

export const LEARN_TURNS = 6;
export const MAX_LEARNED = 2;

export const BORROW = {
  p1: 'powerStrike',
  p2: 'shieldBash',
  p3: 'piercingShot',
  p4: 'emberThrow',
  p5: 'firstAid',
  p6: 'daggerThrow',
};

export function recordTogether(state) {
  const players = state.units.filter((u) => u.alive && u.team === 'player');
  const news = [];
  for (const u of players) {
    u.skills ??= [];
    u.learned ??= [];
    for (const a of players) {
      if (a === u) continue;
      const dist = Math.max(Math.abs(u.x - a.x), Math.abs(u.y - a.y));
      if (dist > 1) continue;
      u.together ??= {};
      u.together[a.id] = (u.together[a.id] ?? 0) + 1;
      const id = BORROW[a.id];
      if (
        id &&
        u.together[a.id] >= LEARN_TURNS &&
        !u.skills.includes(id) &&
        u.learned.length < MAX_LEARNED
      ) {
        u.skills.push(id);
        u.learned.push(id);
        const msg = `${u.name}: ${a.name}에게서 ${getSkill(id).name} 습득`;
        news.push(msg);
        state.log = state.log || [];
        state.log.push(msg);
        state.news = state.news || [];
        state.news.push(msg);
      }
    }
  }
  return news;
}

export default { recordTogether };
