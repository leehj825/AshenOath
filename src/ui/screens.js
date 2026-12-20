// 화면 오버레이 (title/result) — DOM only, no three

import { getItem } from '../entities/items.js';

let overlay = null;
let emberRaf = 0;
let emberCleanup = null;

const RARITY_COLOR = { common: '#9a9a9a', rare: '#4a9eff', epic: '#c04aff' };

const BTN_STYLE = {
  padding: '10px 28px',
  fontSize: '18px',
  cursor: 'pointer',
  borderRadius: '6px',
  border: '1px solid #888',
  background: '#222',
  color: '#eee',
};

function makeOverlay() {
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.inset = '0';
  el.style.background = 'rgba(8,8,12,.82)';
  el.style.color = '#eee';
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.gap = '14px';
  el.style.zIndex = '30';
  el.style.fontFamily = 'sans-serif';
  el.style.textAlign = 'center';
  return el;
}

function makeButton(label, onClick) {
  const b = document.createElement('button');
  b.textContent = label;
  for (const [k, v] of Object.entries(BTN_STYLE)) b.style[k] = v;
  b.addEventListener('click', () => {
    hideScreen();
    if (onClick) onClick();
  });
  return b;
}

function mount(el) {
  if (overlay) overlay.remove();
  overlay = el;
  document.body.appendChild(el);
}

export function showTitle({ hasSave, onNew, onContinue }) {
  const el = makeOverlay();
  const title = document.createElement('div');
  title.textContent = '잿빛 서약';
  title.style.fontSize = '48px';
  title.style.color = '#ffd84a';
  el.appendChild(title);
  const sub = document.createElement('div');
  sub.textContent = 'Ashen Oath';
  sub.style.color = '#999';
  el.appendChild(sub);
  el.appendChild(makeButton('새 게임', onNew));
  if (hasSave) el.appendChild(makeButton('이어하기', onContinue));
  mount(el);
}

function makeLootChips(ids) {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexWrap = 'wrap';
  wrap.style.justifyContent = 'center';
  wrap.style.gap = '8px';
  for (const id of ids) {
    const item = getItem(id);
    if (!item) continue;
    const chip = document.createElement('div');
    chip.textContent = item.name;
    chip.style.fontSize = '14px';
    chip.style.padding = '4px 12px';
    chip.style.borderRadius = '4px';
    chip.style.border = '1px solid ' + (RARITY_COLOR[item.rarity] || '#888');
    chip.style.color = RARITY_COLOR[item.rarity] || '#ccc';
    chip.style.background = 'rgba(0,0,0,.35)';
    chip.title = item.desc;
    wrap.appendChild(chip);
  }
  return wrap;
}

export function showResult({ title, lines, buttons, loot }) {
  const el = makeOverlay();
  const t = document.createElement('div');
  t.textContent = title;
  t.style.fontSize = '32px';
  el.appendChild(t);
  for (const line of (lines || [])) {
    const d = document.createElement('div');
    d.textContent = line;
    el.appendChild(d);
  }
  if (loot && loot.length) {
    const label = document.createElement('div');
    label.textContent = '수확한 물품';
    label.style.color = '#ffd84a';
    label.style.marginTop = '6px';
    el.appendChild(label);
    el.appendChild(makeLootChips(loot));
  }
  for (const btn of (buttons || [])) {
    el.appendChild(makeButton(btn.label, btn.onClick));
  }
  mount(el);
}

export function hideScreen() {
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
}
