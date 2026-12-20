// M13 태스크 완료 검사: node tools/accept2.mjs <case>. 작업자는 수정 불가.
import assert from 'node:assert/strict';
import { createGrid, setTile } from '../src/map/grid.js';
import { createState, createUnit } from '../src/core/state.js';

const mk = (id, cls, x, y) => createUnit(id, cls, x, y);
const world = (...units) => createState(createGrid(8, 8), units, { rng: () => 0.5 });
const load = (p) => import('../src/' + p);

const bash = async (patchNext, patchHere) => {
  const { useSkill } = await load('combat/skills.js');
  const a = mk('p1', 'dwarf', 1, 1), d = mk('e1', 'ogre', 1, 2), s = world(a, d);
  if (patchHere) setTile(s.grid, 1, 2, patchHere);
  if (patchNext) setTile(s.grid, 1, 3, patchNext);
  const hp = d.hp;
  const r = useSkill(s, a, 'shieldBash', 1, 2);
  return { extra: hp - d.hp - r.damage, y: d.y };
};

const cases = {
  async zones() {
    const { getChantZones } = await load('core/chantZones.js');
    const m = mk('p4', 'mage', 1, 1);
    m.chant = { skillId: 'fireball', tx: 4, ty: 4 };
    const z = getChantZones(world(m));
    assert.equal(z.length, 5);
    assert.ok(z.every((t) => t.team === 'player' && t.casterId === 'p4'));
    m.alive = false;
    assert.equal(getChantZones(world(m)).length, 0);
  },
  async chantai() {
    const { decideAction } = await load('entities/enemyAI.js');
    const g = mk('e1', 'goblin', 0, 0), w = mk('p1', 'warrior', 0, 7), m = mk('p4', 'mage', 7, 0);
    m.chant = { skillId: 'fireball', tx: 3, ty: 3 };
    const { moveTo } = decideAction(world(g, w, m), g);
    assert.ok(moveTo && Math.abs(moveTo.x - 7) + moveTo.y < 7, 'must approach the chanting mage');
  },
  async hazards() {
    assert.deepEqual(await bash({ type: 'water', blocked: true }), { extra: 8, y: 2 });
    assert.deepEqual(await bash({ type: 'brazier', blocked: true }), { extra: 6, y: 2 });
    assert.deepEqual(await bash({ h: 1 }), { extra: 4, y: 2 });
    assert.deepEqual(await bash(null, { h: 1 }), { extra: 4, y: 3 });
    assert.deepEqual(await bash(), { extra: 0, y: 3 });
  },
  async braziers() {
    const { generateMap } = await load('map/mapgen.js');
    let found = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const tiles = generateMap(seed, 'ashfield').tiles.filter((t) => t.type === 'brazier');
      assert.ok(tiles.length <= 2 && tiles.every((t) => t.blocked));
      found += tiles.length;
    }
    assert.ok(found > 0);
  },
  async pushskills() {
    const { getSkill } = await load('entities/skills.js');
    assert.equal(getSkill('rageCleave').push, 1);
    assert.equal(getSkill('piercingShot').push, 1);
    assert.equal(getSkill('piercingShot').ignoreDef, true);
  },
  async rewards() {
    const { rollLoot } = await load('core/rewards.js');
    const { ITEMS } = await load('entities/items.js');
    for (const [zone, boss, rarity] of [[0, false, 'common'], [3, false, 'rare'], [0, true, 'epic']]) {
      const ids = rollLoot(zone, boss, Math.random);
      const pool = ITEMS.filter((i) => i.rarity === rarity);
      assert.equal(ids.length, Math.min(3, pool.length));
      assert.equal(new Set(ids).size, ids.length);
      assert.ok(ids.every((id) => pool.some((i) => i.id === id)));
    }
  },
  async combo() {
    const { comboMult, calcDamage } = await load('combat/actions.js');
    const a = mk('p1', 'warrior', 1, 2), d = mk('e1', 'orc', 2, 2), b = mk('p2', 'dwarf', 3, 2);
    assert.equal(comboMult(world(a, d), a, d), 1);
    assert.equal(comboMult(world(a, d, b), a, d), 1.3);
    assert.ok(calcDamage(world(a, d, b), a, d) > calcDamage(world(a, d), a, d));
    d.chant = { skillId: 'fireball', tx: 0, ty: 0 };
    assert.equal(comboMult(world(a, d), a, d), 1.25);
  },
  async memory() {
    const { burnMemory, MEMORIES } = await load('core/memory.js');
    for (const id of ['p1', 'p2', 'p3', 'p4', 'p5', 'p6']) assert.equal(MEMORIES[id].length, 3);
    const a = mk('p1', 'warrior', 1, 1), near = mk('e1', 'ogre', 1, 3), far = mk('e2', 'ogre', 7, 7);
    const s = world(a, near, far), hp = near.hp, max = a.maxHp;
    assert.equal(burnMemory(s, a).ok, true);
    assert.equal(near.hp, Math.max(0, hp - 10 - a.level));
    assert.equal(far.hp, far.maxHp);
    assert.deepEqual([a.burned, a.maxHp, a.acted], [1, max - 3, true]);
    a.acted = false;
    assert.equal(burnMemory(s, a).ok, false, 'once per battle');
  },
  async memorysave() {
    const { collectRoster, applyRoster } = await load('core/roster.js');
    const a = mk('p1', 'warrior', 0, 0);
    a.burned = 2;
    const b = mk('p1', 'warrior', 0, 0), max = b.maxHp;
    applyRoster([b], JSON.parse(JSON.stringify(collectRoster([a]))));
    assert.deepEqual([b.burned, b.maxHp, b.hp], [2, max - 6, max - 6]);
  },
};

await cases[process.argv[2]]();
console.log('accept ok:', process.argv[2]);
