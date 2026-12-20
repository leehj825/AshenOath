// 전투 평가: 무사/속공 판정 및 보너스 경험치 계산 (three/DOM 없음)
export function rateBattle(state) {
  const players = state.units.filter((u) => u.team === 'player');
  const noLoss = players.every((u) => u.alive);
  const fast = state.turn <= 8;
  const bonusExp = (noLoss ? 20 : 0) + (fast ? 20 : 0);
  return { noLoss, fast, bonusExp };
}
