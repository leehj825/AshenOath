// 파티 멤버 생성: 캐릭터 데이터 + 직업 스탯/스킬 + 고유 특성 (M17, three/DOM 없음)
import { createUnit } from './state.js';
import { CHARACTERS, PROTAGONIST } from '../entities/characters.js';
import { JOBS } from '../entities/jobs.js';
import { applyTrait } from '../entities/traits.js';

export const PARTY_MAX = 5;

function applyDelta(u, delta) {
  for (const [k, v] of Object.entries(delta)) {
    u[k] += v;
    if (k === 'maxHp') u.hp += v;
    if (k === 'maxMp') u.mp += v;
  }
}

export function createPartyUnit({ charId, jobId }, x = 0, y = 0) {
  const c = CHARACTERS[charId];
  const jid = jobId ?? c.startJob;
  const job = JOBS[jid];
  if (!c || !job) throw new Error('unknown party unit ' + charId + '/' + jid);
  const u = createUnit(charId, job.classId, x, y, c.name);
  u.charId = charId;
  u.jobId = jid;
  u.jobLog = [];
  u.owned = [jid];
  u.lost = [];
  u.fusions = 0;
  u.appearance = c.appearance;
  u.level = 1;
  applyDelta(u, job.delta);
  if (job.skill) u.skills.push(job.skill);
  applyTrait(u);
  return u;
}

export function initialParty() {
  return [
    createPartyUnit({ charId: 'kailen', jobId: 'warrior' }, 0, 0),
    createPartyUnit({ charId: 'bran', jobId: 'warrior' }, 0, 0),
  ];
}

export { PROTAGONIST };
