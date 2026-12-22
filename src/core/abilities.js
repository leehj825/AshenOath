// 직업 성장/보조 스킬: JP 획득·스킬 익힘·보조 슬롯·직업 전환 (FFT식, three/DOM 없음) — M18 job growth verified
import { JOBS, JOB_TREE, JOB_APTITUDE } from '../entities/jobs.js';
import { getClass } from '../entities/classes.js';
import { PROTAGONIST } from '../entities/characters.js';
import { setJobDirect } from './jobs.js';

export function subSlots(unit) {
  let n = 1;
  if (unit.level >= 5) n++;
  if (unit.level >= 8) n++;
  if (unit.charId === PROTAGONIST) n++;
  return n;
}

export function gainJp(unit, n) {
  unit.jp ??= {};
  const key = unit.jobId;
  unit.jp[key] = (unit.jp[key] ?? 0) + n;
}

export function learnAbility(unit, jobId, skillId) {
  if (jobId !== unit.jobId) return false;
  const tree = JOB_TREE[jobId];
  const node = tree?.find((n) => n.skill === skillId);
  if (!node) return false;
  const mastered = unit.mastered ?? (unit.mastered = []);
  if (mastered.includes(skillId)) return false;
  if ((unit.jp?.[jobId] ?? 0) < node.jp) return false;
  gainJp(unit, -node.jp);
  mastered.push(skillId);
  return true;
}

function jobNativeSkills(jobId) {
  const job = JOBS[jobId];
  const out = [...getClass(job.classId).skills];
  if (job.skill) out.push(job.skill);
  return out;
}

export function equipSub(unit, skillId) {
  const mastered = unit.mastered ?? (unit.mastered = []);
  if (!mastered.includes(skillId)) return false;
  const sub = unit.subSkills ?? (unit.subSkills = []);
  if (sub.includes(skillId)) return false;
  if (jobNativeSkills(unit.jobId).includes(skillId)) return false;
  if (sub.length >= subSlots(unit)) return false;
  sub.push(skillId);
  setJobDirect(unit, unit.jobId);
  return true;
}

export function unequipSub(unit, skillId) {
  const sub = unit.subSkills ?? [];
  const i = sub.indexOf(skillId);
  if (i === -1) return false;
  sub.splice(i, 1);
  setJobDirect(unit, unit.jobId);
  return true;
}

export function switchJob(unit, jobId, pool = []) {
  const owned = unit.owned ?? (unit.owned = []);
  if (!owned.includes(jobId) && !pool.includes(jobId)) return false;
  if (jobId === unit.jobId) return false;
  setJobDirect(unit, jobId);
  if (!owned.includes(jobId)) owned.push(jobId);
  const native = jobNativeSkills(jobId);
  if (unit.subSkills) unit.subSkills = unit.subSkills.filter((s) => !native.includes(s));
  return true;
}

export function awardBattleJp(units, { victory }) {
  const base = victory ? 12 : 6;
  for (const u of units) {
    const apt = JOB_APTITUDE[u.charId];
    const amt = apt && apt.includes(u.jobId) ? Math.round(base * 1.5) : base;
    gainJp(u, amt);
  }
}

export function claimLegacies(unit, legacies) {
  if (unit.charId !== PROTAGONIST) return [];
  const mastered = unit.mastered ?? (unit.mastered = []);
  const gained = [];
  for (const leg of legacies ?? []) {
    const skill = leg?.skill;
    if (skill && !mastered.includes(skill)) {
      mastered.push(skill);
      gained.push(skill);
    }
  }
  return gained;
}
