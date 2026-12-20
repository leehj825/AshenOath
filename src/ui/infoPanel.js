// 유닛/타일 호버 정보 패널 (고정 DOM, pointer-events none)
import { CONFIG } from '../config.js';
import { getClass } from '../entities/classes.js';
import { OATHS } from '../entities/oaths.js';
import { SCARS } from '../entities/scars.js';

const TERRAIN_NAMES = {
  floor: '바닥',
  grass: '잔디',
  stone: '바위',
  wall: '벽',
  water: '물',
  forest: '숲',
  ruin: '유적',
};

export function createInfoPanel() {
  const el = document.createElement('div');
  el.style.cssText =
    'position:fixed;display:none;pointer-events:none;z-index:20;' +
    'background:rgba(0,0,0,.55);border:1px solid #555;border-radius:6px;' +
    'padding:6px 9px;color:#ddd;font:13px/1.4 sans-serif;white-space:pre;';
  document.body.appendChild(el);

  function showInfo(data, clientX, clientY) {
    let lines;
    if (data.kind === 'unit') {
      const u = data.unit;
      const cls = getClass(u.classId);
       lines = [
         `${u.name} (${cls?.name ?? u.classId}) Lv.${u.level}`,
         `HP ${u.hp}/${u.maxHp}  MP ${u.mp}/${u.maxMp}`,
         `공 ${u.atk}  수 ${u.def}  이동 ${u.mov}`,
       ];
       if (u.oath) lines.push(`서약: ${OATHS[u.oath].name}`);
       if (u.scars?.length) lines.push('흉터: ' + u.scars.map((s) => SCARS[s].name).join(', '));
    } else {
      const t = data.terrain;
      lines = [
        `${TERRAIN_NAMES[data.type] ?? data.type} (이동 ${t.moveCost})`,
        `방어 ${t.def}  저항 ${t.res}  높이 ${((data.height ?? 0) * CONFIG.HEIGHT_STEP).toFixed(1)}`,
      ];
    }
    el.textContent = lines.join('\n');
    el.style.display = 'block';
    if (clientX != null) {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      el.style.left =
        (clientX + 14 + w > window.innerWidth
          ? clientX - 14 - w
          : clientX + 14) + 'px';
      el.style.top =
        (clientY + 14 + h > window.innerHeight
          ? clientY - 14 - h
          : clientY + 14) + 'px';
    }
  }

  function hideInfo() {
    el.style.display = 'none';
  }

  function dispose() {
    el.remove();
  }

  return { showInfo, hideInfo, dispose };
}

export default createInfoPanel;
