// WebAudio 합성 효과음/배경음 (파일 없음, AudioContext 부재 시 안전)

const LS_KEY = 'ashenoath.settings';
const DEFAULTS = { sfx: 0.8, music: 0.6 };

let ctx = null;
let sfxGain = null;
let musicGain = null;
let musicNodes = [];
const vol = { sfx: DEFAULTS.sfx, music: DEFAULTS.music };

// {type, f0, f1, dur, gain, noise, gliss} — name별로 파형/음정/길이 지정
const SFX = {
  click: { type: 'square', f0: 660, f1: 660, dur: 0.06, gain: 0.25 },
  move: { type: 'sine', f0: 300, f1: 400, dur: 0.08, gain: 0.18 },
  hit: { type: 'triangle', f0: 200, f1: 120, dur: 0.12, gain: 0.4 },
  crit: { type: 'sawtooth', f0: 320, f1: 80, dur: 0.25, gain: 0.5 },
  heal: { type: 'sine', f0: 520, f1: 780, dur: 0.3, gain: 0.3 },
  fireball: { type: 'sawtooth', f0: 140, f1: 60, dur: 0.4, gain: 0.45, noise: true },
  chant: { type: 'sine', f0: 220, f1: 330, dur: 0.5, gain: 0.25 },
  ko: { type: 'square', f0: 160, f1: 40, dur: 0.4, gain: 0.4 },
  levelup: { type: 'triangle', f0: 440, f1: 880, dur: 0.4, gain: 0.35, gliss: true },
  confirm: { type: 'sine', f0: 523, f1: 659, dur: 0.12, gain: 0.25 },
  torch: { type: 'sawtooth', f0: 90, f1: 70, dur: 0.2, gain: 0.3, noise: true },
};

function loadVol() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) Object.assign(vol, JSON.parse(raw));
  } catch {}
  vol.sfx = clamp(vol.sfx);
  vol.music = clamp(vol.music);
}

function clamp(v) {
  const n = Number(v);
  if (Number.isNaN(n)) return DEFAULTS.sfx;
  return Math.max(0, Math.min(1, n));
}

function ensureContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
    sfxGain = ctx.createGain();
    sfxGain.gain.value = vol.sfx;
    sfxGain.connect(ctx.destination);
    musicGain = ctx.createGain();
    musicGain.gain.value = vol.music * 0.4;
    musicGain.connect(ctx.destination);
  } catch {
    ctx = null;
  }
  return ctx;
}

function noiseBuffer(c, seconds) {
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  return buf;
}

function startMusic() {
  if (!ctx || musicNodes.length) return;
  const now = ctx.currentTime;
  for (const f of [110, 165, 220]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = f;
    osc.connect(musicGain);
    osc.start(now);
    musicNodes.push(osc);
  }
}

function stopMusic() {
  for (const osc of musicNodes) {
    try { osc.stop(); } catch {}
    osc.disconnect();
  }
  musicNodes = [];
}

export function initAudio() {
  loadVol();
  const c = ensureContext();
  if (c && c.state === 'suspended') {
    c.resume().catch(() => {});
  }
  if (c) startMusic();
  return c || null;
}

export function playSfx(name) {
  const def = SFX[name];
  const c = ensureContext();
  if (!c || !def || (vol.sfx <= 0)) return;
  if (c.state === 'suspended') c.resume().catch(() => {});
  const now = c.currentTime;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, now);
  g.gain.exponentialRampToValueAtTime(def.gain, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, now + def.dur);
  g.connect(sfxGain);

  const osc = c.createOscillator();
  osc.type = def.type;
  if (def.gliss) {
    osc.frequency.exponentialRampToValueAtTime(def.f1, now + def.dur);
  } else {
    osc.frequency.setValueAtTime(def.f0, now);
    osc.frequency.linearRampToValueAtTime(def.f1, now + def.dur);
  }
  osc.connect(g);
  osc.start(now);
  osc.stop(now + def.dur + 0.02);

  if (def.noise) {
    const src = c.createBufferSource();
    src.buffer = noiseBuffer(c, def.dur);
    const ng = c.createGain();
    ng.gain.value = def.gain * 0.4;
    src.connect(ng);
    ng.connect(sfxGain);
    src.start(now);
    src.stop(now + def.dur);
  }
}

export function setVolume(sfx, music) {
  vol.sfx = clamp(sfx);
  vol.music = clamp(music);
  try {
    const raw = localStorage.getItem(LS_KEY);
    const cur = raw ? JSON.parse(raw) : {};
    cur.sfx = vol.sfx;
    cur.music = vol.music;
    localStorage.setItem(LS_KEY, JSON.stringify(cur));
  } catch {}
  if (sfxGain) sfxGain.gain.value = vol.sfx;
  if (musicGain) musicGain.gain.value = vol.music * 0.4;
}

export default { initAudio, playSfx, setVolume };
