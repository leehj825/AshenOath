// 턴 순서 바, 유닛 스탯, 액션 버튼, 스킬 바 (DOM only)
import { getSkill, getUnlockedSkills } from '../entities/skills.js';
import { canUseSkill } from '../combat/skills.js';
import { getAttackTargets } from '../combat/actions.js';
import { canCamp } from '../core/camp.js';
import { sightRadius } from '../core/torch.js';
import { reinforceChance } from '../core/reinforce.js';
import { aliveUnits } from '../core/state.js';
import { CONFIG } from '../config.js';
import { canBurn } from '../core/memory.js';
import { describeObjective } from '../core/objectives.js';
import { getClass } from '../entities/classes.js';
import { showSettings } from './settings.js';
import { createLogPanel } from './logPanel.js';

export function createHud(root) {
  root.style.cssText =
    'position:fixed;left:8px;top:8px;font-size:14px;color:#ddd;background:rgba(0,0,0,.55);padding:8px;border-radius:6px;pointer-events:auto;max-width:calc(100vw - 16px)';

  const info = document.createElement('div');
  info.className = 'hud-info hud-compact';
  root.appendChild(info);

  const buttons = document.createElement('div');
  buttons.className = 'hud-actionbar';
  buttons.style.cssText =
    'position:fixed;left:8px;right:8px;bottom:8px;display:flex;flex-wrap:wrap;justify-content:center;gap:4px;z-index:6;pointer-events:auto';

  const attackBtn = document.createElement('button');
  attackBtn.textContent = '공격';
  attackBtn.dataset.action = 'attack';
  const waitBtn = document.createElement('button');
  waitBtn.textContent = '대기';
  waitBtn.dataset.action = 'wait';
  const burnBtn = document.createElement('button');
  burnBtn.textContent = '기억 태우기';
  burnBtn.dataset.action = 'burn';
  burnBtn.title = '주변 적 모두에게 피해. 최대 체력이 영구히 3 줄어든다';
  const cancelBtn = document.createElement('button');
  cancelBtn.textContent = '이동 취소';
  cancelBtn.dataset.action = 'cancel';
  const endBtn = document.createElement('button');
  endBtn.textContent = '턴 종료';
  endBtn.dataset.action = 'end';
  const campBtn = document.createElement('button');
  campBtn.textContent = '야영';
  campBtn.dataset.action = 'camp';
  const autoBtn = document.createElement('button');
  autoBtn.textContent = '자동 전투';
  autoBtn.dataset.action = 'auto';
  autoBtn.title = '아군 행동을 자동으로 진행한다. 다시 누르면 직접 조작';
  for (const b of [attackBtn, waitBtn, burnBtn, cancelBtn, endBtn, campBtn, autoBtn]) {
    b.style.cssText = 'min-height:44px;padding:6px 10px;font-size:14px;cursor:pointer;border-radius:4px';
  }
  buttons.appendChild(attackBtn);

  const skillBar = document.createElement('div');
  skillBar.className = 'hud-skills';
  skillBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px';
  buttons.appendChild(skillBar);
  buttons.appendChild(waitBtn);
  buttons.appendChild(burnBtn);
  buttons.appendChild(cancelBtn);
  buttons.appendChild(endBtn);
  buttons.appendChild(campBtn);
  buttons.appendChild(autoBtn);
  root.appendChild(buttons);

  const hint = document.createElement('div');
  hint.className = 'hud-hint';
  hint.textContent = '[T] 적 위험 범위';
  hint.style.cssText = 'margin-top:4px;font-size:12px;color:#aaa';
  root.appendChild(hint);

  const banner = document.createElement('div');
  banner.className = 'hud-objective';
  banner.style.cssText =
    'position:fixed;top:8px;left:50%;transform:translateX(-50%);font-size:15px;color:#ffd97a;background:rgba(0,0,0,.65);padding:6px 14px;border-radius:6px;pointer-events:none;text-align:center;z-index:5';
  banner.hidden = true;
  root.appendChild(banner);

  const enemyCount = document.createElement('div');
  enemyCount.className = 'hud-enemies';
  enemyCount.style.cssText =
    'position:fixed;top:8px;right:8px;font-size:14px;color:#ff8f8f;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:6px;pointer-events:none;z-index:5';
  root.appendChild(enemyCount);

  const gearBtn = document.createElement('button');
  gearBtn.textContent = '⚙';
  gearBtn.title = '설정';
  gearBtn.style.cssText =
    'position:fixed;top:48px;right:8px;z-index:6;width:40px;height:40px;font-size:20px;cursor:pointer;' +
    'border-radius:50%;border:1px solid #888;background:#222;color:#eee';
  gearBtn.addEventListener('click', () => showSettings({ onClose: () => { /* resume battle */ } }));
  root.appendChild(gearBtn);

  const logPanel = createLogPanel(root);

  let captionShown = false;

  function showCaption(objective) {
    const cap = document.createElement('div');
    cap.style.cssText =
      'position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px;color:#fff;text-shadow:0 2px 8px #000;background:rgba(0,0,0,.55);z-index:20;transition:opacity .5s;pointer-events:none';
    cap.textContent = '목표 — ' + describeObjective(objective);
    root.appendChild(cap);
    requestAnimationFrame(() => { cap.style.opacity = '0'; });
    setTimeout(() => cap.remove(), 2000);
  }

  function update(state, selected) {
    let first = '턴 ' + state.turn + ' · 횃불 ' + state.torch + '/10 · 야영 ' + state.campsLeft;
    if (state.phase === 'enemy') first += ' · 적 턴';
    const lines = [first];
    if (state.winner) lines.push('승자: ' + (state.winner === 'enemy' ? '적' : '플레이어'));
    if (selected) {
      const cls = getClass(selected.classId)?.name || selected.classId;
      lines.push(selected.name + ' (' + cls + ') 체력 ' + selected.hp + '/' + selected.maxHp + ' 기력 ' + selected.mp + '/' + selected.maxMp);
      let stat = '이동 ' + selected.mov + ' 공격 ' + selected.atk + ' 방어 ' + selected.def;
      if (selected.chant) stat += ' · 영창 중';
      lines.push(stat);
    }
    info.innerText = lines.join('\n');
    logPanel.update(state.log || []);

    const enemies = state.units.filter((u) => u.team === 'enemy' && u.alive);
    enemyCount.textContent = '적 ' + enemies.length;

    const obj = state.objective;
    if (obj) {
      let text = describeObjective(obj);
      if (obj.type === 'survive') text += ' (' + state.turn + '/' + obj.turns + ')';
      banner.textContent = '목표: ' + text;
      banner.hidden = false;
      if (!captionShown) {
        captionShown = true;
        showCaption(obj);
      }
    } else {
      banner.hidden = true;
    }

    attackBtn.disabled = !(selected && getAttackTargets(state, selected).length > 0);
    waitBtn.disabled = !selected;
    burnBtn.disabled = !(selected && canBurn(selected));
    cancelBtn.disabled = !(selected && selected.moved && !selected.acted);

    const camp = canCamp(state);
    campBtn.disabled = !camp.ok;
    campBtn.title = camp.ok ? '' : (camp.reason || '');

    skillBar.innerHTML = '';
    if (selected && selected.team === 'player') {
      for (const id of getUnlockedSkills(selected)) {
        const skill = getSkill(id);
        if (!skill) continue;
        const cd = selected.cooldowns ? (selected.cooldowns[id] || 0) : 0;
        const btn = document.createElement('button');
        btn.textContent = cd > 0 ? skill.name + ' (대기 ' + cd + ')' : skill.name + ' (' + skill.mp + ')';
        btn.title = skill.description;
        btn.dataset.action = 'skill:' + id;
        btn.disabled = !canUseSkill(selected, id);
        btn.style.cssText = 'min-height:44px;padding:6px 10px;font-size:14px;cursor:pointer;border-radius:4px';
        skillBar.appendChild(btn);
      }
    }
  }

  function onAction(cb) {
    buttons.addEventListener('click', (e) => {
      const action = e.target.dataset.action;
      if (action) cb(action);
    });
  }

  function setAuto(on) {
    autoBtn.textContent = on ? '자동 전투 끄기' : '자동 전투';
  }

  return { update, onAction, setAuto };
}
