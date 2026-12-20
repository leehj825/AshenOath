// 포인터 호버 시 공격 피해 미리보기 (forecast 툴팁 연결)
import { showForecast, hideForecast } from '../ui/forecast.js';
import { getAttackTargets, previewAttack } from '../combat/actions.js';

export function createHover({ view, state, canvas, getSelected }) {
  function onMove(e) {
    const selected = getSelected();
    const t = view.pick(e.clientX, e.clientY);
    if (selected && t) {
      const enemy = getAttackTargets(state, selected).find(
        (u) => u.x === t.x && u.y === t.y,
      );
      if (enemy) {
        showForecast(e.clientX, e.clientY, previewAttack(state, selected, enemy));
        return;
      }
    }
    hideForecast();
  }

  function onLeave() {
    hideForecast();
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  return {
    dispose() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      hideForecast();
    },
  };
}

export default createHover;
