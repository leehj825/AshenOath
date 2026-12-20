// core/motion.js — pure tween engine for mesh hop animations (no three, no DOM, no rAF)
export function createMotion() {
  const queueMap = new Map();
  const easeInOut = (k) => k * k * (3 - 2 * k);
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
        const { x, y, z } = mesh.position, sy = mesh.scale.y;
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
  return { update, busy, longest, hop };
}
