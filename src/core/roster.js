// 파티 로스터 영속: 전투 후 수집 -> 다음 전투 시작 시 복원 (순수)
import { grantExp } from './growth.js';
import { applyEquipmentStats } from './equipment.js';
import { promote } from '../entities/promotions.js';
import { setJobDirect } from './jobs.js';
import { CONFIG } from '../config.js';

// 팀 'player' 유닛의 성장 상태를 캡처 (사망 유닛 포함)
export function collectRoster(units) {
  return units
    .filter((u) => u.team === 'player' && !u.npc)
    .map((u) => ({
      id: u.id,
      charId: u.charId,
      jobId: u.jobId,
      level: u.level,
      exp: u.exp,
      equipment: u.equipment ?? { weapon: null, armor: null, charm: null },
      branch: u.branch,
      jobLog: u.jobLog ? [...u.jobLog] : undefined,
      owned: u.owned ? [...u.owned] : undefined,
      lost: u.lost ? [...u.lost] : undefined,
      fusions: u.fusions,
      oath: u.oath,
      scars: u.scars,
      together: u.together,
      learned: u.learned,
      burned: u.burned,
      jp: u.jp ? { ...u.jp } : undefined,
      mastered: u.mastered ? [...u.mastered] : undefined,
      subSkills: u.subSkills ? [...u.subSkills] : undefined,
    }));
}

// 저장된 로스터를 새로 생성된 유닛에 복원
export function applyRoster(units, roster) {
  if (!roster) return;
  for (const entry of roster) {
    const unit = units.find((u) => u.id === entry.id);
    if (!unit) continue;
    if (entry.jobId && entry.jobId !== unit.jobId) setJobDirect(unit, entry.jobId);
    if (entry.jp) unit.jp = { ...entry.jp };
    if (entry.mastered) unit.mastered = [...entry.mastered];
    if (entry.subSkills) unit.subSkills = [...entry.subSkills];
    setJobDirect(unit, unit.jobId);
    if (entry.jobLog) unit.jobLog = [...entry.jobLog];
    if (entry.owned) unit.owned = [...entry.owned];
    if (entry.lost) unit.lost = [...entry.lost];
    if (entry.fusions != null) unit.fusions = entry.fusions;
    const target = entry.level ?? unit.level;
    while (unit.level < target) grantExp(unit, CONFIG.growth.base);
    if (entry.branch) promote(unit, entry.branch);
    if (entry.equipment) {
      unit.equipment = entry.equipment;
      applyEquipmentStats(unit);
    }
    if (entry.burned) {
      unit.burned = entry.burned;
      unit.maxHp -= 3 * entry.burned;
    }
    unit.hp = unit.maxHp;
    unit.mp = unit.maxMp;
    unit.exp = entry.exp ?? 0;
    if (entry.oath != null) unit.oath = entry.oath;
    if (entry.scars) unit.scars = [...entry.scars];
    if (entry.together) unit.together = { ...entry.together };
    if (entry.learned) {
      unit.learned = [...entry.learned];
      const skills = unit.skills ?? (unit.skills = []);
      for (const id of entry.learned) if (!skills.includes(id)) skills.push(id);
    }
  }
}

export default { collectRoster, applyRoster };
