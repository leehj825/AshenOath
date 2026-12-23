// 투사체, 마법진, 데미지 플로팅 텍스트 (three 렌더 이펙트)
import * as THREE from 'three';
import { tileToWorld } from '../map/grid.js';
import { tileTopY } from '../map/mapRenderer.js';
import { CONFIG } from '../config.js';

export function createEffects(scene, grid) {
  const markers = new Map();
  const floaters = [];
  const bursts = [];
  const projectiles = [];
  const particles = [];
  const slashes = [];
  const rings = [];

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
    const kind = opts && typeof opts === 'object' ? opts.kind : null;
    let style = styleFor(opts);
    const dmg = parseInt((text.match(/(\d+)/) || ['0'])[0], 10) || 0;
    if (kind === 'crit' || dmg >= 15) style = { color: '#ffa040', scale: 1.6 };
    const sx = 1.2 * style.scale, sy = 0.6 * style.scale;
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
    sprite.scale.set(sx, sy, 1);
    const w = tileToWorld(x, y);
    sprite.position.set(w.x, tileTopY(tileOf(x, y)) + 1.2 * CONFIG.unitScale, w.z);
    scene.add(sprite);
    floaters.push({ obj: sprite, t: 0, pop: true, sx, sy });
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
    mesh.position.set(w.x, tileTopY(tileOf(x, y)) + 0.5 * CONFIG.unitScale, w.z);
    scene.add(mesh);
    bursts.push({ obj: mesh, t: 0 });
  }

  function slash(fromX, fromY, toX, toY) {
    const wa = tileToWorld(fromX, fromY);
    const wb = tileToWorld(toX, toY);
    const ya = tileTopY(tileOf(fromX, fromY)) + 0.7 * CONFIG.unitScale;
    const yb = tileTopY(tileOf(toX, toY)) + 0.7 * CONFIG.unitScale;
    const pts = [new THREE.Vector3(wa.x, ya, wa.z), new THREE.Vector3(wb.x, yb, wb.z)];
    const geo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.07, 6, false);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    scene.add(mesh);
    slashes.push({ obj: mesh, t: 0 });
  }

  function sparks(x, y, color = 0xffd060) {
    const w = tileToWorld(x, y);
    const baseY = tileTopY(tileOf(x, y)) + 0.7 * CONFIG.unitScale;
    for (let i = 0; i < 14; i++) {
      const geo = new THREE.BoxGeometry(0.08, 0.08, 0.08);
      const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(w.x, baseY, w.z);
      scene.add(mesh);
      const a = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 1.5;
      particles.push({
        obj: mesh, t: 0, life: 0.45, type: 'spark',
        vel: new THREE.Vector3(Math.cos(a) * speed, 2 + Math.random(), Math.sin(a) * speed),
      });
    }
  }

  function dust(x, y) {
    const w = tileToWorld(x, y);
    const baseY = tileTopY(tileOf(x, y)) + 0.1;
    for (let i = 0; i < 8; i++) {
      const geo = new THREE.CylinderGeometry(0.25, 0.25, 0.12, 8);
      const mat = new THREE.MeshBasicMaterial({ color: 0x8a7a6a, transparent: true, opacity: 0.7 });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(w.x, baseY, w.z);
      scene.add(mesh);
      const a = Math.random() * Math.PI * 2;
      const speed = 0.6 + Math.random() * 0.8;
      particles.push({
        obj: mesh, t: 0, life: 0.4, type: 'dust',
        vel: new THREE.Vector3(Math.cos(a) * speed, 0, Math.sin(a) * speed),
      });
    }
  }

  function projectile(fromX, fromY, toX, toY, color = 0xffd060, arc = 0.8) {
    const wa = tileToWorld(fromX, fromY);
    const wb = tileToWorld(toX, toY);
    const ya = tileTopY(tileOf(fromX, fromY)) + 0.5 * CONFIG.unitScale;
    const yb = tileTopY(tileOf(toX, toY)) + 0.5 * CONFIG.unitScale;
    const geo = new THREE.SphereGeometry(0.18, 10, 8);
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(wa.x, ya, wa.z);
    scene.add(mesh);
    const trail = [];
    const trailGeo = new THREE.SphereGeometry(0.08, 6, 5);
    for (let i = 0; i < 5; i++) {
      const tmat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5 });
      const t = new THREE.Mesh(trailGeo, tmat);
      t.position.copy(mesh.position);
      scene.add(t);
      trail.push(t);
    }
    projectiles.push({
      obj: mesh, trail, t: 0,
      from: new THREE.Vector3(wa.x, ya, wa.z),
      to: new THREE.Vector3(wb.x, yb, wb.z),
      arc,
    });
  }

  function explosion(x, y, color = 0xff7a30) {
    const w = tileToWorld(x, y);
    const baseY = tileTopY(tileOf(x, y)) + 0.1;
    const geo = new THREE.RingGeometry(0.1, 0.3, 24);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshBasicMaterial({
      color, transparent: true, opacity: 1, side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.position.set(w.x, baseY, w.z);
    scene.add(ring);
    rings.push({ obj: ring, t: 0 });
    burst(x, y, color);
    sparks(x, y, color);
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
      if (f.pop) {
        const m = Math.max(1, 2 - f.t / 0.15);
        f.obj.scale.set(f.sx * m, f.sy * m, 1);
      }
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
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.t += dt;
      const k = Math.min(p.t / 0.25, 1);
      const e = 1 - (1 - k) * (1 - k);
      const px = p.from.x + (p.to.x - p.from.x) * e;
      const pz = p.from.z + (p.to.z - p.from.z) * e;
      const py = p.from.y + (p.to.y - p.from.y) * e + Math.sin(k * Math.PI) * p.arc;
      p.obj.position.set(px, py, pz);
      p.obj.material.opacity = 1 - k;
      for (let j = 0; j < p.trail.length; j++) {
        const te = Math.max(0, k - j * 0.04);
        const tx = p.from.x + (p.to.x - p.from.x) * te;
        const tz = p.from.z + (p.to.z - p.from.z) * te;
        const ty = p.from.y + (p.to.y - p.from.y) * te + Math.sin(te * Math.PI) * p.arc;
        p.trail[j].position.set(tx, ty, tz);
        p.trail[j].material.opacity = 0.5 * (1 - k);
      }
      if (k >= 1) {
        dispose(p.obj);
        p.trail.forEach((t) => { scene.remove(t); t.material.dispose(); });
        p.trail[0].geometry.dispose();
        projectiles.splice(i, 1);
      }
    }
    for (let i = rings.length - 1; i >= 0; i--) {
      const r = rings[i];
      r.t += dt;
      const k = Math.min(r.t / 0.5, 1);
      const s = 0.3 + 3 * k;
      r.obj.scale.set(s, s, s);
      r.obj.material.opacity = 1 - k;
      if (k >= 1) { dispose(r.obj); rings.splice(i, 1); }
    }
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.t += dt;
      p.vel.y -= dt * 5;
      p.obj.position.addScaledVector(p.vel, dt);
      const k = Math.min(p.t / p.life, 1);
      p.obj.material.opacity = 1 - k;
      if (p.type === 'dust') {
        const g = 1 + 3 * k;
        p.obj.scale.set(g, 1, g);
      }
      if (k >= 1) { dispose(p.obj); particles.splice(i, 1); }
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
    particles.forEach((p) => dispose(p.obj));
    particles.length = 0;
    projectiles.forEach((p) => {
      dispose(p.obj);
      p.trail.forEach((t) => { scene.remove(t); t.material.dispose(); });
      p.trail[0].geometry.dispose();
    });
    projectiles.length = 0;
    rings.forEach((r) => dispose(r.obj));
    rings.length = 0;
  }

  return { update, chantMarker, floatText, burst, slash, sparks, dust, projectile, explosion, clear, critText, backText, healText, mpText, missText };
}
