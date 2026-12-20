// 전투/모험 로그 패널: 최신 1줄 토스트 + 전체 기록 목록 토글 UI

export function createLogPanel(root) {
  let prevLen = 0;
  let fadeTimer = null;

  const toast = document.createElement('div');
  toast.textContent = '';
  Object.assign(toast.style, {
    position: 'fixed', left: '50%', transform: 'translateX(-50%)',
    bottom: '130px', pointerEvents: 'none', zIndex: '30',
    background: 'rgba(10,10,16,.85)', color: '#eee',
    padding: '6px 14px', borderRadius: '6px', fontSize: '14px',
    maxWidth: 'min(92vw,480px)', textAlign: 'center',
    opacity: '0', transition: 'opacity .4s',
  });

  const btn = document.createElement('button');
  btn.textContent = '기록';
  Object.assign(btn.style, {
    position: 'fixed', top: '96px', right: '8px', zIndex: '30',
    pointerEvents: 'auto', background: 'rgba(10,10,16,.85)',
    color: '#eee', border: '1px solid rgba(255,255,255,.15)',
    borderRadius: '6px', padding: '4px 10px', fontSize: '13px',
    cursor: 'pointer',
  });

  const list = document.createElement('div');
  Object.assign(list.style, {
    position: 'fixed', left: '50%', top: '132px', transform: 'translateX(-50%)',
    maxHeight: '45vh', width: 'min(92vw,420px)', overflowY: 'auto',
    whiteSpace: 'normal', zIndex: '30', display: 'none',
    background: 'rgba(10,10,16,.92)', color: '#ddd',
    padding: '10px 14px', borderRadius: '8px', fontSize: '13px',
    lineHeight: '1.5', pointerEvents: 'auto',
  });

  root.appendChild(toast);
  root.appendChild(btn);
  root.appendChild(list);

  function showToast(entry) {
    toast.textContent = entry || '';
    toast.style.opacity = '1';
    if (fadeTimer) clearTimeout(fadeTimer);
    fadeTimer = setTimeout(() => { toast.style.opacity = '0'; }, 3000);
  }

  function rebuild() {
    list.textContent = '';
    for (let i = 0; i < log.length; i++) {
      const p = document.createElement('div');
      p.textContent = log[i];
      list.appendChild(p);
    }
    list.scrollTop = list.scrollHeight;
  }

  let log = [];
  btn.addEventListener('click', () => {
    if (list.style.display === 'none') {
      rebuild();
      list.style.display = 'block';
    } else {
      list.style.display = 'none';
    }
  });

  function update(next) {
    log = Array.isArray(next) ? next : [];
    if (log.length > prevLen) {
      prevLen = log.length;
      showToast(log[log.length - 1]);
    }
    if (list.style.display !== 'none') rebuild();
  }

  return { update };
}
