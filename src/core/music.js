// 배경음 합성: 드론 패드 + 5음계 멜로디(권역별), 전투 연타, 2초 크로스페이드 (AudioContext 부재 시 no-op)

const LS_KEY = 'ashenoath.settings';
const FADE = 2;
const PENTA = [0, 3, 5, 7, 10];
const ZONE_ROOT = [110, 130.81, 98, 123.47, 82.41];

let ctx = null;
let master = null;
let active = null;

// audio.js와 동일한 설정 소스(localStorage)에서 배경음 볼륨을 읽는다
function musicVol() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const v = JSON.parse(raw).music;
      if (v != null) return Math.max(0, Math.min(1, Number(v)));
    }
  } catch {}
  return 0.6;
}

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.connect(ctx.destination);
    master.gain.exponentialRampToValueAtTime(
      Math.max(0.0001, musicVol() * 0.5), ctx.currentTime + 0.1,
    );
  } catch {
    ctx = null;
  }
  return ctx;
}

const noteFreq = (root, semi) => root * Math.pow(2, semi / 12);

function makeTrack(kind, zi) {
  const c = ctx;
  const now = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.connect(master);
  const nodes = [];
  let timer = null;
  const root = kind === 'title' ? 146.83 : ZONE_ROOT[zi % ZONE_ROOT.length];

  if (kind === 'battle') {
    for (const f of [55, 82.5]) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      o.connect(g);
      o.start(now);
      nodes.push(o);
    }
    const pulse = c.createOscillator();
    pulse.type = 'sine';
    pulse.frequency.value = 110;
    const pg = c.createGain();
    pg.gain.value = 0.0001;
    pulse.connect(pg);
    pg.connect(g);
    pulse.start(now);
    nodes.push(pulse, pg);
    timer = setInterval(() => {
      if (!ctx) return;
      const t0 = ctx.currentTime;
      pg.gain.cancelScheduledValues(t0);
      pg.gain.setValueAtTime(0.0001, t0);
      pg.gain.exponentialRampToValueAtTime(0.15, t0 + 0.05);
      pg.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35);
    }, 700);
  } else {
    for (const f of [root, root * 1.5, root * 2]) {
      const o = c.createOscillator();
      o.type = 'sine';
      o.frequency.value = f;
      const lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 600;
      o.connect(lp);
      lp.connect(g);
      o.start(now);
      nodes.push(o, lp);
    }
    timer = setInterval(() => {
      if (!ctx) return;
      const semi = PENTA[(Math.random() * PENTA.length) | 0];
      const o = ctx.createOscillator();
      o.type = 'triangle';
      o.frequency.value = noteFreq(root, 12 + semi);
      const eg = ctx.createGain();
      const t0 = ctx.currentTime;
      eg.gain.setValueAtTime(0.0001, t0);
      eg.gain.exponentialRampToValueAtTime(0.12, t0 + 0.05);
      eg.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.2);
      o.connect(eg);
      eg.connect(g);
      o.start(t0);
      o.stop(t0 + 1.3);
    }, 2200);
  }

  const track = {
    gain: g,
    fadeTo(v, t) {
      const t0 = ctx.currentTime;
      g.gain.cancelScheduledValues(t0);
      g.gain.setValueAtTime(Math.max(0.0001, g.gain.value), t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0001, v), t0 + t);
    },
    stop(t) {
      this.fadeTo(0.0001, t);
      setTimeout(() => {
        if (timer) clearInterval(timer);
        for (const n of nodes) {
          try { n.stop(); } catch {}
          try { n.disconnect(); } catch {}
        }
        try { g.disconnect(); } catch {}
      }, t * 1000 + 80);
    },
  };
  return track;
}

function play(kind, zi) {
  const c = ensure();
  if (!c) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const next = makeTrack(kind, zi);
  const prev = active;
  active = next;
  next.fadeTo(0.6, FADE);
  if (prev) prev.stop(FADE);
}

export function playTitleMusic() {
  play('title', 0);
}

export function playZoneMusic(i) {
  play('zone', Number.isInteger(i) ? i : 0);
}

export function playBattleMusic(i) {
  play('battle', Number.isInteger(i) ? i : 0);
}

export function stopMusic() {
  if (active) {
    active.stop(FADE);
    active = null;
  }
}

export default { playTitleMusic, playZoneMusic, playBattleMusic, stopMusic };
