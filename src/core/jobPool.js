// 공유 직업 풀 (M18): 파티 전체가 공유하는 직업 id 배열, campaign.flags.jobPool
import { CHARACTERS } from '../entities/characters.js';

export const STARTING_POOL = ['warrior', 'cleric'];

export const JOIN_JOBS = {
  seren: 'cleric',
  borin: 'guardian',
  kael: 'rogue',
  mira: 'mage',
};

export function getPool(flags) {
  const pool = flags?.jobPool;
  return Array.isArray(pool) ? pool : null;
}

export function addToPool(campaign, jobId) {
  campaign.flags ??= {};
  campaign.flags.jobPool ??= [];
  if (!campaign.flags.jobPool.includes(jobId)) {
    campaign.flags.jobPool.push(jobId);
    return true;
  }
  return false;
}

export function ensurePool(campaign) {
  if (!Array.isArray(campaign.party) || campaign.flags?.jobPool) return;
  const pool = [...STARTING_POOL];
  for (const member of campaign.party) {
    const charId = member?.charId;
    const startJob = CHARACTERS[charId]?.startJob;
    if (startJob) pool.push(startJob);
    const joinJob = JOIN_JOBS[charId];
    if (joinJob) pool.push(joinJob);
  }
  campaign.flags ??= {};
  campaign.flags.jobPool = [...new Set(pool)];
}
