// 턴 순서 바, 유닛 스탯, 액션 버튼, 스킬 바 (DOM only)
import { getSkill, getUnlockedSkills } from '../entities/skills.js';
import { canUseSkill } from '../combat/skills.js';
import { sightRadius } from '../core/torch.js';
import { canCamp } from '../core/camp.js';

export function createHud(root) {
  root.style.cssText =
    'position:fixed;left:8px;top:8px;font-size:14px;color:#ddd;background:rgba(0,0,0,.55);padding:8px;border-radius:6px;pointer-events:auto;max-width:calc(100vw - 16px)';

  const info = document.createElement('div');
  info.className = 'hud-info';
  root.appendChild(info);

  const buttons = document.createElement('div');
  buttons.className = 'hud-buttons';
  buttons.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-top:6px';
  const waitBtn = document.createElement('button');
  waitBtn.textContent = '대기';
  waitBtn.dataset.action = 'wait';
  const endBtn = document.createElement('button');
  endBtn.textContent = '턴 종료';
  endBtn.dataset.action = 'end';
  const campBtn = document.createElement('button');
  campBtn.textContent = '야영';
  campBtn.dataset.action = 'camp';
  for (const b of [waitBtn, endBtn, campBtn]) {
    b.style.cssText = 'min-height:44px;padding:6px 10px;font-size:14px;cursor:pointer;border-radius:4px';
  }
  buttons.appendChild(waitBtn);
  buttons.appendChild(endBtn);
  buttons.appendChild(campBtn);

  const skillBar = document.createElement('div');
  skillBar.className = 'hud-skills';
  skillBar.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin-top:4px;width:100%';
  buttons.appendChild(skillBar);
  root.appendChild(buttons);

  const hint = document.createElement('div');
  hint.textContent = '[T] 적 위험 범위';
  hint.style.cssText = 'margin-top:4px;font-size:12px;color:#aaa';
  root.appendChild(hint);

  function update(state, selected) {
    const lines = ['Turn ' + state.turn + ' — ' + state.phase + ' phase'];
    lines.push('Torch ' + state.torch + '/10  Sight ' + sightRadius(state));
    lines.push('Camps left: ' + state.campsLeft);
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

  return { update, onAction };
}
