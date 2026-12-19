// 화면 중앙을 가로지르는 넓은 시네마틱 배너 (활성 배너가 있으면 대기열에 저장)

const BANNER_HEIGHT = '64px';
const BANNER_MARGIN = '12px';
const BANNER_Z = '40';
const BANNER_COLOR = '#e8d8a0';
const BANNER_DURATION = 2600; // ms
const BANNER_SLIDE = 520; // ms

let queue = [];
let active = false;

function ensureStyle() {
  const style = document.createElement('style');
  style.textContent = [
    '@keyframes aoBannerIn{from{transform:translateX(60%);opacity:0}to{transform:translateX(0);opacity:1}}',
    '@keyframes aoBannerOut{from{transform:translateX(0);opacity:1}to{transform:translateX(-60%);opacity:0}}',
  ].join('');
  document.head.appendChild(style);
}

function next() {
  active = false;
  if (queue.length === 0) return;
  active = true;
  const item = queue.shift();
  render(item.text, item.opts);
}

function render(text, opts) {
  ensureStyle();
  const color = (opts && opts.color) || BANNER_COLOR;
  const duration = (opts && opts.duration) || BANNER_DURATION;

  const el = document.createElement('div');
  Object.assign(el.style, {
    position: 'fixed',
    left: BANNER_MARGIN,
    right: BANNER_MARGIN,
    top: '50%',
    height: BANNER_HEIGHT,
    marginTop: `-${BANNER_HEIGHT}`,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    textAlign: 'center',
    color: color,
    fontSize: '26px',
    fontWeight: 'bold',
    fontFamily: 'serif',
    letterSpacing: '0.08em',
    textShadow: '0 2px 8px rgba(0,0,0,.9)',
    background: 'linear-gradient(90deg, rgba(10,10,16,0), rgba(10,10,16,.92), rgba(10,10,16,0))',
    border: '1px solid rgba(232,216,160,.18)',
    borderRadius: '4px',
    zIndex: BANNER_Z,
    pointerEvents: 'none',
    opacity: '0',
  });
  el.textContent = text;
  el.style.animation = `aoBannerIn ${BANNER_SLIDE}ms ease-out forwards`;
  document.body.appendChild(el);

  setTimeout(() => {
    el.style.animation = `aoBannerOut ${BANNER_SLIDE}ms ease-in forwards`;
    el.addEventListener('animationend', () => {
      el.remove();
      next();
    }, { once: true });
  }, duration);
}

export function showBanner(text, opts) {
  queue.push({ text: text || '', opts: opts || {} });
  if (!active) next();
}

export function isBannerActive() {
  return active;
}
