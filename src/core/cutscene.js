// 3D 컷신 엔진: 히어로가 걷고·돌고·표정 짓고·대사하는 연출을 재생한다
import * as THREE from 'three';
import { buildFigure } from '../entities/rig/figure.js';
import { lookForMember } from '../entities/partyLook.js';
import { createHeroFigure } from '../entities/heroModels.js';
import { CHARACTERS } from '../entities/characters.js';
import { easeOut } from './cameraControls.js';
import { buildStage } from './stage.js';

const EMOTE_DUR = 0.6;
const FACE_DUR = 0.25;
const FX_DUR = 1200;
const MARKER_Y = 2.6;

function restPose(f) {
  for (const j of Object.values(f.j)) j.rotation.set(0, 0, 0);
  f.root.position.y = 0;
}
function setBone(f, bone, x, y, z) {
  const j = bone === 'hips' ? f.hips : f.j[bone];
  if (j) j.rotation.set(x, y, z);
}
const EMOTES = {
  shake: { head: [0, 0.7, 0] },
  jump: { hipL: [-0.7, 0, 0], hipR: [-0.7, 0, 0], kneeL: [0.9, 0, 0], kneeR: [0.9, 0, 0] },
  nod: { head: [0.55, 0, 0] },
  look: { head: [0, -0.6, 0] },
  kneel: { hips: [-0.9, 0, 0], hipL: [-1.6, 0, 0], hipR: [-1.6, 0, 0], kneeL: [2.2, 0, 0], kneeR: [2.2, 0, 0] },
  raise: { shL: [0, 0, -2.7], shR: [0, 0, 2.7], elL: [0, 0, -0.4], elR: [0, 0, 0.4] },
};

export function stepsFromLines(lines, idByName) {
  return (lines ?? []).map(({ speaker, text }) => {
    const id = typeof idByName === 'function' ? idByName(speaker) : idByName?.[speaker];
    return { say: { id: id ?? null, text } };
  });
}

