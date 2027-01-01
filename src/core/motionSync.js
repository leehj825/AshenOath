// core/motionSync.js — drive mesh hop/knock/die tweens from unit tile & hp changes (no three)
export function syncUnits(motion, items, minWait = 0) {
  const damaged = [];
  const died = [];

  for (const { mesh, unit } of items) {
    if (!mesh.userData.prev) {
      mesh.userData.prev = { x: unit.x, y: unit.y, hp: unit.hp, alive: unit.alive };
    }
  }

  for (const { mesh, unit, pos } of items) {
    const prev = mesh.userData.prev;
    if (prev.x !== unit.x || prev.y !== unit.y) motion.hop(mesh, pos);
  }

  const wait = Math.max(motion.longest(), minWait) + 0.12;
  for (const { mesh, unit } of items) {
    const prev = mesh.userData.prev;
    const hpDropped = unit.hp < prev.hp;
    const justDied = prev.alive && !unit.alive;
    if ((unit.alive || justDied) && hpDropped) {
      const attackerFrom = {
        x: mesh.position.x - 1,
        y: mesh.position.y,
        z: mesh.position.z,
      };
      motion.knock(mesh, attackerFrom, wait);
      damaged.push({ unit, mesh, amount: prev.hp - unit.hp });
    }
    if (justDied) {
      motion.die(mesh, () => { mesh.visible = false; }, wait);
      died.push({ unit, mesh });
    }
  }

  for (const { mesh, unit } of items) {
    mesh.userData.prev = { x: unit.x, y: unit.y, hp: unit.hp, alive: unit.alive };
  }

  return { damaged, died };
}
