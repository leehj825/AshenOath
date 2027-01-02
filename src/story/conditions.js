import { isKaelAway } from '../core/partyFlow.js';

// 조건부 대사 거르기: line.if가 있으면 캠페인 상태가 맞을 때만 남긴다 (순수)
const CHECKS = {
  seren_spared: (c) => c?.flags?.seren_fate === 'spared',
  seren_slain: (c) => c?.flags?.seren_fate === 'slain',
  kael: (c) => !!c?.party?.some((m) => m.charId === 'kael'),
  kael_away: (c) => isKaelAway(c ?? {}),
};

export function visibleLines(lines, campaign) {
  return (lines ?? []).filter((l) => !l.if || CHECKS[l.if]?.(campaign));
}
