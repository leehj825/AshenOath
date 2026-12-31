// 포인터 호버 시 공격 피해 미리보기 (forecast) + 유닛/타일 정보 패널 연결
import { showForecast, hideForecast } from '../ui/forecast.js';
import { getAttackTargets, previewAttack, comboMult } from '../combat/actions.js';
import { createInfoPanel } from '../ui/infoPanel.js';
import { getTile, terrainAt } from '../map/grid.js';

export function createHover({ view, state, canvas, getSelected }) {
  const info = createInfoPanel();

  function showInfoAt(t, clientX, clientY) {
    const unit = state.units.find((u) => u.alive && u.x === t.x && u.y === t.y);
    if (unit) {
      info.showInfo({ kind: 'unit', unit }, clientX, clientY);
    } else {
      const tile = getTile(state.grid, t.x, t.y);
      info.showInfo(
        {
          kind: 'terrain',
          type: tile.type,
          terrain: terrainAt(state.grid, t.x, t.y),
          height: tile.h,
        },
        clientX,
        clientY,
      );
    }
  }

  function onMove(e) {
    const selected = getSelected();
    const t = view.pick(e.clientX, e.clientY);
    if (selected && t) {
      const enemy = getAttackTargets(state, selected).find(
        (u) => u.x === t.x && u.y === t.y,
      );
      if (enemy) {
        info.hideInfo();
        const preview = previewAttack(state, selected, enemy);
        preview.combo = comboMult(state, selected, enemy);
        preview.flank = !enemy.chant;
        preview.interruptible = !!enemy.chant;
        showForecast(e.clientX, e.clientY, preview);
        return;
      }
    }
    hideForecast();
    if (!t) {
      info.hideInfo();
      return;
    }
    showInfoAt(t, e.clientX, e.clientY);
  }

  function onLeave() {
    hideForecast();
    info.hideInfo();
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  return {
    dispose() {
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      hideForecast();
      info.dispose();
    },
  };
}

export default createHover;
