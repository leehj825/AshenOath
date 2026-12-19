// 화면 좌표에 뜨는 컨텍스트 액션 메뉴 (1-9 핫키, Esc 취소, DOM only)

const MAX_KEYS = 9;

let menu = null;
let keydown = null;
let onPickCb = null;
let onCancelCb = null;

function keyFor(i) {
  return i + 1;
}

function pick(index) {
  const items = menu._items;
  const item = items[index];
  if (!item || item.enabled === false) return;
  const cb = onPickCb;
  hideActionMenu();
  if (cb) cb(item.id, item);
}

export function hideActionMenu() {
  if (keydown) {
    window.removeEventListener('keydown', keydown);
    keydown = null;
  }
  onPickCb = null;
  onCancelCb = null;
  if (menu) {
    menu.remove();
    menu = null;
  }
}

export function showActionMenu({ x, y, items, onPick, onCancel }) {
  hideActionMenu();
  onPickCb = onPick || null;
  onCancelCb = onCancel || null;

  const el = document.createElement('div');
  el.style.cssText =
    'position:fixed;z-index:30;min-width:160px;display:flex;flex-direction:column;' +
    'background:rgba(10,10,16,.92);border:1px solid rgba(255,255,255,.15);' +
    'border-radius:8px;padding:4px;box-shadow:0 6px 24px rgba(0,0,0,.5);color:#eee;font-size:14px;';
  el.style.left = Math.max(4, x) + 'px';
  el.style.top = Math.max(4, y) + 'px';

  menu = el;
  menu._items = items || [];

  menu._items.forEach((item, i) => {
    if (i >= MAX_KEYS) return;
    const btn = document.createElement('button');
    btn.textContent = keyFor(i) + '  ' + (item.label || item.id);
    btn.disabled = item.enabled === false;
    btn.style.cssText =
      'text-align:left;padding:6px 10px;margin:2px 0;border:none;border-radius:4px;' +
      'background:transparent;color:#eee;cursor:pointer;font-size:14px;';
    btn.addEventListener('click', () => pick(i));
    el.appendChild(btn);
  });

  document.body.appendChild(el);

  keydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      const cb = onCancelCb;
      hideActionMenu();
      if (cb) cb();
    } else if (e.key >= '1' && e.key <= String(MAX_KEYS)) {
      e.preventDefault();
      pick(Number(e.key) - 1);
    }
  };
  window.addEventListener('keydown', keydown);
}

export function isActionMenuOpen() {
  return menu !== null;
}
