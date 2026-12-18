// 전투 중 발화 이벤트 검사 (three/DOM 없음)
import { getZone } from '../entities/zones.js';

function bossUnit(state) {
  if (state.zoneIndex === undefined) return null;
  const bossId = getZone(state.zoneIndex).boss;
  return state.units.find((u) => u.team === 'enemy' && u.classId === bossId) ?? null;
}

function matches(event, state) {
  switch (event.when) {
    case 'start':
      return true;
    case 'turn':
      return state.turn >= event.value;
    case 'unitHpBelow':
      return state.units.some((u) => u.alive && u.hp / u.maxHp < event.value);
    case 'bossHpBelow': {
      const b = bossUnit(state);
      return !!b && b.alive && b.hp / b.maxHp < event.value;
    }
    case 'allyDown':
      return state.units.some((u) => u.team === 'player' && !u.alive);
    default:
      return false;
  }
}

export function checkEvents(state, events, fired) {
  const out = [];
  for (const ev of events) {
    if (fired.has(ev.id)) continue;
    if (matches(ev, state)) {
      fired.add(ev.id);
      out.push(ev);
    }
  }
  return out;
}

export default { checkEvents };
