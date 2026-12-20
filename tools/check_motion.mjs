// 160a 분할 태스크 검사: node tools/check_motion.mjs <hop|strike|die>. 작업자는 수정 불가.
import assert from 'node:assert/strict';
import { createMotion } from '../src/core/motion.js';
const vec = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; } });
const m = createMotion();
const a = { position: vec(), rotation: vec(), scale: vec(1, 1, 1), visible: true, userData: {} };
const near = (p, q) => Math.abs(p - q) < 0.01;
const run = () => { let top = 0, far = 0; for (let i = 0; i < 100; i++) { m.update(0.02); top = Math.max(top, a.position.y); far = Math.max(far, a.position.x); } return { top, far }; };
const which = process.argv[2];
if (which === 'hop') {
  m.hop(a, { x: 2, y: 0, z: 0 });
  assert.ok(m.busy(a) && m.longest() > 0);
  assert.ok(run().top > 0.3, 'arc');
  assert.ok(near(a.position.x, 2) && near(a.position.y, 0) && near(a.scale.y, 1) && !m.busy(a));
} else if (which === 'strike') {
  a.position.x = 2;
  m.lunge(a, { x: 3, y: 0, z: 0 });
  assert.ok(run().far > 2.4 && near(a.position.x, 2), 'lunge goes and returns');
  m.knock(a, { x: 1, y: 0, z: 0 }, 0.3);
  m.update(0.1);
  assert.ok(near(a.position.x, 2), 'delay respected');
  run();
  assert.ok(near(a.position.x, 2) && near(a.rotation.z, 0));
} else {
  let done = false;
  m.die(a, () => { done = true; });
  run();
  assert.ok(done && near(a.rotation.x, 0) && near(a.scale.x, 1) && near(a.position.y, 0), 'mesh restored after death');
}
console.log('motion ok:', which);
