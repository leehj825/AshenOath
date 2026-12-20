// 전리품 선택 화면 (DOM) — id 목록 버튼 표시, onPick(id) 콜백

import { getItem } from '../entities/items.js';

let overlay = null;

const STAT_LABEL = {
  atk: '공격력',
  def: '방어력',
  mag: '마력',
  res: '마법저항',
  mov: '이동력',
  hp: '체력',
  mp: '마나',
};

function effectChips(stats) {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexWrap = 'wrap';
  wrap.style.gap = '6px';
  wrap.style.justifyContent = 'center';
  for (const [key, val] of Object.entries(stats || {})) {
    const chip = document.createElement('div');
    chip.textContent = '+' + val + ' ' + (STAT_LABEL[key] || key);
    chip.style.fontSize = '13px';
    chip.style.padding = '2px 8px';
    chip.style.borderRadius = '4px';
    chip.style.border = '1px solid #ffd84a';
    chip.style.color = '#ffd84a';
    wrap.appendChild(chip);
  }
  return wrap;
}

function makeButton(id, onPick) {
  const item = getItem(id);
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.style.minHeight = '44px';
  btn.style.width = '200px';
  btn.style.padding = '16px';
  btn.style.borderRadius = '8px';
  btn.style.border = '1px solid #555';
  btn.style.background = 'rgba(20,20,28,.92)';
  btn.style.color = '#eee';
  btn.style.cursor = 'pointer';
  btn.style.display = 'flex';
  btn.style.flexDirection = 'column';
  btn.style.gap = '8px';
  btn.style.fontFamily = 'sans-serif';

  const name = document.createElement('div');
  name.textContent = item ? item.name : id;
  name.style.fontSize = '18px';
  name.style.color = '#ffd84a';
  name.style.fontWeight = 'bold';
  btn.appendChild(name);

  const desc = document.createElement('div');
  desc.textContent = item ? item.desc : '';
  desc.style.fontSize = '13px';
  desc.style.color = '#bbb';
  btn.appendChild(desc);

  if (item) btn.appendChild(effectChips(item.stats));

  btn.addEventListener('click', () => {
    if (overlay) overlay.remove();
    overlay = null;
    if (onPick) onPick(id);
  });

  return btn;
}

export function showLootChoice(ids, onPick) {
  if (overlay) overlay.remove();

  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.inset = '0';
  el.style.background = 'rgba(8,8,12,.82)';
  el.style.color = '#eee';
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.gap = '18px';
  el.style.zIndex = '30';
  el.style.fontFamily = 'sans-serif';
  el.style.textAlign = 'center';

  const title = document.createElement('div');
  title.textContent = '전리품 하나를 고르세요';
  title.style.fontSize = '30px';
  title.style.color = '#ffd84a';
  el.appendChild(title);

  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.flexWrap = 'wrap';
  row.style.justifyContent = 'center';
  row.style.gap = '14px';
  for (const id of (ids || [])) {
    row.appendChild(makeButton(id, onPick));
  }
  el.appendChild(row);

  overlay = el;
  document.body.appendChild(el);
}
