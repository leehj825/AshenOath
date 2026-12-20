// 투사체, 마법진, 데미지 플로팅 텍스트 (three 렌더 이펙트)
import * as THREE from 'three';
import { tileToWorld } from '../map/grid.js';
import { tileTopY } from '../map/mapRenderer.js';

export function createEffects(scene, grid) {
  const markers = new Map();
  const floaters = [];
  const bursts = [];
  const projectiles = [];
  const particles = [];
  const slashes = [];

  const tileOf = (x, y) => grid.tiles[y * grid.w + x];

  function dispose(obj) {
    scene.remove(obj);
    if (obj.geometry) obj.geometry.dispose();
    if (obj.material) {
      if (obj.material.map) obj.material.map.dispose();
      obj.material.dispose();
    }
  }

  function chantMarker(unit, on) {
    const id = unit.id;
    if (on) {
      if (markers.has(id)) return;
      const geo = new THREE.TorusGeometry(0.5, 0.05, 6, 24);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ color: 0xb070ff, transparent: true, opacity: 0.9 });
      const mesh = new THREE.Mesh(geo, mat);
      const w = tileToWorld(unit.x, unit.y);
      mesh.position.set(w.x, tileTopY(tileOf(unit.x, unit.y)) + 0.15, w.z);
      scene.add(mesh);
      markers.set(id, { mesh, t: 0 });
    } else if (markers.has(id)) {
      dispose(markers.get(id).mesh);
      markers.delete(id);
    }
  }

  const KIND = {
    crit: { color: '#ffd24a', scale: 1.5 },
    back: { color: '#ffd24a', scale: 1.5 },
    heal: { color: '#7CFC7C', scale: 1.0 },
    mp: { color: '#5aa0ff', scale: 1.0 },
    miss: { color: '#b0b0b0', scale: 0.9 },
  };

  function styleFor(opts) {
    if (opts && typeof opts === 'object') {
      const k = KIND[opts.kind];
      if (k) return k;
      return { color: opts.color || '#ffffff', scale: 1.0 };
    }
    return { color: opts || '#ffffff', scale: 1.0 };
  }

  function floatText(x, y, text, opts) {
    const style = styleFor(opts);
    const canvas = document.createElement('canvas');
    canvas.width = 64; canvas.height = 32;
    const ctx = canvas.getContext('2d');
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.lineWidth = 4; ctx.strokeStyle = 'black';
    ctx.strokeText(text, 32, 16);
    ctx.fillStyle = style.color;
    ctx.fillText(text, 32, 16);
    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(1.2 * style.scale, 0.6 * style.scale, 1);
    const w = tileToWorld(x, y);
    sprite.position.set(w.x, tileTopY(tileOf(x, y)) + 1.2, w.z);
    scene.add(sprite);
    floaters.push({ obj: sprite, t: 0 });
  }

  const critText = (x, y, text) => floatText(x, y, text, { kind: 'crit' });
  const backText = (x, y, text) => floatText(x, y, text, { kind: 'back' });
  const healText = (x, y, text) => floatText(x, y, text, { kind: 'heal' });
  const mpText = (x, y, text) => floatText(x, y, text, { kind: 'mp' });
  const missText = (x, y) => floatText(x, y, 'MISS', { kind: 'miss' });

  function burst(x, y, color = 0xffa040) {
    const geo = new THREE.IcosahedronGeometry(0.3, 0);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    const w = tileToWorld(x, y);
    mesh.position.set(w.x, tileTopY(tileOf(x, y)) + 0.5, w.z);
    scene.add(mesh);
    bursts.push({ obj: mesh, t: 0 });
  }

  function slash(fromX, fromY, toX, toY) {
    const wa = tileToWorld(fromX, fromY);
    const wb = tileToWorld(toX, toY);
    const ya = tileTopY(tileOf(fromX, fromY)) + 0.7;
    const yb = tileTopY(tileOf(toX, toY)) + 0.7;
    const pts = [new THREE.Vector3(wa.x, ya, wa.z), new THREE.Vector3(wb.x, yb, wb.z)];
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.07, 6, false);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    slashes.push({ obj: mesh, t: 0 });
  }

  function update(dt) {
    markers.forEach((m) => {
      m.t += dt;
      m.mesh.rotation.y += dt * 2;
      const s = 1 + 0.25 * Math.sin(m.t * 6);
      m.mesh.scale.set(s, s, 1);
      m.mesh.material.opacity = 0.55 + 0.35 * (0.5 + 0.5 * Math.sin(m.t * 6));
    });
    for (let i = floaters.length - 1; i >= 0; i--) {
      const f = floaters[i];
      f.t += dt;
      f.obj.position.y += dt / 0.9;
      f.obj.material.opacity = Math.max(0, 1 - f.t / 0.9);
      if (f.t >= 0.9) { dispose(f.obj); floaters.splice(i, 1); }
    }
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.t += dt;
      const k = Math.min(b.t / 0.5, 1);
      const s = 0.3 + (2.2 - 0.3) * k;
      b.obj.scale.set(s, s, s);
      b.obj.material.opacity = 1 - k;
      if (b.t >= 0.5) { dispose(b.obj); bursts.splice(i, 1); }
    }
    for (let i = slashes.length - 1; i >= 0; i--) {
      const s = slashes[i];
      s.t += dt;
      const k = Math.min(s.t / 0.35, 1);
      s.obj.material.opacity = 1 - k;
      s.obj.scale.set(1 + 0.4 * k, 1, 1 + 0.4 * k);
      if (k >= 1) { dispose(s.obj); slashes.splice(i, 1); }
    }
  }

  function clear() {
    markers.forEach((m) => dispose(m.mesh));
    markers.clear();
    floaters.forEach((f) => dispose(f.obj));
    floaters.length = 0;
    bursts.forEach((b) => dispose(b.obj));
    bursts.length = 0;
    slashes.forEach((s) => dispose(s.obj));
    slashes.length = 0;
  }

  return { update, chantMarker, floatText, burst, slash, clear, critText, backText, healText, mpText, missText };
}
