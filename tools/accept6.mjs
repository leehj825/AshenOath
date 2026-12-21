// M18 task checks (job ability growth / sub-skill slots): node tools/accept6.mjs <case>. Workers must not edit.
import assert from 'node:assert/strict';
const load = (q) => import('../src/' + q);

async function mk(charId, jobId, level = 1) {
  const { createPartyUnit } = await load('core/party.js');
  const u = createPartyUnit({ charId, jobId }, 0, 0);
  u.level = level;
  return u;
}

const cases = {
  async tree() {
    const { JOBS, JOB_TREE } = await load('entities/jobs.js');
    const { SKILLS } = await load('entities/skills.js');
    for (const id of Object.keys(JOBS)) {
      const t = JOB_TREE[id];
      assert.ok(Array.isArray(t) && t.length >= 2 && t.length <= 4, id + ' tree size');
      const seen = new Set();
      for (const n of t) {
        assert.ok(SKILLS[n.skill], id + ' skill exists ' + n.skill);
        assert.ok(Number.isInteger(n.jp) && n.jp > 0 && n.jp <= 150);
        assert.ok(!seen.has(n.skill)); seen.add(n.skill);
      }
      for (let i = 1; i < t.length; i++) assert.ok(t[i].jp >= t[i - 1].jp, id + ' cost ascending');
    }
  },
  async abilities() {
    const A = await load('core/abilities.js');
    const J = await load('core/jobs.js');
    const { JOB_TREE } = await load('entities/jobs.js');
    const k = await mk('kailen', 'warrior', 1);
    assert.equal(A.subSlots(k), 2 + 0); // kailen bonus +1, level<5 base 1
    const b = await mk('bran', 'warrior', 1);
    assert.equal(A.subSlots(b), 1);
    b.level = 5; assert.equal(A.subSlots(b), 2);
    b.level = 8; assert.equal(A.subSlots(b), 3);
    const first = JOB_TREE.warrior[0];
    assert.equal(A.learnAbility(b, 'warrior', first.skill), false, 'no jp yet');
    A.gainJp(b, first.jp + 5);
    assert.equal(b.jp.warrior, first.jp + 5);
    assert.equal(A.learnAbility(b, 'archer', JOB_TREE.archer[0].skill), false, 'not current job');
    assert.equal(A.learnAbility(b, 'warrior', first.skill), true);
    assert.equal(b.jp.warrior, 5);
    assert.ok(b.mastered.includes(first.skill));
    assert.equal(A.learnAbility(b, 'warrior', first.skill), false, 'already mastered');
    // switch jobs: needs owned
    assert.equal(A.switchJob(b, 'mage'), false, 'not owned');
    b.level = 3; J.chooseJob(b, 'mage', {});
    assert.equal(b.jobId, 'mage');
    assert.equal(A.switchJob(b, 'warrior'), true);
    assert.equal(b.jobId, 'warrior');
    assert.equal(A.switchJob(b, 'warrior'), false, 'same job');
    assert.equal(b.jobLog.length, 1, 'switching does not use a job pick');
    // equip a mastered warrior skill while mage
    A.switchJob(b, 'mage');
    assert.ok(!b.skills.includes(first.skill));
    assert.equal(A.equipSub(b, first.skill), true);
    assert.ok(b.skills.includes(first.skill) && b.subSkills.includes(first.skill));
    assert.equal(A.equipSub(b, 'fireball'), false, 'not mastered');
    assert.equal(A.unequipSub(b, first.skill), true);
    assert.ok(!b.skills.includes(first.skill));
    // slot limit: level 3 => 1 slot
    b.level = 3;
    const t = JOB_TREE.mage;
    A.gainJp(b, 500);
    for (const n of t) A.learnAbility(b, 'mage', n.skill);
    A.switchJob(b, 'warrior');
    let ok = 0;
    for (const n of t) if (A.equipSub(b, n.skill)) ok++;
    assert.equal(ok, 1, 'only subSlots(b)=1 equipped');
    assert.equal(b.subSkills.length, 1);
    // own-job skills cannot be equipped as sub
    assert.equal(A.equipSub(b, 'powerStrike'), false);
    // jp award
    const u1 = await mk('bran', 'warrior', 1); const u2 = await mk('kael', 'rogue', 1);
    A.awardBattleJp([u1, u2], { victory: true });
    assert.ok(u1.jp.warrior > 0 && u2.jp.rogue > 0);
    const before = u1.jp.warrior;
    A.awardBattleJp([u1], { victory: false });
    assert.ok(u1.jp.warrior > before && u1.jp.warrior - before < before, 'defeat gives less');
    // fusion keeps mastered pool
    const f = await mk('kailen', 'warrior', 3);
    A.gainJp(f, 200); A.learnAbility(f, 'warrior', JOB_TREE.warrior[0].skill);
    J.chooseJob(f, 'mage', {}); f.level = 8;
    J.fuseJobs(f, 'warrior', 'mage', { fusionUnlocked: true });
    assert.ok(f.mastered.includes(JOB_TREE.warrior[0].skill), 'mastered survives fusion');
  },
  async abilitiesRoster() {
    const A = await load('core/abilities.js');
    const { JOB_TREE } = await load('entities/jobs.js');
    const { collectRoster, applyRoster } = await load('core/roster.js');
    const J = await load('core/jobs.js');
    const b = await mk('bran', 'warrior', 5);
    A.gainJp(b, 300); A.learnAbility(b, 'warrior', JOB_TREE.warrior[0].skill);
    b.level = 3; J.chooseJob(b, 'mage', {}); b.level = 5;
    A.equipSub(b, JOB_TREE.warrior[0].skill);
    A.gainJp(b, 7);
    const r = JSON.parse(JSON.stringify(collectRoster([b])));
    const f = await mk('bran', 'warrior', 1);
    applyRoster([f], r);
    assert.equal(f.jobId, 'mage');
    assert.deepEqual(f.mastered, b.mastered);
    assert.deepEqual(f.subSkills, b.subSkills);
    assert.equal(f.jp.mage, 7);
    assert.ok(f.skills.includes(JOB_TREE.warrior[0].skill), 'sub skill active after restore');
    // old save entry without jp fields must not crash
    const g = await mk('bran', 'warrior', 1);
    const old = JSON.parse(JSON.stringify(r)); delete old[0].jp; delete old[0].mastered; delete old[0].subSkills;
    applyRoster([g], old);
    assert.ok(Array.isArray(g.mastered ?? []));
  },
  async pool() {
    const P = await load('core/jobPool.js');
    assert.deepEqual(P.STARTING_POOL, ['warrior', 'cleric']);
    assert.equal(P.getPool({}), null);
    const old = { flags: {} };
    P.ensurePool(old); assert.equal(old.flags.jobPool, undefined, 'old save untouched');
    const c = { party: [{ charId: 'kailen', jobId: 'warrior' }, { charId: 'bran', jobId: 'warrior' }], flags: {} };
    P.ensurePool(c);
    assert.deepEqual([...c.flags.jobPool].sort(), ['cleric', 'warrior']);
    assert.equal(P.addToPool(c, 'mage'), true);
    assert.equal(P.addToPool(c, 'mage'), false);
    assert.deepEqual(P.getPool(c.flags).sort(), ['cleric', 'mage', 'warrior']);
    const { JOBS } = await load('entities/jobs.js');
    for (const j of Object.values(P.JOIN_JOBS)) assert.ok(JOBS[j]);
    const A = await load('core/abilities.js');
    const b = await mk('bran', 'warrior', 1);
    assert.equal(A.switchJob(b, 'mage', ['mage']), true, 'pool job allowed');
    assert.ok(b.owned.includes('mage'));
    assert.equal(A.switchJob(b, 'archer', ['mage']), false, 'not in pool');
  },
  async aptitude() {
    const A = await load('core/abilities.js');
    const { JOB_APTITUDE } = await load('entities/jobs.js');
    assert.ok(JOB_APTITUDE.mira.includes('mage'));
    const a = await mk('bran', 'warrior', 1), n = await mk('bran', 'archer', 1);
    A.awardBattleJp([a, n], { victory: true });
    assert.equal(a.jp.warrior, 18); assert.equal(n.jp.archer, 12);
  },
  async poolEvents() {
    const F = await load('core/partyFlow.js');
    const P = await load('core/jobPool.js');
    const c = { party: [{ charId: 'kailen', jobId: 'warrior' }, { charId: 'bran', jobId: 'warrior' }], flags: {}, roster: [] };
    for (const ev of F.PARTY_EVENTS) if (!ev.condition) F.applyEvent(c, ev);
    const pool = P.getPool(c.flags);
    for (const j of ['warrior', 'cleric', 'guardian', 'rogue', 'mage', 'archer']) assert.ok(pool.includes(j), 'pool has ' + j);
    assert.ok(!pool.includes('oathguard') && !pool.includes('ashpriest'));
    const g = F.PARTY_EVENTS.find((e) => e.id === 'hunter_grant');
    assert.ok(g && g.type === 'grant' && g.jobId === 'archer' && g.at.zone === 2);
  },
  async poolFilter() {
    const J = await load('core/jobs.js');
    const u = await mk('bran', 'warrior', 3);
    const all = J.availableJobs(u, {});
    assert.ok(all.includes('archer') && all.includes('mage'), 'no pool = all base jobs');
    const some = J.availableJobs(u, { jobPool: ['warrior', 'cleric'] });
    assert.deepEqual([...some].sort(), ['cleric', 'warrior']);
    const st = J.availableJobs(u, { jobPool: ['warrior'], oathguard_owner: 'bran' });
    assert.ok(st.includes('oathguard'), 'story jobs ignore the pool');
  },
  async legacy() {
    const A = await load('core/abilities.js');
    const k = await mk('kailen', 'warrior', 1);
    const leg = [{ from: 'kael', skill: 'daggerThrow', item: 'x' }, { from: 'bran', skill: 'guardStrike', item: 'y' }];
    A.claimLegacies(k, leg);
    assert.ok(k.mastered.includes('daggerThrow') && k.mastered.includes('guardStrike'));
    A.claimLegacies(k, leg);
    assert.equal(k.mastered.filter((s) => s === 'daggerThrow').length, 1, 'no duplicates');
    const b = await mk('bran', 'warrior', 1);
    A.claimLegacies(b, leg);
    assert.ok(!(b.mastered ?? []).includes('daggerThrow'), 'only the protagonist inherits');
  },
};

const name = process.argv[2];
if (!cases[name]) { console.error('unknown case ' + name + '; have: ' + Object.keys(cases).join(', ')); process.exit(2); }
await cases[name]();
console.log('accept6 ' + name + ' ok');
