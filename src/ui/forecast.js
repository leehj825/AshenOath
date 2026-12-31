// 공격 미리보기 툴팁 (pointer-events none, 화면 좌표 x/y에 표시)

let tip = null;

function ensure() {
  if (tip) return tip;
  tip = document.createElement('div');
  Object.assign(tip.style, {
    position: 'fixed',
    pointerEvents: 'none',
    background: 'rgba(10,10,16,.88)',
    color: '#ffd84a',
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '13px',
    fontFamily: 'sans-serif',
    whiteSpace: 'nowrap',
    zIndex: '30',
    display: 'none',
  });
  document.body.appendChild(tip);
  return tip;
}

export function showForecast(x, y, preview) {
  if (!preview) return;
  const el = ensure();
  let text = `피해 ${preview.damage}  반격 ${preview.counterDamage}` +
    (preview.killed ? '  처치!' : '');
  if (preview.interruptible) text += '  인터럽트 가능!';
  else if (preview.combo > 1) text += preview.flank ? '  협공!' : '  영창 약점!';
  el.textContent = text;
  el.style.left = `${x + 12}px`;
  el.style.top = `${y + 12}px`;
  el.style.display = 'block';
}

export function hideForecast() {
  if (tip) tip.style.display = 'none';
}
