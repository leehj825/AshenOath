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

  // 터치는 손을 떼도 잠깐 남겨 읽을 수 있게 한다. 화면을 끌면(카메라 조작) 치운다
  let linger = null;
  let down = null;

  function onDown(e) {
    if (e.pointerType !== 'touch') return;
    down = { id: e.pointerId, x: e.clientX, y: e.clientY };
    show(e);
  }

  function onMove(e) {
    if (e.pointerType === 'touch' && down) {
      if (e.pointerId !== down.id || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) {
        clear();
        return;
      }
    }
    show(e);
  }

  function clear() {
    clearTimeout(linger);
    hideForecast();
    info.hideInfo();
  }

  function show(e) {
    clearTimeout(linger);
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

  function onLeave(e) {
    down = null;
    if (e?.pointerType !== 'touch') { clear(); return; }
    clearTimeout(linger);
    linger = setTimeout(() => info.hideInfo(), 2500);
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);

  return {
    dispose() {
      clearTimeout(linger);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
      hideForecast();
      info.dispose();
    },
  };
}

export default createHover;
