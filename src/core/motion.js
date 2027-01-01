// core/motion.js — pure tween engine for mesh hop animations (no three, no DOM, no rAF)
export function createMotion() {
  const queueMap = new Map();
  const easeInOut = (k) => k * k * (3 - 2 * k);
  const lungeFactor = (k) => {
    const ks = [0, 0.25, 0.55, 1], vs = [0, -0.15, 0.65, 0];
    for (let i = 0; i < ks.length - 1; i++) {
      if (k <= ks[i + 1]) {
        const t = (k - ks[i]) / (ks[i + 1] - ks[i]);
        return vs[i] + (vs[i + 1] - vs[i]) * t;
      }
    }
    return vs[vs.length - 1];
  };
  function queue(mesh, t) {
    let q = queueMap.get(mesh);
    if (!q) { q = []; queueMap.set(mesh, q); }
    q.push(t);
  }
  function remaining(t) {
    if (t.done) return 0;
    return (t.delay || 0) + Math.max(0, t.dur - (t.elapsed || 0));
  }
  function update(dt) {
    for (const q of queueMap.values()) {
      let t = q[0];
      while (t && t.done) { q.shift(); t = q[0]; }
      if (!t) continue;
      if (t.step === undefined) {
        t.delay = Math.max(0, t.delay - dt);
        if (t.delay <= 0) t.step = t.start();
        continue;
      }
      t.elapsed += dt;
      let k = t.dur > 0 ? t.elapsed / t.dur : 1;
      if (k >= 1) { k = 1; t.done = true; }
      t.step(k);
    }
  }
  function busy(mesh) {
    const q = queueMap.get(mesh);
    return !!q && q.some((t) => !t.done);
  }
  function longest() {
    let max = 0;
    for (const q of queueMap.values())
      for (const t of q) { const r = remaining(t); if (r > max) max = r; }
    return max;
  }
  function hop(mesh, to, delay) {
    const dist = Math.hypot(to.x - mesh.position.x, to.z - mesh.position.z);
    const dur = Math.min(0.55, 0.18 + 0.07 * dist);
    queue(mesh, {
      delay: delay || 0, dur, done: false, elapsed: 0,
      start() {
        mesh.userData?.onTween?.('hop', to);
        const { x, y, z } = mesh.position, sy = mesh.scale.y;
        if (mesh.userData?.rig) {
          return (k) => {
            mesh.position.x = x + (to.x - x) * k;
            mesh.position.z = z + (to.z - z) * k;
            mesh.position.y = y + (to.y - y) * k;
          };
        }
        return (k) => {
          const e = easeInOut(k);
          mesh.position.x = x + (to.x - x) * e;
          mesh.position.z = z + (to.z - z) * e;
          mesh.position.y = y + (to.y - y) * k + Math.sin(Math.PI * k) * 0.7;
          mesh.scale.y = (k > 0.8 ? sy * 0.82 : sy);
          if (k >= 1) mesh.scale.y = sy;
        };
      },
    });
  }
  function lunge(mesh, target, delay) {
    const sx = mesh.position.x, sz = mesh.position.z;
    const dx = target.x - sx, dz = target.z - sz;
    const dist = Math.hypot(dx, dz);
    const nx = dist > 0 ? dx / dist : 0, nz = dist > 0 ? dz / dist : 0;
    queue(mesh, {
      delay: delay || 0, dur: 0.3, done: false, elapsed: 0,
      start() {
        mesh.userData?.onTween?.('lunge', target);
        if (mesh.userData?.ranged) return () => {};
        return (k) => {
          const f = lungeFactor(k) * dist;
          mesh.position.x = sx + nx * f;
          mesh.position.z = sz + nz * f;
        };
      },
    });
  }
  function knock(mesh, from, delay) {
    const sx = mesh.position.x, sz = mesh.position.z, srz = mesh.rotation.z;
    const dx = mesh.position.x - from.x, dz = mesh.position.z - from.z;
    const dist = Math.hypot(dx, dz);
    const nx = dist > 0 ? dx / dist : 0, nz = dist > 0 ? dz / dist : 0;
    queue(mesh, {
      delay: delay || 0, dur: 0.28, done: false, elapsed: 0,
      start() {
        mesh.userData?.onTween?.('knock', from);
        return (k) => {
          const f = 0.35 * Math.sin(Math.PI * k);
          mesh.position.x = sx + nx * f;
          mesh.position.z = sz + nz * f;
          mesh.rotation.z = srz + 0.25 * Math.sin(k * Math.PI * 4) * (1 - k);
          if (k >= 1) mesh.rotation.z = srz;
        };
      },
    });
  }
  function die(mesh, done, delay) {
    const rig = mesh.userData?.rig;
    const rx = mesh.rotation.x, py = mesh.position.y;
    const sx = mesh.scale.x, sy = mesh.scale.y, sz = mesh.scale.z;
    queue(mesh, {
      delay: delay || 0, dur: rig ? 0.9 : 0.6, done: false, elapsed: 0,
      start() {
        mesh.userData?.onTween?.('die');
        if (rig) {
          return (k) => { if (k >= 1 && done) done(); };
        }
        return (k) => {
          mesh.rotation.x = rx + (Math.PI / 2 - rx) * k;
          mesh.position.y = py + Math.sin(Math.PI * k) * 0.3;
          const s = 1 - 0.8 * k;
          mesh.scale.x = sx * s;
          mesh.scale.y = sy * s;
          mesh.scale.z = sz * s;
          if (k >= 1) {
            mesh.rotation.x = rx;
            mesh.position.y = py;
            mesh.scale.x = sx;
            mesh.scale.y = sy;
            mesh.scale.z = sz;
            if (done) done();
          }
        };
      },
    });
  }
  // 아직 끝나지 않은 동작이 하나라도 있는지 (longest는 대기열 합을 세지 않는다)
  function active() {
    for (const q of queueMap.values()) if (q.some((t) => !t.done)) return true;
    return false;
  }
  return { update, busy, active, longest, hop, lunge, knock, die };
}
