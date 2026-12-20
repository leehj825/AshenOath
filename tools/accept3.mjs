// M14 태스크 완료 검사: node tools/accept3.mjs <case>. 작업자는 수정 불가.
import assert from 'node:assert/strict';
const load = (p) => import('../src/' + p);
const vec = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; } });
const mesh = () => ({ position: vec(), rotation: vec(), scale: vec(1, 1, 1), visible: true, userData: {} });
const run = (m, sec) => { for (let t = 0; t < sec; t += 0.02) m.update(0.02); };
const near = (a, b) => Math.abs(a - b) < 0.01;

const cases = {
  async motion() {
    const { createMotion } = await load('core/motion.js');
    const m = createMotion(), a = mesh();
    m.hop(a, { x: 2, y: 0, z: 0 });
    assert.ok(m.busy(a) && m.longest() > 0);
    let top = 0;
    for (let i = 0; i < 100; i++) { m.update(0.02); top = Math.max(top, a.position.y); }
    assert.ok(top > 0.3 && near(a.position.x, 2) && near(a.position.y, 0) && !m.busy(a));
    m.lunge(a, { x: 3, y: 0, z: 0 });
    let far = 0;
    for (let i = 0; i < 100; i++) { m.update(0.02); far = Math.max(far, a.position.x); }
    assert.ok(far > 2.4 && near(a.position.x, 2), 'lunge goes and returns');
    m.knock(a, { x: 1, y: 0, z: 0 }, 0.3);
    m.update(0.1);
    assert.ok(near(a.position.x, 2), 'delay respected');
    run(m, 2);
    assert.ok(near(a.position.x, 2));
    let done = false;
    m.die(a, () => { done = true; });
    run(m, 2);
    assert.ok(done && near(a.rotation.x, 0) && near(a.scale.x, 1), 'mesh restored after death');
  },
  async sync() {
    const { createMotion } = await load('core/motion.js');
    const { syncUnits } = await load('core/motionSync.js');
    const m = createMotion(), a = mesh(), b = mesh();
    const ua = { x: 0, y: 0, hp: 10, alive: true }, ub = { x: 3, y: 0, hp: 10, alive: true };
    const items = () => [{ mesh: a, unit: ua, pos: { x: ua.x, y: 0, z: ua.y } }, { mesh: b, unit: ub, pos: { x: ub.x, y: 0, z: ub.y } }];
    assert.deepEqual(syncUnits(m, items()), { damaged: [], died: [] });
    assert.ok(!m.busy(a));
    b.position.set(3, 0, 0);
    ua.x = 2; ub.hp = 4;
    const r = syncUnits(m, items());
    assert.equal(r.damaged.length, 1);
    assert.equal(r.damaged[0].amount, 6);
    assert.ok(m.busy(a) && m.busy(b));
    run(m, 3);
    ub.hp = 0; ub.alive = false;
    assert.equal(syncUnits(m, items()).died.length, 1);
  },
  async shake() {
    const { createShake } = await load('core/shake.js');
    const cam = { position: vec(5, 5, 5) };
    const s = createShake(cam, () => 0.9);
    s.trigger(1);
    s.update(0.02);
    assert.ok(cam.position.x !== 5 || cam.position.y !== 5);
    for (let i = 0; i < 100; i++) s.update(0.02);
    assert.ok(near(cam.position.x, 5) && near(cam.position.y, 5) && near(cam.position.z, 5));
  },
  async elites() {
    const { applyElite, ELITES } = await load('entities/elites.js');
    assert.equal(Object.keys(ELITES).length, 3);
    const base = () => ({ name: '오크', team: 'enemy', hp: 20, maxHp: 20, atk: 8, def: 3, mov: 4 });
    const u = applyElite(base(), 'brute');
    assert.deepEqual([u.atk, u.elite, u.hp], [11, 'brute', 20]);
    assert.ok(u.name.startsWith(ELITES.brute.name));
    const t = applyElite(base(), 'tough');
    assert.deepEqual([t.maxHp, t.hp, t.def], [28, 28, 4]);
    assert.equal(applyElite(base(), 'swift').mov, 6);
  },
  async rating() {
    const { rateBattle } = await load('core/rating.js');
    const p = (alive) => ({ team: 'player', alive });
    assert.deepEqual(rateBattle({ turn: 5, units: [p(true)] }), { noLoss: true, fast: true, bonusExp: 40 });
    assert.deepEqual(rateBattle({ turn: 12, units: [p(true), p(false)] }), { noLoss: false, fast: false, bonusExp: 0 });
  },
};

await cases[process.argv[2]]();
console.log('accept ok:', process.argv[2]);
