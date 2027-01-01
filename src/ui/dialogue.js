// 스토리 대사창 & 야영/전직 선택 UI (SRPG 비주얼노블 스타일)
import { renderPortrait } from './portraitRenderer.js';

const SPEAKER_COLORS = {
  '카일런': '#c0392b', '브란': '#7f8c8d', '세렌': '#e0c04a',
  '보린': '#2e86c1', '카엘': '#27ae60', '미라': '#8e44ad',
  '내레이션': '#9a9a9a', '도만': '#8a2a2a', '마사': '#8a2a2a', '그렌': '#8a2a2a', '카스파르': '#8a2a2a', '하이른': '#8a2a2a', '리나': '#b5651d',
};
const PORTRAITS = { '카일런': 'kailen', '브란': 'bran', '세렌': 'seren', '보린': 'borin', '카엘': 'kael', '미라': 'mira' }; // speaker -> charId
const TYPE_SPEED = 35; // chars/sec

let overlay = null;
let keydown = null;
let typeTimer = null;
let styleInjected = false;
let lastPortraitName = null;

function ensureStyle() {
  if (styleInjected) return;
  styleInjected = true;
  const s = document.createElement('style');
  s.textContent = '@keyframes aoBlink{0%,49%{opacity:1}50%,100%{opacity:0}}@keyframes aoPop{0%{transform:scale(.85)}60%{transform:scale(1.06)}100%{transform:scale(1)}}';
  document.head.appendChild(s);
}

function makeOverlay(vertical) {
  const el = document.createElement('div');
  el.style.position = 'fixed';
  el.style.left = '50%';
  el.style.width = 'min(720px, 92vw)';
  el.style.background = 'rgba(10,10,16,.88)';
  el.style.color = '#eee';
  el.style.padding = '14px 18px';
  el.style.borderRadius = '8px';
  el.style.fontSize = '16px';
  el.style.zIndex = '20';
  el.style.cursor = 'pointer';
  if (vertical) {
    el.style.top = '50%';
    el.style.transform = 'translate(-50%, -50%)';
  } else {
    el.style.bottom = '24px';
    el.style.transform = 'translateX(-50%)';
  }
  return el;
}

function finishSilently() {
  if (typeTimer) {
    clearInterval(typeTimer);
    typeTimer = null;
  }
  if (keydown) {
    window.removeEventListener('keydown', keydown);
    keydown = null;
  }
  if (overlay) {
    overlay.remove();
    overlay = null;
  }
}

function speakerColor(name) {
  return SPEAKER_COLORS[name] || '#888';
}

function updatePortrait(portrait, name) {
  portrait.style.backgroundColor = speakerColor(name);
  const charId = PORTRAITS[name];
  const img = charId ? renderPortrait(charId) : null;
  if (img) {
    portrait.style.backgroundImage = `url(${img})`;
    portrait.textContent = '';
  } else {
    portrait.style.backgroundImage = 'none';
    portrait.textContent = name ? name[0] : '?';
  }
  if (name !== lastPortraitName) {
    lastPortraitName = name;
    portrait.style.animation = 'none';
    void portrait.offsetWidth;
    portrait.style.animation = 'aoPop .25s ease';
  }
}

export function showDialogue(lines, onDone) {
  finishSilently();
  if (!lines || lines.length === 0) {
    if (onDone) onDone();
    return;
  }
  ensureStyle();
  const el = makeOverlay(false);
  el.style.display = 'flex';
  el.style.gap = '12px';

  const portrait = document.createElement('div');
  Object.assign(portrait.style, {
    width: '112px', height: '112px', flex: '0 0 112px',
    borderRadius: '6px', display: 'flex', alignItems: 'center',
    justifyContent: 'center', fontSize: '56px', fontWeight: 'bold',
    color: 'rgba(255,255,255,.92)', fontFamily: 'sans-serif',
    backgroundSize: 'cover', backgroundPosition: 'center',
    border: '1px solid rgba(255,255,255,.15)',
  });

  const col = document.createElement('div');
  col.style.flex = '1';
  col.style.display = 'flex';
  col.style.flexDirection = 'column';

  const plate = document.createElement('div');
  Object.assign(plate.style, {
    alignSelf: 'flex-start', padding: '2px 10px', fontSize: '13px',
    fontWeight: 'bold', color: '#0a0a10', borderRadius: '4px',
    marginBottom: '6px',
  });

  const text = document.createElement('div');
  text.style.flex = '1';
  text.style.fontSize = '16px';
  text.style.lineHeight = '1.5';
  text.style.minHeight = '48px';

  const marker = document.createElement('div');
  marker.textContent = '▼';
  Object.assign(marker.style, {
    fontSize: '12px', color: '#ffd84a', marginTop: '4px',
    textAlign: 'right', opacity: '0',
  });

  col.appendChild(plate);
  col.appendChild(text);
  col.appendChild(marker);
  el.appendChild(portrait);
  el.appendChild(col);
  document.body.appendChild(el);
  overlay = el;

  let index = 0;
  let typing = false;
  let finished = false;

  function finish() {
    if (finished) return;
    finished = true;
    finishSilently();
    if (onDone) onDone();
  }

  function setLine(i) {
    const line = lines[i];
    const name = line.speaker || '';
    plate.style.background = speakerColor(name);
    plate.textContent = name;
    updatePortrait(portrait, name);
    marker.style.animation = 'none';
    marker.style.opacity = '0';
    const full = line.text || '';
    text.textContent = '';
    typing = true;
    let n = 0;
    typeTimer = setInterval(() => {
      n++;
      text.textContent = full.slice(0, n);
      if (n >= full.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        typing = false;
        marker.style.animation = 'aoBlink .8s steps(1) infinite';
      }
    }, 1000 / TYPE_SPEED);
  }

  function advance() {
    if (typing) {
      clearInterval(typeTimer);
      typeTimer = null;
      typing = false;
      text.textContent = lines[index].text || '';
      marker.style.animation = 'aoBlink .8s steps(1) infinite';
      return;
    }
    index++;
    if (index >= lines.length) {
      finish();
    } else {
      setLine(index);
    }
  }

  const skip = document.createElement('button');
  skip.textContent = '건너뛰기';
  skip.style.margin = '6px 0 0';
  skip.style.padding = '4px 12px';
  skip.style.fontSize = '13px';
  skip.addEventListener('click', (e) => {
    e.stopPropagation();
    finish();
  });
  col.appendChild(skip);

  el.addEventListener('click', advance);
  keydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      finish();
    } else if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
      e.preventDefault();
      advance();
    }
  };
  window.addEventListener('keydown', keydown);
  setLine(0);
}

export function showChoice(prompt, options, onPick) {
  finishSilently();
  ensureStyle();
  const el = makeOverlay(true);
  const p = document.createElement('div');
  p.textContent = prompt;
  el.appendChild(p);
  (options || []).forEach((opt, i) => {
    const b = document.createElement('button');
    b.textContent = opt;
    b.style.margin = '6px';
    b.style.padding = '6px 14px';
    b.addEventListener('click', () => {
      finishSilently();
      if (onPick) onPick(i);
    });
    el.appendChild(b);
  });
  document.body.appendChild(el);
  overlay = el;
}

export function isDialogueOpen() {
  return overlay !== null;
}
