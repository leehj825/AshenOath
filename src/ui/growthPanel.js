// 성장 패널 DOM: 서약/흉터/어깨너머 학습 섹션 (three/DOM)
import { OATHS } from '../entities/oaths.js';
import { SCARS } from '../entities/scars.js';
import { getSkill } from '../entities/skills.js';
import { BORROW, LEARN_TURNS, MAX_LEARNED } from '../core/learn.js';

const box = (tag, text, style = '') => {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  el.style.cssText = `font-size:13px;${style}`;
  return el;
};

const heading = (t) => box('h3', t, 'color:#c9a227;margin:10px 0 4px');

export function growthSection(unit, party = [], onChange) {
  const root = box('div', null, 'color:#d8d8d8;background:#1b1b22;border:1px solid #33333d;padding:8px;border-radius:6px;max-width:320px');

  root.appendChild(heading('서약'));
  for (const id of Object.keys(OATHS)) {
    const o = OATHS[id];
    const on = unit.oath === id;
    const btn = document.createElement('button');
    btn.textContent = `${o.name} — ${o.desc}`;
    btn.style.cssText = [
      'font-size:13px',
      'display:block',
      'width:100%',
      'text-align:left',
      'white-space:normal',
      'margin:3px 0',
      'padding:5px',
      'background:#26262f',
      'color:#d8d8d8',
      `border:1px solid ${on ? '#c9a227' : '#3a3a44'}`,
    ].join(';');
    btn.onclick = () => {
      unit.oath = on ? undefined : id;
      onChange?.();
    };
    root.appendChild(btn);
  }

  root.appendChild(heading('흉터'));
  const scars = unit.scars ?? [];
  if (!scars.length) root.appendChild(box('div', '없음', 'color:#888'));
  for (const id of scars) {
    const s = SCARS[id];
    if (s) root.appendChild(box('div', `${s.name} — ${s.desc}`));
  }

  root.appendChild(heading('어깨너머 배우기'));
  const learned = unit.learned ?? [];
  for (const id of learned) {
    const sk = getSkill(id);
    if (sk) root.appendChild(box('div', sk.name));
  }
  if (learned.length < MAX_LEARNED) {
    for (const a of party) {
      if (a === unit) continue;
      const skillId = BORROW[a.id];
      if (!skillId || (unit.skills ?? []).includes(skillId)) continue;
      const count = unit.together?.[a.id] ?? 0;
      const sk = getSkill(skillId);
      if (!sk) continue;
      root.appendChild(box('div', `${a.name}: ${sk.name} ${count}/${LEARN_TURNS}`, 'color:#9fd3ff'));
    }
  }

  return root;
}

export default growthSection;
