// 영창 구역 계산: 발동 예정 영창 스킬의 영향 타일 세트 (three/DOM 없음)
import { getSkill } from '../entities/skills.js';
import { inBounds, manhattan } from '../map/grid.js';

export function getChantZones(state) {
  const { grid, units } = state;
  const zones = [];
  for (const unit of units) {
    if (!unit.alive || !unit.chant) continue;
    const skill = getSkill(unit.chant.skillId);
    if (!skill) continue;
    const radius = skill.radius ?? 0;
    const { tx, ty } = unit.chant;
    for (let y = 0; y < grid.h; y++) {
      for (let x = 0; x < grid.w; x++) {
        if (!inBounds(grid, x, y)) continue;
        if (manhattan(x, y, tx, ty) <= radius) {
          zones.push({ x, y, team: unit.team, casterId: unit.id });
        }
      }
    }
  }
  return zones;
}