export function playCutscene(ctx, script, onDone) {
  const done = () => { if (!ctx || typeof document === 'undefined') { onDone?.(); } };
  if (!ctx?.scene || !ctx.scene.scene || typeof document === 'undefined') { done(); return; }
  const S = ctx.scene; // createScene 결과
  const parent = ctx.parent ?? ctx.scene.scene;
  const THREE_OK = typeof THREE !== 'undefined';
  const heroes = new Map();
  let skipped = false, finished = false, dom = null, skipBtn = null, backdrop = null, stageName = null;
  const savedTarget = S.getTarget?.()?.clone?.() ?? null;
  const savedZoom = S.getZoom?.() ?? 1;
  const savedOffset = S.camera?.position.clone().sub(savedTarget ?? new THREE.Vector3());
  const savedBg = S.scene.background, savedFog = S.scene.fog;

  function cleanup() {
    if (finished) return; finished = true;
    for (const h of heroes.values()) {
      parent.remove(h.group);
      h.group.traverse(o => { o.geometry?.dispose?.(); if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.dispose?.()); });
    }
    heroes.clear();
    backdrop?.dispose?.(); backdrop = null;
    dom?.remove(); dom = null;
    if (savedTarget) { S.setView?.({ x: savedOffset.x, y: savedOffset.y, z: savedOffset.z }); S.setTarget(savedTarget.x, savedTarget.y, savedTarget.z); S.setZoom?.(savedZoom); }
    S.scene.background = savedBg; S.scene.fog = savedFog;
    onDone?.();
  }
  function animate(durMs, fn) {
    return new Promise(res => {
      const t0 = performance.now();
      const tick = now => {
        if (skipped) return res();
        const t = Math.min(1, (now - t0) / Math.max(1, durMs));
        fn(easeOut(t), t, now);
        S.render?.();
        t < 1 ? requestAnimationFrame(tick) : res();
      };
      requestAnimationFrame(tick);
    });
  }
  const wait = ms => new Promise(res => { const id = setTimeout(res, ms); const iv = setInterval(() => { if (skipped) { clearTimeout(id); clearInterval(iv); res(); } }, 30); });

  async function doBackdrop(name) {
    if (name === stageName) return;
    backdrop?.dispose?.(); backdrop = null;
    stageName = name;
    try { backdrop = buildStage(name, parent, S.scene); }
    catch { backdrop = null; }
  }
  async function doSet({ id, charId, x = 0, z = 0, face = 0 }) {
    const lk = lookForMember({ charId }) ?? LOOKS[CHARACTERS[charId]?.startJob ? 'warrior' : 'warrior'];
    if (!lk || !THREE_OK) return;
    const hero = createHeroFigure(charId);
    let f;
    if (hero) f = hero;
    else { f = buildFigure(lk); f.root.scale.setScalar(0.7); }
    const group = new THREE.Group(); group.add(f.root);
    group.position.set(x, 0, z);
    group.rotation.y = typeof face === 'number' ? face : Math.atan2(face[0] - x, face[1] - z);
    parent.add(group);
    heroes.set(id, { group, fig: f, charId });
  }
  async function doWalk({ id, to, dur = 800 }) {
    const h = heroes.get(id); if (!h) return;
    const sx = h.group.position.x, sz = h.group.position.z;
    const dx = to[0] - sx, dz = to[1] - sz, len = Math.hypot(dx, dz);
    if (len < 1e-6) return;
    await animate(dur, (e, t) => {
      h.group.position.x = sx + dx * e; h.group.position.z = sz + dz * e;
      h.group.rotation.y = Math.atan2(dx, dz);
      const sw = Math.sin(t * Math.PI * 8) * 0.55;
      setBone(h.fig, 'hipL', sw, 0, 0); setBone(h.fig, 'hipR', -sw, 0, 0);
      setBone(h.fig, 'kneeL', Math.max(0, -sw) * 1.2, 0, 0); setBone(h.fig, 'kneeR', Math.max(0, sw) * 1.2, 0, 0);
    });
    restPose(h.fig);
  }
  async function doFace({ id, to }) {
    const h = heroes.get(id); if (!h) return;
    const tgt = typeof to === 'string' ? heroes.get(to) : null;
    const p = tgt ? tgt.group.position : Array.isArray(to) ? { x: to[0], z: to[1] } : null;
    if (!p) return;
    const want = Math.atan2(p.x - h.group.position.x, p.z - h.group.position.z);
    const from = h.group.rotation.y;
    let d = want - from; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
    await animate(FACE_DUR * 1000, e => { h.group.rotation.y = from + d * e; });
  }
  async function doEmote({ id, kind }) {
    const h = heroes.get(id); const pose = EMOTES[kind]; if (!h || !pose) return;
    const jump = kind === 'jump';
    await animate(EMOTE_DUR * 1000, (e, t) => {
      restPose(h.fig);
      const k = kind === 'shake' ? Math.sin(t * Math.PI * 6) : e;
      for (const [b, r] of Object.entries(pose)) setBone(h.fig, b, r[0] * k, r[1] * k, r[2] * k);
      if (jump) h.group.position.y = Math.sin(t * Math.PI) * 0.4;
    });
    restPose(h.fig);
  }
  async function doCam({ at, look, dur = 700 }) {
    if (!S.camera) return;
    const fromPos = S.camera.position.clone();
    const fromTgt = S.getTarget?.()?.clone?.() ?? new THREE.Vector3(look[0], look[1], look[2]);
    const toPos = new THREE.Vector3(...at), toTgt = new THREE.Vector3(...look);
    await animate(dur, e => {
      const p = fromPos.clone().lerp(toPos, e), t = fromTgt.clone().lerp(toTgt, e);
      S.setView?.({ x: p.x - t.x, y: p.y - t.y, z: p.z - t.z });
      S.setTarget(t.x, t.y, t.z);
    });
  }
  async function doSay({ id, text, hold }) {
    const h = id ? heroes.get(id) : null;
    const box = dom.querySelector('.dlg');
    const nameEl = dom.querySelector('.dlg-name'), textEl = dom.querySelector('.dlg-text');
    if (id) { nameEl.textContent = CHARACTERS[h?.charId]?.name ?? id; nameEl.style.display = ''; box.classList.remove('caption'); }
    else { nameEl.textContent = ''; nameEl.style.display = 'none'; box.classList.add('caption'); }
    textEl.textContent = text;
    box.style.display = '';
    let marker = null;
    if (h) {
      marker = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.3, 6), new THREE.MeshBasicMaterial({ color: 0xffd84a }));
      marker.rotation.x = Math.PI; marker.position.set(0, MARKER_Y, 0); h.group.add(marker);
    }
    await new Promise(res => {
      let doneFlag = false;
      const finish = () => { if (doneFlag) return; doneFlag = true; clearTimeout(timer); document.removeEventListener('pointerdown', onTap); document.removeEventListener('keydown', onKey); res(); };
      const onTap = e => { if (!skipped && e.target !== skipBtn && !skipBtn?.contains(e.target)) finish(); };
      const onKey = e => { if (e.key === 'Enter') finish(); };
      const timer = hold ? setTimeout(finish, hold) : 0;
      document.addEventListener('pointerdown', onTap);
      document.addEventListener('keydown', onKey);
      const bob = now => { if (!doneFlag && !skipped) { if (marker) marker.position.y = MARKER_Y + Math.sin(now / 200) * 0.06; requestAnimationFrame(bob); } };
      requestAnimationFrame(bob);
      const iv = setInterval(() => { if (skipped) { clearInterval(iv); finish(); } }, 30);
      const origFinish = finish; finish._iv = iv; // iv 정리용 아래
      const wrap = () => { clearInterval(iv); origFinish(); };
      document.removeEventListener('pointerdown', onTap); document.removeEventListener('keydown', onKey);
      document.addEventListener('pointerdown', onTap); document.addEventListener('keydown', onKey);
      // finish가 iv를 정리하도록 래핑: 실제 정리
      const _f = finish;
    });
    box.style.display = 'none';
    if (marker) { h.group.remove(marker); marker.geometry.dispose(); marker.material.dispose(); }
  }
  async function doFx(kind) {
    if (kind === 'flash' || kind === 'fade') {
      const ov = document.createElement('div');
      ov.style.cssText = `position:fixed;inset:0;pointer-events:none;z-index:60;background:${kind === 'flash' ? '#fff' : '#000'};opacity:${kind === 'flash' ? 1 : 0};transition:opacity .4s;`;
      dom.appendChild(ov);
      requestAnimationFrame(() => { ov.style.opacity = kind === 'flash' ? '0' : '1'; });
      await wait(kind === 'flash' ? 350 : 500);
      if (kind === 'fade') requestAnimationFrame(() => { ov.style.opacity = '0'; });
      await wait(450); ov.remove(); return;
    }
    if (!THREE_OK) return;
    const N = 60, pos = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { pos[i * 3] = (Math.random() - 0.5) * 14; pos[i * 3 + 1] = Math.random() * 5; pos[i * 3 + 2] = (Math.random() - 0.5) * 14; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: kind === 'ember' ? 0xff8c3a : 0xdddddd, size: 0.09, transparent: true, opacity: 0.85 });
    const pts = new THREE.Points(geo, mat); parent.add(pts);
    await animate(FX_DUR, (e, t, now) => {
      const a = geo.attributes.position.array;
      for (let i = 0; i < N; i++) { a[i * 3 + 1] -= 0.03; if (a[i * 3 + 1] < 0) a[i * 3 + 1] = 5; }
      geo.attributes.position.needsUpdate = true;
    });
    parent.remove(pts); geo.dispose(); mat.dispose();
  }

  // DOM: 대화창 + 건너뛰기
  dom = document.createElement('div');
  dom.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:50;font-family:sans-serif;';
  dom.innerHTML = '<button class="skip" style="position:absolute;top:12px;right:12px;pointer-events:auto;padding:8px 16px;background:#222;color:#ffd84a;border:1px solid #ffd84a;border-radius:6px;cursor:pointer;">건너뛰기</button>' +
    '<div class="dlg" style="position:absolute;left:50%;bottom:28px;transform:translateX(-50%);min-width:min(560px,86vw);max-width:86vw;background:rgba(10,10,16,.88);border:1px solid #8a7a4a;border-radius:10px;padding:14px 18px;display:none;color:#f0e8d0;pointer-events:none;">' +
    '<div class="dlg-name" style="color:#ffd84a;font-weight:bold;margin-bottom:4px;"></div><div class="dlg-text" style="line-height:1.5;"></div></div>';
  document.body.appendChild(dom);
  skipBtn = dom.querySelector('.skip');
  skipBtn.addEventListener('click', e => { e.stopPropagation(); skipped = true; });

  (async () => {
    try {
      for (let i = 0; i < script.length;) {
        if (skipped) break;
        if (script[i].par) {
          const group = [];
          while (i < script.length && script[i].par) group.push(script[i++]);
          await Promise.all(group.map(runStep));
        } else await runStep(script[i++]);
      }
    } finally { cleanup(); }
  })();

  async function runStep(step) {
    if (skipped) return;
    if (step.delay) await wait(step.delay); // 화면이 어두워진 뒤에 무대를 바꿀 때
    if (step.backdrop) await doBackdrop(step.backdrop);
    else if (step.set) await doSet(step.set);
    else if (step.walk) await doWalk(step.walk);
    else if (step.face) await doFace(step.face);
    else if (step.emote) await doEmote(step.emote);
    else if (step.cam) await doCam(step.cam);
    else if (step.say) await doSay(step.say);
    else if (step.fx) await doFx(step.fx);
    else if (typeof step.wait === 'number') await wait(step.wait);
  }
}
