// 태스크 완료 검사: node tools/accept.mjs <case>. 작업자는 수정 불가.
import assert from 'node:assert/strict';
import { createGrid, setTile } from '../src/map/grid.js';
import { createState, createUnit } from '../src/core/state.js';

const mk = (id, cls, x, y) => createUnit(id, cls, x, y);
const world = (...units) => createState(createGrid(8, 8), units, { rng: () => 0.5 });
const load = (p) => import('../src/' + p);

const cases = {
  async counter() {
    const { attackUnit } = await load('combat/actions.js');
    const a = mk('p1', 'warrior', 1, 1), d = mk('e1', 'orc', 1, 2);
    attackUnit(world(a, d), a, d);
    assert.ok(a.hp < a.maxHp, 'melee defender must counter');
    const b = mk('p2', 'archer', 1, 1), e = mk('e2', 'orc', 1, 3);
    attackUnit(world(b, e), b, e);
    assert.equal(b.hp, b.maxHp, 'no counter against ranged');
  },
  async backstab() {
    const { attackUnit } = await load('combat/actions.js');
    const hit = (facing) => {
      const a = mk('p1', 'warrior', 3, 4), d = mk('e1', 'goblin', 3, 3);
      d.facing = facing;
      return attackUnit(world(a, d), a, d).damage;
    };
    assert.ok(hit(0) > hit(1) && hit(1) > hit(2), 'rear > side > front');
  },
  async skills() {
    const { useSkill } = await load('combat/skills.js');
    const { getUnlockedSkills } = await load('entities/skills.js');
    for (const [cls, skill, y] of [['warrior', 'powerStrike', 2], ['dwarf', 'shieldBash', 2], ['archer', 'piercingShot', 3], ['rogue', 'daggerThrow', 2]]) {
      const a = mk('p1', cls, 1, 1), d = mk('e1', 'orc', 1, y);
      assert.ok(getUnlockedSkills(a).includes(skill), cls + ' lacks ' + skill + ' at level 1');
      const r = useSkill(world(a, d), a, skill, 1, y);
      assert.ok(r.ok && r.damage >= 5, skill + ' must scale with atk');
    }
  },
  async cooldown() {
    const { useSkill, canUseSkill } = await load('combat/skills.js');
    const { startPhase } = await load('core/turnManager.js');
    const a = mk('p1', 'warrior', 1, 1), d = mk('e1', 'ogre', 1, 2), s = world(a, d);
    useSkill(s, a, 'powerStrike', 1, 2);
    startPhase(s, 'player');
    assert.equal(canUseSkill(a, 'powerStrike'), false, 'still cooling down');
    startPhase(s, 'player');
    assert.equal(canUseSkill(a, 'powerStrike'), true, 'ready again');
  },
  async effects() {
    const { useSkill, resolveChants } = await load('combat/skills.js');
    const a = mk('p1', 'dwarf', 1, 1), d = mk('e1', 'ogre', 1, 2), s = world(a, d);
    useSkill(s, a, 'shieldBash', 1, 2);
    assert.equal(d.y, 3, 'shieldBash pushes 1 tile');
    setTile(s.grid, 1, 4, { blocked: true });
    const b = mk('p2', 'dwarf', 1, 2), hp = d.hp;
    s.units.push(b);
    const r = useSkill(s, b, 'shieldBash', 1, 3);
    assert.ok(d.y === 3 && hp - d.hp > r.damage, 'collision adds damage');
    const m = mk('p3', 'mage', 5, 1), x = mk('e2', 'orc', 5, 4), y = mk('e3', 'orc', 6, 4), w = world(m, x, y);
    useSkill(w, m, 'fireball', 5, 4);
    resolveChants(w, 'player');
    assert.ok(x.hp < x.maxHp && y.hp < y.maxHp, 'fireball hits radius 1');
  },
  async threat() {
    const { threatTiles } = await load('core/threat.js');
    const s = world(mk('p1', 'warrior', 0, 0), mk('e1', 'goblin', 4, 4));
    const t = threatTiles(s);
    assert.ok(t.has('4,0') || t.has('4,1'), 'move + range');
    assert.ok(!t.has('0,0'));
    assert.equal(s.units[1].x, 4);
  },
  async ai() {
    const { decideAction } = await load('entities/enemyAI.js');
    const p = mk('p1', 'warrior', 4, 0), e = mk('e1', 'orc', 4, 7);
    const d = decideAction(world(p, e), e);
    assert.equal(Math.abs(d.moveTo.x - 4) + Math.abs(d.moveTo.y), 4, 'must close as far as possible');
  },
  async growth() {
    const { grantExp } = await load('core/growth.js');
    const a = mk('p1', 'warrior', 0, 0), atk = a.atk, hp = a.maxHp;
    assert.equal(grantExp(a, 100), 1);
    assert.ok(a.level === 2 && a.atk > atk && a.maxHp > hp);
    const { attackUnit } = await load('combat/actions.js');
    const b = mk('p2', 'warrior', 1, 1), d = mk('e1', 'orc', 1, 2);
    attackUnit(world(b, d), b, d);
    assert.ok(b.exp > 0, 'attacking grants exp');
  },
  async roster() {
    const { setupBattle } = await load('core/battleSetup.js');
    const { createCampaign } = await load('core/campaign.js');
    const { collectRoster } = await load('core/roster.js');
    const { makeRng } = await load('core/rng.js');
    const c = createCampaign();
    const first = setupBattle(c, makeRng(1), 1).units[0];
    first.level = 3;
    first.equipment = { weapon: null, armor: null, charm: null };
    c.roster = collectRoster([first]);
    const next = setupBattle(c, makeRng(2), 2).units[0];
    assert.equal(next.level, 3);
    assert.ok(next.atk > 10 && next.hp === next.maxHp, 'level stats persist');
  },
  async balance() {
    const { setupBattle } = await load('core/battleSetup.js');
    const { createCampaign } = await load('core/campaign.js');
    const { makeRng } = await load('core/rng.js');
    const { decideAction, decideCast } = await load('entities/enemyAI.js');
    const { moveUnit, attackUnit, waitUnit } = await load('combat/actions.js');
    const { useSkill } = await load('combat/skills.js');
    const { endPhase, checkWinner } = await load('core/turnManager.js');
    const rate = (zoneIndex) => {
      let wins = 0;
      for (let seed = 1; seed <= 30; seed++) {
        const c = Object.assign(createCampaign(), { zoneIndex, nodeIndex: 2 });
        c.roster = [1, 2, 3, 4, 5, 6].map((n) => ({ id: 'p' + n, level: 1 + zoneIndex, exp: 0 }));
        const s = setupBattle(c, makeRng(seed), seed);
        for (let i = 0; i < 120 && !s.winner; i++) {
          for (const u of s.units) {
            if (!u.alive || u.team !== s.phase) continue;
            const k = decideCast(s, u);
            if (k) useSkill(s, u, k.skillId, k.tx, k.ty);
            else {
              const d = decideAction(s, u);
              if (d.moveTo) moveUnit(s, u, d.moveTo.x, d.moveTo.y);
              if (d.attack) attackUnit(s, u, d.attack);
            }
            waitUnit(u);
          }
          checkWinner(s);
          endPhase(s);
        }
        if (s.winner === 'player') wins++;
      }
      return wins / 30;
    };
    const r = [rate(0), rate(1), rate(2)];
    console.log('boss win rates', r);
    assert.ok(r[0] >= 0.6 && r[1] >= 0.45 && r[2] >= 0.3, 'boss too hard: ' + r);
  },
  async intent() {
    const { getIntents } = await load('core/intent.js');
    const a = mk('p1', 'warrior', 1, 4), e = mk('e1', 'orc', 1, 1);
    e.moved = true;
    const s = world(a, e);
    let rolls = 0;
    s.rng = () => { rolls++; return 0.5; };
    const got = getIntents(s);
    assert.deepEqual(got, [{ enemyId: 'e1', targetId: 'p1' }]);
    assert.deepEqual([e.x, e.y, e.moved, a.hp, rolls], [1, 1, true, a.maxHp, 0], 'must not change state');
  },
  async promoskills() {
    const { SKILLS } = await load('entities/skills.js');
    const { PROMOTIONS } = await load('entities/promotions.js');
    for (const b of Object.values(PROMOTIONS).flat()) assert.ok(SKILLS[b.skill], 'missing ' + b.skill);
    for (const id of ['emberThrow', 'firstAid']) assert.ok(SKILLS[id], 'missing ' + id);
  },
  async oaths() {
    const { OATHS, applyOath, oathMult } = await load('entities/oaths.js');
    assert.equal(Object.keys(OATHS).length, 6);
    const a = mk('p1', 'warrior', 1, 1), atk = a.atk, def = a.def;
    a.oath = 'fury'; applyOath(a);
    assert.deepEqual([a.atk, a.def], [atk + 4, def - 3]);
    const l = mk('p2', 'rogue', 1, 1), e = mk('e1', 'orc', 1, 2), f = mk('p3', 'mage', 2, 1);
    l.oath = 'lone';
    assert.equal(oathMult(world(l, e), l, e), 1.25);
    assert.equal(oathMult(world(l, e, f), l, e), 0.85);
    const g = mk('p4', 'dwarf', 3, 3), x = mk('e2', 'orc', 3, 2), y = mk('e3', 'orc', 3, 4);
    g.oath = 'steadfast';
    assert.equal(oathMult(world(g, x, y), x, g), 0.7);
    assert.equal(oathMult(world(g, x), x, g), 1);
  },
  async oathwire() {
    const { calcDamage } = await load('combat/actions.js');
    const a = mk('p1', 'warrior', 1, 1), d = mk('e1', 'goblin', 1, 2);
    const s = world(a, d), base = calcDamage(s, a, d);
    a.oath = 'lone';
    assert.ok(calcDamage(s, a, d) > base);
  },
  async persist() {
    const { collectRoster, applyRoster } = await load('core/roster.js');
    const a = mk('p1', 'warrior', 0, 0);
    Object.assign(a, { oath: 'fury', scars: ['burn'], together: { p2: 3 }, learned: ['shieldBash'] });
    const b = mk('p1', 'warrior', 0, 0);
    applyRoster([b], JSON.parse(JSON.stringify(collectRoster([a]))));
    assert.deepEqual([b.oath, b.scars, b.together, b.learned], ['fury', ['burn'], { p2: 3 }, ['shieldBash']]);
    assert.ok(b.skills.includes('shieldBash'));
  },
  async oathsetup() {
    const { setupBattle } = await load('core/battleSetup.js');
    const { createCampaign } = await load('core/campaign.js');
    const { makeRng } = await load('core/rng.js');
    const c = createCampaign();
    const plain = setupBattle(c, makeRng(1), 1).units[0];
    c.roster = [{ id: 'p1', level: 1, exp: 0, oath: 'fury' }];
    const u = setupBattle(c, makeRng(1), 1).units[0];
    assert.equal(u.atk, plain.atk + 4);
    assert.equal(u.baseAtk, u.atk);
  },
  async scars() {
    const { applyScars, awardScars, healMult } = await load('entities/scars.js');
    const a = mk('p1', 'warrior', 0, 0), b = mk('p2', 'dwarf', 1, 0), c = mk('p3', 'archer', 2, 0), e = mk('e1', 'orc', 5, 5);
    a.alive = false; a.hp = 0; b.hp = 5; b.lastHit = 'fire';
    const s = world(a, b, c, e);
    const news = awardScars(s);
    assert.deepEqual([a.scars, b.scars, c.scars ?? []], [['deathdoor'], ['burn'], []]);
    assert.ok(news.length === 2 && s.news.length === 2);
    awardScars(s);
    assert.deepEqual(b.scars, ['burn']);
    const res = b.res; applyScars(b);
    assert.equal(b.res, res + 3);
    assert.equal(healMult(b), 0.75);
  },
  async scarwire() {
    const { attackUnit } = await load('combat/actions.js');
    const { useSkill } = await load('combat/skills.js');
    const a = mk('p1', 'warrior', 1, 1), d = mk('e1', 'orc', 1, 2);
    attackUnit(world(a, d), d, a);
    assert.equal(a.lastHit, 'blade');
    const heal = (scars) => {
      const m = mk('p5', 'cleric', 1, 1), t = mk('p1', 'warrior', 1, 2);
      t.hp = 1; t.scars = scars;
      return useSkill(world(m, t), m, 'heal', 1, 2).amount;
    };
    assert.ok(heal(['burn']) < heal([]));
    const { resolveChants } = await load('combat/skills.js');
    const g = mk('e2', 'goblin_shaman', 4, 4), v = mk('p2', 'dwarf', 4, 6);
    g.chant = { skillId: 'fireball', tx: 4, ty: 6 };
    resolveChants(world(g, v), 'enemy');
    assert.equal(v.lastHit, 'fire');
  },
  async scarsetup() {
    const { setupBattle } = await load('core/battleSetup.js');
    const { createCampaign } = await load('core/campaign.js');
    const { makeRng } = await load('core/rng.js');
    const c = createCampaign();
    const plain = setupBattle(c, makeRng(1), 1).units[0];
    c.roster = [{ id: 'p1', level: 1, exp: 0, scars: ['blade'] }];
    const u = setupBattle(c, makeRng(1), 1).units[0];
    assert.deepEqual([u.def, u.maxHp, u.hp], [plain.def + 2, plain.maxHp - 4, plain.maxHp - 4]);
  },
  async learn() {
    const { recordTogether } = await load('core/learn.js');
    const a = mk('p1', 'warrior', 1, 1), b = mk('p2', 'dwarf', 2, 2), s = world(a, b);
    for (let i = 0; i < 5; i++) recordTogether(s);
    assert.ok(!a.skills.includes('shieldBash'));
    const news = recordTogether(s);
    assert.ok(a.skills.includes('shieldBash') && a.learned.includes('shieldBash') && b.skills.includes('powerStrike'));
    assert.equal(news.length, 2);
    assert.equal(recordTogether(s).length, 0);
  },
  async learnwire() {
    const { endPhase } = await load('core/turnManager.js');
    const a = mk('p1', 'warrior', 1, 1), b = mk('p2', 'dwarf', 2, 1), e = mk('e1', 'orc', 6, 6);
    const s = world(a, b, e);
    endPhase(s);
    assert.equal(a.together.p2, 1);
    endPhase(s);
    assert.equal(a.together.p2, 1);
  },
};

await cases[process.argv[2]]();
console.log('accept ok:', process.argv[2]);
