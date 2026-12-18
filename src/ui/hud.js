// 턴 순서 바, 유닛 스탯, 액션 버튼, 스킬 바 (DOM only)
import { getSkill } from '../entities/skills.js';
import { canUseSkill } from '../combat/skills.js';

export function createHud(root) {
  root.style.cssText =
    'position:fixed;left:8px;top:8px;font-size:14px;color:#ddd;background:rgba(0,0,0,.55);padding:8px;border-radius:6px;pointer-events:auto;min-width:200px';

  const info = document.createElement('div');
  info.className = 'hud-info';
  root.appendChild(info);

  const buttons = document.createElement('div');
  buttons.className = 'hud-buttons';
  const waitBtn = document.createElement('button');
  waitBtn.textContent = '대기';
  waitBtn.dataset.action = 'wait';
  const endBtn = document.createElement('button');
  endBtn.textContent = '턴 종료';
  endBtn.dataset.action = 'end';
  buttons.appendChild(waitBtn);
  buttons.appendChild(endBtn);

  const skillBar = document.createElement('div');
  skillBar.className = 'hud-skills';
  buttons.appendChild(skillBar);
  root.appendChild(buttons);

  function update(state, selected) {
    const lines = ['Turn ' + state.turn + ' — ' + state.phase + ' phase'];
    if (state.winner) lines.push('WINNER: ' + state.winner);
    if (selected) {
      lines.push(selected.name + ' (' + selected.classId + ')');
      lines.push('HP ' + selected.hp + '/' + selected.maxHp);
      lines.push('MOV ' + selected.mov + '  ATK ' + selected.atk + '  DEF ' + selected.def);
      if (selected.maxMp > 0) lines.push('MP ' + selected.mp + '/' + selected.maxMp);
      if (selected.chant) lines.push('영창 중: ' + getSkill(selected.chant.skillId).name);
    }
    if (Array.isArray(state.log)) {
      for (const entry of state.log.slice(-3)) lines.push(String(entry));
    }
    info.innerText = lines.join('\n');

    skillBar.innerHTML = '';
    if (selected && selected.team === 'player' && Array.isArray(selected.skills)) {
      for (const id of selected.skills) {
        const skill = getSkill(id);
        if (!skill) continue;
        const btn = document.createElement('button');
        btn.textContent = skill.name + ' (' + skill.mp + ')';
        btn.dataset.action = 'skill:' + id;
        btn.disabled = !canUseSkill(selected, id);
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

  return { update, onAction };
}
