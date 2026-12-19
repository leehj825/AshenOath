// 유물 선택 화면 (DOM) — 3개 카드 표시, onPick(relic) 콜백

let overlay = null;

const STAT_LABEL = {
  atk: '공격력',
  def: '방어력',
  mag: '마력',
  res: '마법저항',
  mov: '이동력',
};

const CARD_STYLE = {
  width: '200px',
  padding: '16px',
  borderRadius: '8px',
  border: '1px solid #555',
  background: 'rgba(20,20,28,.9)',
  color: '#eee',
  cursor: 'pointer',
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

function effectChips(effect) {
  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexWrap = 'wrap';
  wrap.style.gap = '6px';
  for (const [key, val] of Object.entries(effect || {})) {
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

function makeCard(relic, onPick) {
  const card = document.createElement('div');
  for (const [k, v] of Object.entries(CARD_STYLE)) card.style[k] = v;

  const name = document.createElement('div');
  name.textContent = relic.name;
  name.style.fontSize = '18px';
  name.style.color = '#ffd84a';
  name.style.fontWeight = 'bold';
  card.appendChild(name);

  const desc = document.createElement('div');
  desc.textContent = relic.desc;
  desc.style.fontSize = '13px';
  desc.style.color = '#bbb';
  desc.style.flex = '1';
  card.appendChild(desc);

  card.appendChild(effectChips(relic.effect));

  card.addEventListener('click', () => {
    hideRelic();
    if (onPick) onPick(relic);
  });

  return card;
}

function mount(el) {
  if (overlay) overlay.remove();
  overlay = el;
  document.body.appendChild(el);
}

function hideRelic() {
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
}

export function showRelicChoice(relics, onPick) {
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
  title.textContent = '기억 조각을 선택하세요';
  title.style.fontSize = '30px';
  title.style.color = '#ffd84a';
  el.appendChild(title);

  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.flexWrap = 'wrap';
  row.style.justifyContent = 'center';
  row.style.gap = '14px';
  for (const relic of (relics || [])) {
    row.appendChild(makeCard(relic, onPick));
  }
  el.appendChild(row);

  mount(el);
}
