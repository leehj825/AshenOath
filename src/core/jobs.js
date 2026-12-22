// 직업 선택 로직: availableJobs/jobChoicePending/setJobDirect/chooseJob/ownedJobs/fuseJobs (M17, three/DOM 없음)
import { JOBS, JOB_LEVELS } from '../entities/jobs.js';
import { getClass } from '../entities/classes.js';
import { getPool } from './jobPool.js';

const NUM_KEYS = ['maxHp', 'maxMp', 'atk', 'def', 'mag', 'res', 'mov', 'jump', 'rangeMin', 'rangeMax'];

function unique(arr) {
  return [...new Set(arr)];
}

export function availableJobs(unit, flags) {
  const f = flags ?? {};
  const lost = unit.lost ?? [];
  const out = [];
  const pool = getPool(flags);
  for (const j of Object.values(JOBS)) {
    if (j.tier === 'hybrid') continue;
    if (lost.includes(j.id)) continue;
    if (j.tier === 'base') {
      if (pool && !pool.includes(j.id)) continue;
      out.push(j.id);
    } else if (j.tier === 'story' && f[j.ownerFlag] === unit.charId) {
      out.push(j.id);
    }
  }
  return out;
}

export function jobChoicePending(unit) {
  const count = JOB_LEVELS.filter((lv) => lv <= unit.level).length;
  return count > (unit.jobLog ?? []).length;
}

export function setJobDirect(unit, jobId) {
  const old = JOBS[unit.jobId];
  const nw = JOBS[jobId];
  const oc = getClass(old.classId);
  const nc = getClass(nw.classId);

  const oldMaxHp = unit.maxHp;
  const oldMaxMp = unit.maxMp;
  for (const k of NUM_KEYS) {
    unit[k] += (nc[k] - oc[k]) - (old.delta[k] ?? 0) + (nw.delta[k] ?? 0);
  }

  if (unit.maxHp - oldMaxHp > 0) unit.hp += unit.maxHp - oldMaxHp;
  if (unit.maxMp - oldMaxMp > 0) unit.mp += unit.maxMp - oldMaxMp;

  unit.hp = Math.min(Math.max(1, unit.hp), unit.maxHp);
  unit.mp = Math.min(Math.max(1, unit.mp), unit.maxMp);

  unit.zoc = nc.zoc;
  unit.classId = nw.classId;
  unit.jobId = jobId;

  unit.skills = unique([
    ...nc.skills,
    ...(nw.skill ? [nw.skill] : []),
    ...(unit.learned ?? []),
    ...(unit.subSkills ?? []),
  ]);
}

export function chooseJob(unit, jobId, flags) {
  if (!jobChoicePending(unit)) return false;
  if (!availableJobs(unit, flags).includes(jobId)) return false;
  setJobDirect(unit, jobId);
  (unit.jobLog ??= []).push(jobId);
  const owned = unit.owned ?? (unit.owned = []);
  if (!owned.includes(jobId)) owned.push(jobId);
  return true;
}

export function ownedJobs(unit) {
  return [...(unit.owned ?? [])];
}

export function fuseJobs(unit, a, b, flags) {
  if (!flags?.fusionUnlocked) return false;
  if ((unit.fusions ?? 0) >= (unit.fusionMax ?? 1)) return false;
  if (a === b) return false;
  const owned = unit.owned ?? [];
  if (!owned.includes(a) || !owned.includes(b)) return false;
  const hybrid = Object.values(JOBS).find(
    (j) => j.tier === 'hybrid' && Array.isArray(j.recipe) && j.recipe.length === 2 &&
      ((j.recipe[0] === a && j.recipe[1] === b) || (j.recipe[0] === b && j.recipe[1] === a))
  );
  if (!hybrid) return false;
  setJobDirect(unit, hybrid.id);
  unit.owned = owned.filter((id) => id !== a && id !== b);
  const lost = unit.lost ?? (unit.lost = []);
  for (const id of [a, b]) if (!lost.includes(id)) lost.push(id);
  if (!unit.owned.includes(hybrid.id)) unit.owned.push(hybrid.id);
  unit.fusions = (unit.fusions ?? 0) + 1;
  return true;
}
