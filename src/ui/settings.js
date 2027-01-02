// 설정 화면 (SFX/배경음 볼륨, 효과 토글) — DOM only, localStorage 영속

const SETTINGS_KEY = 'ashenoath.settings';

const DEFAULTS = {
  sfx: 0.8,
  music: 0.6,
  screenShake: true,
  damageNumbers: true,
  fastEnemyPhase: false,
  easyMode: false,
  // 저장 형식. 2부터 쉬운 모드는 기본으로 꺼져 있다
  version: 2,
};

let overlay = null;
let setVolume = null;

export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULTS };
    const saved = JSON.parse(raw);
    // 자유 전투가 생기기 전의 저장값은 쉬운 모드를 한 번 끈다 (설정에서 다시 켤 수 있다)
    if (saved.version !== DEFAULTS.version) Object.assign(saved, { easyMode: false, version: DEFAULTS.version });
    return { ...DEFAULTS, ...saved };
  } catch {
    return { ...DEFAULTS };
  }
}

function persist(s) {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
  } catch {}
  if (setVolume) {
    try {
      setVolume(s.sfx, s.music);
    } catch {}
  }
}

function loadSetVolume() {
  if (setVolume) return;
  try {
    import('../core/audio.js')
      .then((m) => {
        if (m && typeof m.setVolume === 'function') {
          setVolume = m.setVolume;
        }
      })
      .catch(() => {});
  } catch {}
}

const BTN_STYLE = {
  padding: '10px 28px',
  fontSize: '18px',
  cursor: 'pointer',
  borderRadius: '6px',
  border: '1px solid #888',
  background: '#222',
  color: '#eee',
};

function makeRow(label, control) {
  const row = document.createElement('div');
  row.style.display = 'flex';
  row.style.alignItems = 'center';
  row.style.gap = '12px';
  row.style.width = '100%';
  row.style.justifyContent = 'space-between';
  const l = document.createElement('span');
  l.textContent = label;
  row.appendChild(l);
  row.appendChild(control);
  return row;
}

function makeSlider(value, onInput) {
  const s = document.createElement('input');
  s.type = 'range';
  s.min = '0';
  s.max = '1';
  s.step = '0.05';
  s.value = String(value);
  s.style.width = '160px';
  s.addEventListener('input', () => onInput(parseFloat(s.value)));
  return s;
}

function makeToggle(value, onInput) {
  const c = document.createElement('input');
  c.type = 'checkbox';
  c.checked = !!value;
  c.addEventListener('change', () => onInput(c.checked));
  return c;
}

export function showSettings({ onClose, onTitle } = {}) {
  loadSetVolume();
  const s = getSettings();

  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.inset = '0';
  el.style.background = 'rgba(8,8,12,.92)';
  el.style.color = '#eee';
  el.style.display = 'flex';
  el.style.flexDirection = 'column';
  el.style.alignItems = 'center';
  el.style.justifyContent = 'center';
  el.style.gap = '14px';
  el.style.zIndex = '30';
  el.style.fontFamily = 'sans-serif';

  const title = document.createElement('div');
  title.textContent = '설정';
  title.style.fontSize = '32px';
  title.style.color = '#ffd84a';
  el.appendChild(title);

  el.appendChild(makeRow('효과음 볼륨', makeSlider(s.sfx, (v) => {
    s.sfx = v;
    persist(s);
  })));
  el.appendChild(makeRow('배경음 볼륨', makeSlider(s.music, (v) => {
    s.music = v;
    persist(s);
  })));
  el.appendChild(makeRow('화면 진동', makeToggle(s.screenShake, (v) => {
    s.screenShake = v;
    persist(s);
  })));
  el.appendChild(makeRow('데미지 숫자', makeToggle(s.damageNumbers, (v) => {
    s.damageNumbers = v;
    persist(s);
  })));
  el.appendChild(makeRow('빠른 적 행동', makeToggle(s.fastEnemyPhase, (v) => {
    s.fastEnemyPhase = v;
    persist(s);
  })));

  el.appendChild(makeRow('쉬운 모드 (다음 전투부터)', makeToggle(s.easyMode, (v) => {
    s.easyMode = v;
    persist(s);
  })));

  const btn = document.createElement('button');
  btn.textContent = onTitle ? '닫기' : '확인';
  for (const [k, v] of Object.entries(BTN_STYLE)) btn.style[k] = v;
  btn.addEventListener('click', () => {
    hideSettings();
    if (onTitle) onTitle();
    else if (onClose) onClose();
  });
  el.appendChild(btn);

  if (overlay) overlay.remove();
  overlay = el;
  document.body.appendChild(el);
}

export function hideSettings() {
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
}
