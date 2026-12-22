// M16 task checks: node tools/accept4.mjs <case>. Workers must not edit.
import assert from 'node:assert/strict';
const load = (q) => import('../src/' + q);

const cases = {
  async refugee() {
    const { getClass } = await load('entities/classes.js');
    const { createUnit } = await load('core/state.js');
    const c = getClass('refugee');
    assert.ok(c && c.team === 'player' && c.maxHp >= 15 && c.atk === 0 && c.skills.length === 0);
    const u = createUnit('n1', 'refugee', 1, 1);
    assert.equal(u.team, 'player');
  },
  async escortSetup() {
    const { setupBattle } = await load('core/battleSetup.js');
    const { createCampaign } = await load('core/campaign.js');
    const { makeRng } = await load('core/rng.js');
    const c = createCampaign(); c.zoneIndex = 1; c.nodeIndex = 0;
    const s = setupBattle(c, makeRng(3), 3);
    assert.equal(s.objective.type, 'escort');
    const npc = s.units.find((u) => u.classId === 'refugee');
    assert.ok(npc && npc.npc === true && s.escort === npc, 'refugee unit exists and is state.escort');
    assert.ok(Number.isInteger(s.objective.exitX) && Number.isInteger(s.objective.exitY));
    assert.ok(!(s.objective.exitX === npc.x && s.objective.exitY === npc.y), 'exit differs from start');
    assert.ok(!s.units.some((u) => u !== npc && u.alive && u.x === s.objective.exitX && u.y === s.objective.exitY), 'exit tile is free');
    // other objectives have no refugee
    const c2 = createCampaign();
    assert.ok(!setupBattle(c2, makeRng(3), 3).units.some((u) => u.classId === 'refugee'));
  },
  async escortRules() {
    const { collectRoster } = await load('core/roster.js');
    const u = { id: 'n1', classId: 'refugee', npc: true, team: 'player', alive: true, level: 1, exp: 0, equipment: {} };
    const w = { id: 'p1', classId: 'warrior', team: 'player', alive: true, level: 2, exp: 0, equipment: {} };
    const r = collectRoster([u, w]);
    assert.ok(!JSON.stringify(r).includes('refugee'), 'roster never keeps the refugee');
    const { createObjective, battleResult } = await load('core/objectives.js');
    const mk = (id, team, x, y, extra = {}) => ({ id, team, x, y, alive: true, hp: 10, maxHp: 10, ...extra });
    const npc = mk('n1', 'player', 3, 3, { classId: 'refugee', npc: true, name: '피난민' });
    const hero = mk('p1', 'player', 0, 0, { classId: 'warrior' });
    const foe = mk('e1', 'enemy', 5, 5, { classId: 'goblin' });
    const st = { units: [npc, hero, foe], escort: npc, turn: 1, zoneIndex: 1, objective: createObjective('escort', { exitX: 3, exitY: 3 }) };
    assert.equal(battleResult(st), 'player', 'refugee on exit wins');
    npc.x = 2; npc.alive = false; npc.hp = 0;
    assert.equal(battleResult(st), 'enemy', 'refugee dead loses');
  },
  async wolf() {
    const { buildWolf } = await load('entities/rig/wolfRig.js');
    const w = buildWolf();
    assert.ok(w.root && typeof w.pose === 'function');
    for (const n of ['idle', 'run', 'bite', 'hit', 'die']) assert.ok(w.clips.includes(n), 'clip ' + n);
    const snap = () => JSON.stringify(Object.values(w.parts).map((p) => [p.rotation.x, p.rotation.z, p.position.y].map((v) => +v.toFixed(4))));
    for (const n of ['idle', 'run', 'bite', 'hit', 'die']) {
      w.pose(n, 0); const a = snap(); w.pose(n, 0.25); const b = snap();
      assert.notEqual(a, b, n + ' moves over time');
    }
    assert.ok(Object.keys(w.parts).length >= 8, 'body, head, tail, 4 legs, jaw/ears');
    const cols = new Set(); w.root.traverse((o) => { if (o.material?.color) cols.add(o.material.color.getHex()); });
    assert.ok(cols.size >= 5, 'wolf colours ' + cols.size);
  },
  async wolfBody() {
    const { buildWolf } = await load('entities/rig/wolfRig.js');
    const w = buildWolf();
    assert.ok(w.root && typeof w.pose === 'function');
    for (const n of ['idle', 'run', 'bite', 'hit', 'die']) assert.ok(w.clips.includes(n), 'clip ' + n);
    for (const k of ['body', 'chest', 'head', 'jaw', 'earL', 'earR', 'tail', 'legFL', 'legFR', 'legBL', 'legBR']) assert.ok(w.parts[k], 'part ' + k);
    const cols = new Set(); w.root.traverse((o) => { if (o.material?.color) cols.add(o.material.color.getHex()); });
    assert.ok(cols.size >= 5, 'wolf colours ' + cols.size);
    w.pose('idle', 0);
  },
  async wolfMove() {
    const { buildWolf } = await load('entities/rig/wolfRig.js');
    const w = buildWolf();
    const snap = () => JSON.stringify(Object.values(w.parts).map((p) => [p.rotation.x, p.rotation.z, p.position.y].map((v) => +v.toFixed(4))));
    for (const n of ['idle', 'run']) { w.pose(n, 0); const a = snap(); w.pose(n, 0.25); const b = snap(); assert.notEqual(a, b, n + ' moves over time'); }
  },
  async wolfMesh() {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const g = createUnitMesh({ id: 'w', classId: 'ash_wolf', team: 'enemy' });
    assert.ok(g.userData.creature && typeof g.userData.creature.pose === 'function');
    assert.ok(createUnitMesh({ id: 'g', classId: 'goblin', team: 'enemy' }).children.length > 0);
  },
  async wolfWire() {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const { createAnimator } = await load('core/animator.js');
    const g = createUnitMesh({ id: 'w', classId: 'ash_wolf', team: 'enemy' });
    assert.ok(g.userData.creature && typeof g.userData.creature.pose === 'function');
    const a = createAnimator(); a.add(g);
    for (let i = 0; i < 20; i++) a.update(0.05);
    g.userData.onTween?.('lunge', { x: 1, y: 0, z: 1 });
    for (let i = 0; i < 20; i++) a.update(0.05);
    g.userData.onTween?.('knock', { x: 1, y: 0, z: 1 });
    g.userData.onTween?.('die', { x: 1, y: 0, z: 1 });
    for (let i = 0; i < 30; i++) a.update(0.05);
  },
  async tap() {
    const { createTapConfirm } = await load('core/tapConfirm.js');
    const t = createTapConfirm();
    assert.equal(t.tap('e1'), 'preview');
    assert.equal(t.tap('e1'), 'confirm');
    assert.equal(t.tap('e1'), 'preview', 'confirm resets');
    assert.equal(t.tap('e2'), 'preview');
    assert.equal(t.tap('e1'), 'preview', 'different target restarts');
    t.reset();
    assert.equal(t.tap('e1'), 'preview');
  },
};
await cases[process.argv[2]]();
console.log('accept ok:', process.argv[2]);
