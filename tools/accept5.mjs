// M17 task checks (characters / jobs / party flow): node tools/accept5.mjs <case>. Workers must not edit.
import assert from 'node:assert/strict';
const load = (q) => import('../src/' + q);
const IDS = ['kailen', 'bran', 'seren', 'borin', 'kael', 'mira'];
const BASE = ['warrior', 'guardian', 'archer', 'mage', 'cleric', 'rogue'];

async function mk(charId, jobId, level = 1) {
  const { createPartyUnit } = await load('core/party.js');
  const u = createPartyUnit({ charId, jobId }, 0, 0);
  u.level = level;
  return u;
}

const cases = {
  async characters() {
    const { CHARACTERS, PROTAGONIST } = await load('entities/characters.js');
    assert.equal(PROTAGONIST, 'kailen');
    assert.deepEqual(Object.keys(CHARACTERS).sort(), [...IDS].sort());
    const looks = new Set();
    for (const id of IDS) {
      const c = CHARACTERS[id];
      assert.equal(c.id, id);
      assert.ok(typeof c.name === 'string' && /[가-힣]/.test(c.name), id + ' korean name');
      assert.ok(typeof c.traitId === 'string' && typeof c.startJob === 'string' && typeof c.role === 'string');
      assert.ok(Number.isInteger(c.joinZone) && c.joinZone >= 0 && c.joinZone <= 4);
      const a = c.appearance;
      assert.ok(a && Number.isInteger(a.skin) && Number.isInteger(a.hair) && Number.isInteger(a.accent), id + ' appearance');
      assert.ok(a.scale >= 0.85 && a.scale <= 1.15);
      looks.add(a.skin + '/' + a.hair + '/' + a.accent);
    }
    assert.equal(looks.size, 6, 'every character looks different');
    assert.equal(CHARACTERS.kailen.joinZone, 0);
    assert.equal(CHARACTERS.mira.joinZone, 2);
  },
  async jobs() {
    const { JOBS, JOB_LEVELS } = await load('entities/jobs.js');
    const { CLASSES } = await load('entities/classes.js');
    const { SKILLS } = await load('entities/skills.js');
    assert.deepEqual([...JOB_LEVELS], [3, 5, 8]);
    for (const [id, j] of Object.entries(JOBS)) {
      assert.equal(j.id, id);
      assert.ok(CLASSES[j.classId] && CLASSES[j.classId].team === 'player', id + ' classId');
      assert.ok(SKILLS[j.skill] || j.skill == null, id + ' skill');
      assert.ok(/[가-힣]/.test(j.name));
      assert.ok(['base', 'story', 'hybrid'].includes(j.tier));
    }
    for (const b of BASE) assert.equal(JOBS[b].tier, 'base', b);
    assert.equal(JOBS.oathguard.tier, 'story');
    assert.equal(JOBS.oathguard.ownerFlag, 'oathguard_owner');
    assert.equal(JOBS.ashpriest.ownerFlag, 'ashpriest_owner');
    const hy = Object.values(JOBS).filter((j) => j.tier === 'hybrid');
    assert.equal(hy.length, 5);
    for (const j of hy) assert.ok(Array.isArray(j.recipe) && j.recipe.length === 2 && j.recipe.every((r) => BASE.includes(r)));
    const pairs = new Set(hy.map((j) => [...j.recipe].sort().join('+')));
    assert.equal(pairs.size, 5);
  },
  async traits() {
    const { TRAITS, applyTrait } = await load('entities/traits.js');
    const { CHARACTERS } = await load('entities/characters.js');
    for (const id of IDS) {
      const t = TRAITS[CHARACTERS[id].traitId];
      assert.ok(t && /[가-힣]/.test(t.name) && /[가-힣]/.test(t.desc), id + ' trait');
    }
    assert.equal(new Set(IDS.map((i) => CHARACTERS[i].traitId)).size, 6);
    const k = await mk('kailen', 'warrior');
    const b = await mk('bran', 'warrior');
    applyTrait(k); applyTrait(b);
    assert.equal(k.fusionMax, 2);
    assert.equal(b.fusionMax, 1);
    assert.equal(k.trait, CHARACTERS.kailen.traitId);
  },
  async partyUnit() {
    const { createPartyUnit, initialParty } = await load('core/party.js');
    const u = createPartyUnit({ charId: 'borin', jobId: 'guardian' }, 3, 4);
    assert.equal(u.id, 'borin'); assert.equal(u.charId, 'borin'); assert.equal(u.name, '보린');
    assert.equal(u.classId, 'dwarf'); assert.equal(u.jobId, 'guardian');
    assert.deepEqual(u.jobLog, []); assert.equal(u.team, 'player'); assert.equal(u.level, 1);
    assert.equal(u.x, 3); assert.equal(u.y, 4); assert.ok(u.appearance && u.trait);
    assert.deepEqual(initialParty().map((e) => e.charId), ['kailen', 'bran']);
    const e = initialParty()[0];
    assert.ok(e.jobId === 'warrior');
  },
  async jobLogic() {
    const J = await load('core/jobs.js');
    const k = await mk('kailen', 'warrior', 1);
    assert.equal(J.jobChoicePending(k), false);
    k.level = 3;
    assert.equal(J.jobChoicePending(k), true);
    const av = J.availableJobs(k, {});
    for (const b of BASE) assert.ok(av.includes(b), b);
    assert.ok(!av.includes('oathguard') && !av.includes('swordmage'));
    assert.equal(J.chooseJob(k, 'mage', {}), true);
    assert.equal(k.classId, 'mage'); assert.equal(k.jobId, 'mage');
    assert.deepEqual(k.jobLog, ['mage']);
    assert.ok(k.skills.includes('fireball'));
    assert.ok(k.hp <= k.maxHp && k.hp > 0);
    assert.equal(k.rangeMin, 1);
    assert.equal(J.jobChoicePending(k), false);
    assert.equal(J.chooseJob(k, 'archer', {}), false, 'no second pick before next level');
    k.level = 5;
    assert.equal(J.chooseJob(k, 'oathguard', {}), false, 'locked without flag');
    assert.equal(J.chooseJob(k, 'oathguard', { oathguard_owner: 'kailen' }), true);
    const b = await mk('bran', 'warrior', 5);
    assert.equal(J.chooseJob(b, 'oathguard', { oathguard_owner: 'kailen' }), false, 'owner only');
    assert.ok(!J.availableJobs(b, { oathguard_owner: 'kailen' }).includes('oathguard'));
  },
  async rosterJob() {
    const J = await load('core/jobs.js');
    const { collectRoster, applyRoster } = await load('core/roster.js');
    const k = await mk('kailen', 'warrior', 3);
    J.chooseJob(k, 'mage', {});
    const r = collectRoster([k]);
    assert.equal(r[0].jobId, 'mage');
    assert.deepEqual(r[0].jobLog, ['mage']);
    const fresh = await mk('kailen', 'warrior', 1);
    applyRoster([fresh], JSON.parse(JSON.stringify(r)));
    assert.equal(fresh.jobId, 'mage'); assert.equal(fresh.classId, 'mage');
    assert.equal(fresh.level, 3); assert.deepEqual(fresh.jobLog, ['mage']);
    assert.ok(fresh.skills.includes('fireball'));
  },
  async partyFlow() {
    const F = await load('core/partyFlow.js');
    const { createCampaign } = await load('core/campaign.js');
    const { initialParty } = await load('core/party.js');
    const c = createCampaign(); c.party = initialParty();
    const ids = () => c.party.map((m) => m.charId).sort().join(',');
    const run = (z, w) => { const evs = F.eventsAt(c, z, w); for (const e of evs) F.applyEvent(c, e); return evs; };
    assert.equal(run(0, 'start').length, 0);
    run(0, 'end'); assert.ok(ids().includes('seren'));
    run(1, 'start'); assert.equal(ids(), 'borin,bran,kael,kailen,seren');
    assert.equal(c.flags.fusionUnlocked, true);
    assert.deepEqual(run(1, 'start'), [], 'idempotent');
    run(1, 'end'); assert.ok(!ids().includes('bran'));
    assert.equal(c.flags.oathguard_owner, 'kailen');
    assert.ok(c.legacies.some((l) => l.from === 'bran'));
    run(2, 'start'); assert.ok(ids().includes('mira'));
    run(2, 'end'); assert.ok(!ids().includes('kael'));
    assert.ok(c.legacies.some((l) => l.from === 'kael'));
    run(3, 'start'); assert.ok(!ids().includes('seren'));
    assert.equal(c.flags.seren_betrayed, true);
    assert.ok(c.party.length <= 5);
    assert.ok(!run(4, 'start').some((e) => e.id === 'kael_return'), 'no return without rogue path');
    const c2 = JSON.parse(JSON.stringify(c)); delete c2.flags.applied;
    // return condition
    const c3 = createCampaign(); c3.party = initialParty(); c3.roster = [{ id: 'kailen', jobLog: ['rogue'] }];
    for (const [z, w] of [[0, 'end'], [1, 'start'], [1, 'end'], [2, 'start'], [2, 'end'], [3, 'start']]) for (const e of F.eventsAt(c3, z, w)) F.applyEvent(c3, e);
    const back = F.eventsAt(c3, 4, 'start');
    assert.ok(back.some((e) => e.id === 'kael_return'));
    for (const e of back) F.applyEvent(c3, e);
    assert.ok(c3.party.some((m) => m.charId === 'kael'));
    // seren fate
    F.resolveSerenFate(c, 'slain');
    assert.equal(c.flags.seren_fate, 'slain'); assert.equal(c.flags.ashpriest_owner, 'kailen');
    F.resolveSerenFate(c3, 'spared');
    assert.equal(c3.flags.seren_fate, 'spared'); assert.equal(c3.flags.ashpriest_owner, 'seren');
    assert.ok(c3.party.some((m) => m.charId === 'seren'));
  },
  async setupParty() {
    const { setupBattle } = await load('core/battleSetup.js');
    const { createCampaign } = await load('core/campaign.js');
    const { initialParty } = await load('core/party.js');
    const { makeRng } = await load('core/rng.js');
    const full = setupBattle(createCampaign(), makeRng(3), 3);
    assert.equal(full.units.filter((u) => u.team === 'player').length, 6);
    const c = createCampaign(); c.party = initialParty();
    const s = setupBattle(c, makeRng(3), 3);
    const ps = s.units.filter((u) => u.team === 'player');
    assert.deepEqual(ps.map((u) => u.id), ['kailen', 'bran']);
    assert.ok(ps.every((u) => u.charId && u.trait && u.appearance));
    const en = s.units.filter((u) => u.team === 'enemy').length;
    const enFull = full.units.filter((u) => u.team === 'enemy').length;
    assert.ok(en < enFull && en >= 2, 'enemies scale to party size ' + en + ' vs ' + enFull);
    const c5 = createCampaign(); c5.party = ['kailen', 'seren', 'borin', 'kael', 'mira'].map((id) => ({ charId: id, jobId: 'warrior' }));
    const s5 = setupBattle(c5, makeRng(3), 3);
    assert.equal(s5.units.filter((u) => u.team === 'player').length, 5);
  },
  async partyStory() {
    const { PARTY_EVENTS } = await load('core/partyFlow.js');
    const { PARTY_STORY } = await load('entities/partyStory.js');
    for (const e of PARTY_EVENTS) {
      const l = PARTY_STORY[e.id];
      assert.ok(Array.isArray(l) && l.length >= 3 && l.length <= 5, e.id + ' lines');
      for (const x of l) assert.ok(x.speaker && /[가-힣]/.test(x.text), e.id);
    }
    for (const k of ['seren_slain', 'seren_spared']) assert.ok(PARTY_STORY[k].length >= 3, k);
  },
  async fallenSeren() {
    const { CLASSES } = await load('entities/classes.js');
    const c = CLASSES.fallen_seren;
    assert.ok(c && c.team === 'enemy' && c.maxHp >= 50 && c.skills.includes('heal') && c.skills.includes('darkBolt'));
    const { setupBattle } = await load('core/battleSetup.js');
    const { createCampaign } = await load('core/campaign.js');
    const { initialParty } = await load('core/party.js');
    const { makeRng } = await load('core/rng.js');
    const mkc = (flags) => { const c2 = createCampaign(); c2.party = initialParty(); c2.zoneIndex = 3; c2.nodeIndex = 2; c2.flags = flags; return c2; };
    const a = setupBattle(mkc({ seren_betrayed: true }), makeRng(3), 3);
    const s = a.units.find((u) => u.classId === 'fallen_seren');
    assert.ok(s && s.team === 'enemy' && s.name === '세렌' && s.alive);
    const b = setupBattle(mkc({}), makeRng(3), 3);
    assert.ok(!b.units.some((u) => u.classId === 'fallen_seren'));
    const d = setupBattle(mkc({ seren_betrayed: true, seren_fate: 'slain' }), makeRng(3), 3);
    assert.ok(!d.units.some((u) => u.classId === 'fallen_seren'), 'only before the fate is decided');
  },
  async ending() {
    const S = await load('entities/story.js');
    assert.equal(typeof S.getEnding, 'function');
    const a = JSON.stringify(S.getEnding({ seren_fate: 'slain' }));
    const b = JSON.stringify(S.getEnding({ seren_fate: 'spared' }));
    const c = JSON.stringify(S.getEnding({}));
    assert.ok(a !== b && a !== c && b !== c);
    for (const e of [S.getEnding({}), S.getEnding({ seren_fate: 'slain' })]) assert.ok(e.length >= 4 && e.every((x) => x.speaker && x.text));
    assert.ok(!/알드릭|리라/.test(a + b + c), 'old cast names gone');
  },
  async fusion() {
    const J = await load('core/jobs.js');
    const k = await mk('kailen', 'warrior', 8);
    const { applyTrait } = await load('entities/traits.js');
    applyTrait(k);
    k.level = 3; J.chooseJob(k, 'mage', {});
    k.level = 8;
    assert.deepEqual(J.ownedJobs(k).sort(), ['mage', 'warrior']);
    assert.equal(J.fuseJobs(k, 'warrior', 'archer', {}), false, 'not owned');
    assert.equal(J.fuseJobs(k, 'warrior', 'mage', {}), false, 'locked until fusionUnlocked');
    assert.equal(J.fuseJobs(k, 'warrior', 'mage', { fusionUnlocked: true }), true);
    assert.equal(k.jobId, 'swordmage'); assert.equal(k.fusions, 1);
    assert.ok(!J.ownedJobs(k).includes('warrior') && !J.ownedJobs(k).includes('mage'));
    assert.ok(J.ownedJobs(k).includes('swordmage'));
    const b = await mk('bran', 'warrior', 8); applyTrait(b);
    J.chooseJob(b, 'cleric', {});
    assert.equal(J.fuseJobs(b, 'warrior', 'cleric', { fusionUnlocked: true }), false, 'no recipe');
    J.chooseJob(b, 'guardian', {});
    const b2 = await mk('bran', 'warrior', 8); applyTrait(b2);
    b2.level = 3; J.chooseJob(b2, 'guardian', {}); b2.level = 8;
    assert.equal(J.fuseJobs(b2, 'warrior', 'guardian', { fusionUnlocked: true }), false, 'no such recipe');
  },
  async fusionRoster() {
    const J = await load('core/jobs.js');
    const { collectRoster, applyRoster } = await load('core/roster.js');
    const { applyTrait } = await load('entities/traits.js');
    const k = await mk('kailen', 'warrior', 3); applyTrait(k);
    J.chooseJob(k, 'mage', {}); k.level = 8;
    J.fuseJobs(k, 'warrior', 'mage', { fusionUnlocked: true });
    const r = JSON.parse(JSON.stringify(collectRoster([k])));
    const f = await mk('kailen', 'warrior', 1); applyTrait(f);
    applyRoster([f], r);
    assert.equal(f.jobId, 'swordmage'); assert.equal(f.fusions, 1);
    assert.deepEqual(J.ownedJobs(f).sort(), ['swordmage']);
  },
  async traitFx() {
    const T = await load('core/traitEffects.js');
    const { applyTrait } = await load('entities/traits.js');
    const bran = await mk('bran', 'warrior'); applyTrait(bran);
    const d0 = bran.def;
    T.onHit(bran); T.onHit(bran); T.onHit(bran); T.onHit(bran); T.onHit(bran);
    assert.ok(bran.def > d0 && bran.def <= d0 + 3, 'tough grows then caps at +3');
    T.resetBattle(bran);
    assert.equal(bran.def, d0);
    const seren = await mk('seren', 'cleric'); applyTrait(seren);
    assert.ok(T.healBonus(seren, 10) > 10);
    assert.equal(T.healBonus(bran, 10), 10);
    const kael = await mk('kael', 'rogue'); applyTrait(kael);
    assert.ok(T.lootBonus(kael) > 0 && T.lootBonus(bran) === 0);
    const borin = await mk('borin', 'guardian'); applyTrait(borin);
    assert.equal(T.ignoresTerrain(borin), true); assert.equal(T.ignoresTerrain(bran), false);
    const mira = await mk('mira', 'mage'); applyTrait(mira);
    assert.ok(T.chantRangeBonus(mira) >= 1 && T.chantRangeBonus(bran) === 0);
  },
  async look() {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const cols = (g) => { const s = new Set(); g.traverse((o) => { if (o.material?.color) s.add(o.material.color.getHex()); }); return [...s].sort().join(','); };
    const mkm = (extra) => createUnitMesh({ id: 'u', classId: 'warrior', team: 'player', ...extra });
    assert.notEqual(cols(mkm({ charId: 'kailen' })), cols(mkm({ charId: 'bran' })), 'characters differ');
    mkm({ charId: 'nobody' });
    mkm({ charId: 'mira', classId: 'mage', jobId: 'mage' });
  },
  async limbJoin() {
    const { buildFigure } = await load('entities/rig/figure.js');
    const THREE = await import('three');
    const f = buildFigure({}); f.root.updateMatrixWorld(true);
    const w = (o) => o.getWorldPosition(new THREE.Vector3());
    for (const [p, c] of [['hipL', 'kneeL'], ['kneeL', 'ankL'], ['shL', 'elL'], ['elL', 'wrL'], ['hipR', 'kneeR'], ['shR', 'elR']]) {
      const a = w(f.j[p]), b = w(f.j[c]), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(0.5);
      const m = f.j[p].children.find((o) => o.isMesh && o.geometry.type === 'CylinderGeometry' && Math.abs(o.geometry.parameters.height - len) < 1e-4);
      assert.ok(m, 'limb cylinder ' + p);
      assert.ok(w(m).distanceTo(mid) < 0.01, p + '->' + c + ' limb centre must be midway between its joints');
    }
  },
  async equipAlign() {
    const { buildFigure } = await load('entities/rig/figure.js');
    const { LOOKS } = await load('entities/rig/looks.js');
    const THREE = await import('three');
    let n = 0;
    for (const [id, look] of Object.entries(LOOKS)) {
      if (!look.gear) continue;
      const f = buildFigure(look); f.root.updateMatrixWorld(true);
      const hips = f.j.hips.getWorldPosition(new THREE.Vector3());
      for (const jn of ['wrL', 'wrR']) {
        f.j[jn].traverse((o) => {
          if (!o.isMesh) return;
          const d = o.getWorldPosition(new THREE.Vector3()).distanceTo(hips);
          assert.ok(d < 1.6, id + ' gear on ' + jn + ' floats too far from body (' + d.toFixed(2) + ')');
          n++;
        });
      }
    }
    assert.ok(n > 0, 'some wrist gear checked');
  },
  async saveCompat() {
    const { loadCampaign, saveCampaign } = await load('core/save.js');
    const { createPartyUnit } = await load('core/party.js');
    const { applyRoster, collectRoster } = await load('core/roster.js');
    const mem = { d: {}, getItem(k) { return this.d[k] ?? null; }, setItem(k, v) { this.d[k] = v; }, removeItem(k) { delete this.d[k]; } };
    const old = { zoneIndex: 1, nodeIndex: 2, depth: 0, cleared: [], finished: false, endlessUnlocked: false, endless: false };
    saveCampaign(mem, old);
    assert.ok(loadCampaign(mem), 'old save loads');
    const u = createPartyUnit({ charId: 'kailen', jobId: 'warrior' }, 0, 0);
    applyRoster([u], [{ id: u.id, charId: 'kailen', jobId: 'warrior', level: 3, exp: 5 }]);
    assert.equal(u.jobId, 'warrior'); assert.ok(u.level >= 3);
    const r = collectRoster([u]);
    assert.equal(r.length, 1);
    applyRoster([createPartyUnit({ charId: 'kailen', jobId: 'warrior' }, 0, 0)], JSON.parse(JSON.stringify(r)));
  },
  async lookScale() {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const mkm = (extra) => createUnitMesh({ id: 'u', classId: 'warrior', team: 'player', ...extra });
    const k = mkm({ charId: 'kailen' }), b = mkm({ charId: 'bran' }), n = mkm({});
    assert.ok(b.scale.x > k.scale.x, 'bran taller than kailen');
    assert.equal(b.userData.baseScale, b.scale.x, 'baseScale matches scale');
    assert.equal(n.scale.x, mkm({ charId: 'nobody' }).scale.x, 'unknown charId unchanged');
  },
  async hybridLook() {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const cnt = (g) => { let n = 0; g.traverse(() => { n++; }); return n; };
    const cols = (g) => { const s = new Set(); g.traverse((o) => { if (o.material?.color) s.add(o.material.color.getHex()); }); return [...s].sort().join(','); };
    const mkm = (jobId) => createUnitMesh({ id: 'u', classId: 'warrior', team: 'player', charId: 'kailen', jobId });
    const plain = mkm('warrior');
    for (const j of ['swordmage', 'poisonhealer', 'shadowarcher', 'paladin', 'spellsniper', 'oathguard', 'ashpriest']) {
      const m = mkm(j);
      assert.ok(cnt(m) > cnt(plain) || cols(m) !== cols(plain), j + ' looks special');
    }
  },
  async hybridLookA() { await this.hybridLookSub(['swordmage', 'poisonhealer', 'shadowarcher']); },
  async hybridLookB() { await this.hybridLookSub(['paladin', 'spellsniper', 'oathguard', 'ashpriest']); },
  async hybridLookSub(list) {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const cnt = (g) => { let n = 0; g.traverse(() => { n++; }); return n; };
    const cols = (g) => { const s = new Set(); g.traverse((o) => { if (o.material?.color) s.add(o.material.color.getHex()); }); return [...s].sort().join(','); };
    const mkm = (jobId) => createUnitMesh({ id: 'u', classId: 'warrior', team: 'player', charId: 'kailen', jobId });
    const plain = mkm('warrior');
    for (const j of list) {
      const m = mkm(j);
      assert.ok(cnt(m) > cnt(plain) || cols(m) !== cols(plain), j + ' looks special');
    }
  },
  async fallenLook() {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const cols = (g) => { const s = new Set(); g.traverse((o) => { if (o.material?.color) s.add(o.material.color.getHex()); }); return [...s].sort().join(','); };
    const a = createUnitMesh({ id: 'u', classId: 'fallen_seren', team: 'enemy' });
    const b = createUnitMesh({ id: 'u', classId: 'cleric', team: 'enemy' });
    assert.ok(a.children.length > 0, 'fallen_seren renders');
    assert.notEqual(cols(a), cols(b), 'fallen_seren is tinted differently from cleric');
  },
  async limbThick() {
    const { buildFigure } = await load('entities/rig/figure.js');
    const f = buildFigure({});
    const rad = (p, c) => {
      const m = f.j[p].children.find((o) => o.isMesh && o.geometry.type === 'CylinderGeometry' && Math.abs(o.position.length() * 2 - o.geometry.parameters.height) < 1e-3 && f.j[c].position.length() > 0 && Math.abs(o.geometry.parameters.height - f.j[c].position.length()) < 1e-4);
      assert.ok(m, 'limb cylinder ' + p + '->' + c);
      return m.geometry.parameters.radiusBottom;
    };
    assert.ok(rad('hipL', 'kneeL') >= 0.11, 'thigh thick');
    assert.ok(rad('kneeL', 'ankL') >= 0.09, 'shin thick');
    assert.ok(rad('shL', 'elL') >= 0.085, 'upper arm thick');
    assert.ok(rad('elL', 'wrL') >= 0.072, 'forearm thick');
  },
  async headBox() {
    const { buildFigure } = await load('entities/rig/figure.js');
    const f = buildFigure({});
    let boxes = 0;
    f.j.head.children.forEach((o) => {
      if (!o.isMesh) return;
      const g = o.geometry, t = g.type;
      if (t === 'IcosahedronGeometry' || t === 'SphereGeometry') assert.ok(g.parameters.radius < 0.1, 'head must not use a big sphere');
      if (t === 'BoxGeometry' && g.parameters.width >= 0.2 && g.parameters.height >= 0.2) boxes++;
    });
    assert.ok(boxes >= 1, 'head has a boxy skull');
  },
  async headBoxSub(ids) {
    const { buildFigure } = await load('entities/rig/figure.js');
    const { LOOKS } = await load('entities/rig/looks.js');
    for (const id of ids) {
      assert.ok(LOOKS[id], 'look ' + id);
      const f = buildFigure(LOOKS[id]);
      let skull = 0;
      f.j.head.traverse((o) => {
        if (!o.isMesh) return;
        const g = o.geometry, t = g.type;
        if (t === 'IcosahedronGeometry' || t === 'SphereGeometry') assert.ok(g.parameters.radius * o.scale.x < 0.12, id + ' head/hood/hair must not be a big sphere');
        if (t === 'BoxGeometry' && g.parameters.width * o.scale.x >= 0.18 && g.parameters.height * o.scale.y >= 0.16) skull++;
      });
      assert.ok(skull >= 1, id + ' has a boxy head');
    }
  },
  async headBoxA() { await this.headBoxSub(['warrior', 'dwarf', 'archer', 'mage', 'cleric', 'rogue']); },
  async headBoxB() { await this.headBoxSub(['goblin', 'orc', 'goblin_archer', 'goblin_shaman', 'skeleton', 'shield_guard', 'ogre', 'ash_knight', 'ash_lord', 'necromancer', 'ash_priest', 'refugee']); },
  async headBoxB1() { await this.headBoxSub(['goblin', 'orc', 'goblin_archer']); },
  async headBoxB2() { await this.headBoxSub(['goblin_shaman', 'skeleton', 'shield_guard']); },
  async headBoxB3() { await this.headBoxSub(['ogre', 'ash_knight', 'ash_lord']); },
  async headBoxB4() { await this.headBoxSub(['necromancer', 'ash_priest', 'refugee']); },
  async headVariety() {
    const { buildFigure } = await load('entities/rig/figure.js');
    const { LOOKS } = await load('entities/rig/looks.js');
    const sigs = new Set();
    for (const [id, look] of Object.entries(LOOKS)) {
      const f = buildFigure(look); let best = null, bv = 0;
      f.j.head.traverse((o) => {
        if (!o.isMesh || o.geometry.type !== 'BoxGeometry') return;
        const p = o.geometry.parameters, w = p.width * o.scale.x, h = p.height * o.scale.y, d = p.depth * o.scale.z;
        if (w >= 0.15 && h >= 0.15 && w * h * d > bv) { bv = w * h * d; best = [w, h, d]; }
      });
      if (best) sigs.add(best.map((x) => x.toFixed(2)).join('x'));
    }
    assert.ok(sigs.size >= 7, 'head shapes should vary, got ' + sigs.size);
  },
  async gearBoxySub(ids) {
    const { buildFigure } = await load('entities/rig/figure.js');
    const { LOOKS } = await load('entities/rig/looks.js');
    for (const id of ids) {
      assert.ok(LOOKS[id], 'look ' + id);
      const f = buildFigure(LOOKS[id]);
      let boxes = 0;
      for (const jn of ['torso', 'shL', 'shR', 'hips']) {
        f.j[jn].children.forEach((o) => {
          if (!o.isMesh) return;
          const g = o.geometry;
          if ((g.type === 'IcosahedronGeometry' || g.type === 'SphereGeometry') && jn !== 'hips') assert.ok(g.parameters.radius * o.scale.x < 0.1, id + ' shoulder/torso armour must not be a big ball');
          if (g.type === 'BoxGeometry') boxes++;
        });
      }
      assert.ok(boxes >= 4, id + ' needs layered box armour plates (torso/shoulder/hips), got ' + boxes);
    }
  },
  async gearBoxyA() { await this.gearBoxySub(['warrior', 'dwarf', 'archer', 'rogue']); },
  async gearBoxyB() { await this.gearBoxySub(['mage', 'cleric', 'necromancer', 'ash_priest', 'refugee']); },
  async gearBoxyC() { await this.gearBoxySub(['goblin', 'orc', 'goblin_archer', 'goblin_shaman', 'skeleton', 'shield_guard', 'ogre', 'ash_knight', 'ash_lord']); },

  async readyRing() {
    const { createUnitMesh, setUnitMeshState } = await load('entities/unitMesh.js');
    const u = await mk('kailen', 'warrior');
    const m = createUnitMesh(u);
    u.acted = false; setUnitMeshState(m, u);
    const base = m.userData.baseScale;
    const ring = m.getObjectByName('readyRing');
    assert.ok(ring, 'unit mesh needs a child named readyRing');
    assert.ok(ring.visible, 'ring visible while unit can act');
    const ready = ring.material.color.getHex();
    assert.ok(Math.abs(m.scale.x - base) < 1e-6, 'ready scale = base');
    u.acted = true; setUnitMeshState(m, u);
    assert.ok(Math.abs(m.scale.x - base) < 1e-6, 'acted units must NOT shrink');
    const r2 = m.getObjectByName('readyRing');
    assert.ok(!r2.visible || r2.material.color.getHex() !== ready || r2.material.opacity < ring.material.opacity || r2.scale.x < 1, 'acted ring must look different (hidden/grey/thin)');
    u.acted = false; setUnitMeshState(m, u);
    assert.ok(m.getObjectByName('readyRing').visible, 'ring returns when unit can act again');
    assert.equal(typeof m.userData.ringUpdate === 'function' || typeof m.userData.ringPulse === 'function', true, 'userData.ringUpdate(t) must exist to pulse the ring');
  },
  async unitScale() {
    const { CONFIG } = await load('config.js');
    assert.equal(CONFIG.unitScale, 0.5);
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const u = await mk('kailen', 'warrior');
    const m = createUnitMesh(u);
    assert.ok(m.userData.baseScale <= 0.5 * 1.2 && m.userData.baseScale >= 0.5 * 0.8, 'baseScale ~0.5, got ' + m.userData.baseScale);
  },
  async camOrbit() {
    const { orbitOffset } = await load('core/cameraControls.js');
    const o = { x: 9, y: 11, z: 9 };
    const len = Math.hypot(o.x, o.y, o.z);
    const r = orbitOffset(o, Math.PI / 2, 0);
    assert.ok(Math.abs(Math.hypot(r.x, r.y, r.z) - len) < 1e-6, 'length preserved');
    assert.ok(Math.abs(r.y - o.y) < 1e-6, 'yaw keeps height');
    assert.ok(Math.abs(r.x - 9) < 1e-6 && Math.abs(r.z + 9) < 1e-6, 'yaw 90deg rotates x/z, got ' + JSON.stringify(r));
    const up = orbitOffset(o, 0, 5);
    const down = orbitOffset(o, 0, -5);
    const pitch = (v) => Math.asin(v.y / Math.hypot(v.x, v.y, v.z));
    assert.ok(pitch(up) <= 1.4 + 1e-6 && pitch(up) >= 0.2, 'pitch clamped high ' + pitch(up));
    assert.ok(pitch(down) >= 0.2 - 1e-6 && pitch(down) <= 1.4, 'pitch clamped low ' + pitch(down));
    assert.ok(Math.abs(Math.hypot(up.x, up.y, up.z) - len) < 1e-6);
  },
  async camDragDir() {
    const fs = await import('node:fs');
    const src = fs.readFileSync(new URL('../src/core/cameraControls.js', import.meta.url), 'utf8');
    assert.ok(/rotateYaw\(\s*-\s*dx\s*\*/.test(src), 'pointer drag must call rotateYaw(-dx * k, ...) so dragging right rotates the world right');
    const { orbitOffset } = await load('core/cameraControls.js');
    const r = orbitOffset({ x: 9, y: 11, z: 9 }, Math.PI / 2, 0);
    assert.ok(Math.abs(r.x - 9) < 1e-6 && Math.abs(r.z + 9) < 1e-6, 'orbitOffset math must stay unchanged');
  },
  async camInputMouse() { await this.camInputSub(false); },
  async camInput() { await this.camInputSub(true); },
  async camInputSub(touch) {
    const THREE = await import('three');
    const { createCameraControls } = await load('core/cameraControls.js');
    const wl = {};
    globalThis.window = globalThis.window || { innerWidth: 800, innerHeight: 600 };
    window.addEventListener = (t, f) => { (wl[t] ||= []).push(f); };
    const cl = {};
    const canvas = { clientWidth: 800, clientHeight: 600, style: {}, addEventListener: (t, f) => { (cl[t] ||= []).push(f); } };
    const camera = new THREE.PerspectiveCamera(40, 800 / 600, 0.1, 200);
    let target = new THREE.Vector3(5, 0, 5), offset = { x: 9, y: 11, z: 9 }, zoom = 1;
    const calls = { view: 0, target: 0 };
    const place = () => { camera.position.set(target.x + offset.x * zoom, target.y + offset.y * zoom, target.z + offset.z * zoom); camera.lookAt(target); };
    const scene = { camera, getTarget: () => target, setTarget: (x, y, z) => { calls.target++; target = new THREE.Vector3(x, y, z); place(); }, setView: (o) => { calls.view++; offset = o; place(); }, getZoom: () => zoom, setZoom: (z) => { zoom = z; place(); }, getOffset: () => offset };
    place();
    createCameraControls(scene, canvas, { minX: -50, maxX: 50, minZ: -50, maxZ: 50 });
    const fire = (reg, t, e) => (reg[t] || []).forEach((f) => f({ preventDefault() {}, stopImmediatePropagation() {}, ...e }));
    const drag = (down, moves, up) => { fire(cl, 'pointerdown', down); for (const m of moves) fire(cl, 'pointermove', m); fire(wl, 'pointerup', up || down); };
    // mouse left drag = rotate (view changes, target stays)
    const t0 = target.clone();
    drag({ pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1, clientX: 400, clientY: 300 }, [{ pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1, clientX: 460, clientY: 300 }, { pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1, clientX: 520, clientY: 310 }]);
    assert.ok(calls.view > 0, 'left drag must rotate (setView)');
    assert.ok(target.distanceTo(t0) < 1e-6, 'left drag must not pan');
    // mouse right drag = pan (target moves, view unchanged)
    const v0 = calls.view;
    drag({ pointerId: 2, pointerType: 'mouse', button: 2, buttons: 2, clientX: 400, clientY: 300 }, [{ pointerId: 2, pointerType: 'mouse', button: 2, buttons: 2, clientX: 450, clientY: 300 }, { pointerId: 2, pointerType: 'mouse', button: 2, buttons: 2, clientX: 520, clientY: 330 }]);
    assert.ok(target.distanceTo(t0) > 0.01, 'right drag must pan');
    assert.equal(calls.view, v0, 'right drag must not rotate');
    // contextmenu suppressed
    let prevented = false; fire(cl, 'contextmenu', { preventDefault() { prevented = true; } });
    assert.ok(prevented, 'contextmenu must be prevented');
    if (!touch) return;
    // one-finger touch drag = pan (target moves, view unchanged)
    const t1 = target.clone(), v1 = calls.view;
    drag({ pointerId: 5, pointerType: 'touch', button: 0, buttons: 1, clientX: 400, clientY: 300 }, [{ pointerId: 5, pointerType: 'touch', button: 0, buttons: 1, clientX: 470, clientY: 300 }, { pointerId: 5, pointerType: 'touch', button: 0, buttons: 1, clientX: 520, clientY: 330 }]);
    assert.ok(target.distanceTo(t1) > 0.01, 'one-finger drag must pan');
    assert.equal(calls.view, v1, 'one-finger drag must not rotate');
    // two-finger twist = rotate (view changes, target unchanged)
    const t2 = target.clone(), v2 = calls.view;
    fire(cl, 'pointerdown', { pointerId: 3, pointerType: 'touch', button: 0, buttons: 1, clientX: 300, clientY: 300 });
    fire(cl, 'pointerdown', { pointerId: 4, pointerType: 'touch', button: 0, buttons: 1, clientX: 500, clientY: 300 });
    fire(cl, 'pointermove', { pointerId: 3, pointerType: 'touch', button: 0, buttons: 1, clientX: 300, clientY: 340 });
    fire(cl, 'pointermove', { pointerId: 4, pointerType: 'touch', button: 0, buttons: 1, clientX: 500, clientY: 260 });
    fire(wl, 'pointerup', { pointerId: 3 }); fire(wl, 'pointerup', { pointerId: 4 });
    assert.ok(calls.view > v2, 'two-finger twist must rotate');
    assert.ok(target.distanceTo(t2) < 1e-6, 'two-finger twist must not pan');
  },
  async mapNoZFight() {
    const fs = await import('node:fs');
    const src = fs.readFileSync(new URL('../src/map/mapRenderer.js', import.meta.url), 'utf8');
    assert.ok(/export const MAP_EPS\s*=\s*0\.015/.test(src), 'MAP_EPS exported');
    assert.ok(/top - rimThick \/ 2 - MAP_EPS/.test(src), 'trim must sit below the tile top by MAP_EPS');
    assert.ok(/top \+ 0\.012/.test(src), 'water plate sits above tile top');
  },
  async camNear() {
    const { CONFIG } = await load('config.js');
    assert.equal(CONFIG.camera.near, 0.5); assert.equal(CONFIG.camera.far, 160);
  },
  async hlDepth() {
    const fs = await import('node:fs');
    const src = fs.readFileSync(new URL('../src/map/highlights.js', import.meta.url), 'utf8');
    assert.ok(/polygonOffset:\s*true/.test(src) && /depthWrite:\s*false/.test(src), 'highlight polygonOffset + depthWrite false');
    assert.ok(/0\.035/.test(src), 'plane offset 0.035');
  },
  async worldShow() {
    const THREE = await import('three');
    const { createWorldMap } = await load('map/worldMap.js');
    const { createCampaign } = await load('core/campaign.js');
    globalThis.document ||= { createElement: () => ({ getContext: () => ({ fillRect() {}, fillText() {} }), width: 0, height: 0 }) };
    const sc = new THREE.Scene();
    const w = createWorldMap(sc);
    w.show(createCampaign());
    const count = (o) => { let n = 0; o.traverse((m) => { if (m.isMesh) n++; }); return n; };
    return { sc, w, THREE, count, root: sc.getObjectByName('worldMapDiorama') };
  },
  async worldTerrain() {
    const { sc, w, count } = await this.worldShow();
    const t = sc.getObjectByName('worldTerrain');
    assert.ok(t, 'worldTerrain group');
    if (!sc.getObjectByName('worldIsland')) {
      for (let i = 0; i < 5; i++) { const g = sc.getObjectByName('terrain-' + i); assert.ok(g && count(g) >= 10, 'terrain-' + i + ' >=10 meshes'); }
      assert.ok(sc.getObjectByName('worldSkirt'), 'worldSkirt');
    }
    w.hide(); w.dispose();
  },
  async worldProps() {
    const { sc, w, count } = await this.worldShow();
    assert.ok(sc.getObjectByName('worldProps'), 'worldProps group');
    for (const id of ['ashfield', 'thornwood', 'crypt', 'fortress', 'throne']) { const g = sc.getObjectByName('props-' + id); assert.ok(g && count(g) >= 25, 'props-' + id + ' >=25 meshes'); }
    w.hide(); w.dispose();
  },
  async worldNodes() {
    const { sc, w, count, THREE } = await this.worldShow();
    const root = sc.getObjectByName('worldMapDiorama');
    let nodes = 0;
    root.traverse((o) => { if (o.userData && o.userData.zoneIndex !== undefined && o.isMesh && o.userData.type) {
      nodes++;
      const need = o.userData.type === 'boss' ? 8 : 4;
      assert.ok(count(o) - 1 >= need, o.userData.type + ' node needs >=' + need + ' landmark child meshes, got ' + (count(o) - 1));
      o.children.forEach((c) => c.isMesh && assert.equal(c.userData.zoneIndex, o.userData.zoneIndex, 'child keeps node userData for picking'));
    } });
    assert.ok(nodes >= 15, 'nodes found ' + nodes);
    w.hide(); w.dispose();
  },
  async worldRoads() {
    const { sc, w, count } = await this.worldShow();
    const r = sc.getObjectByName('worldRoads'); assert.ok(r && count(r) >= 40, 'worldRoads >=40 meshes');
    const m = sc.getObjectByName('worldMountains'); assert.ok(m && count(m) >= 10, 'worldMountains >=10 meshes');
    assert.ok(sc.getObjectByName('worldRiver'), 'worldRiver');
    w.hide(); w.dispose();
  },
  async mapCfg16() {
    const { CONFIG } = await load('config.js');
    const c = CONFIG.campaign;
    assert.equal(c.mapW, 16); assert.equal(c.mapH, 16);
    assert.deepEqual(c.playerStarts.map((p) => [...p]), [[1, 13], [2, 14], [0, 14], [0, 13], [1, 14], [3, 13]]);
    assert.deepEqual({ ...c.enemyArea }, { x0: 11, y0: 0, x1: 15, y1: 4 });
    assert.deepEqual(c.spawns.map((p) => [...p]), [[15, 0], [14, 0], [15, 1], [15, 2]]);
  },
  async mapSize16() {
    const { CONFIG } = await load('config.js');
    const { generateMap } = await load('map/mapgen.js');
    const c = CONFIG.campaign;
    assert.ok(c.mapW >= 16 && c.mapW <= 20 && c.mapH === c.mapW, 'map 16..20 square');
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) for (const zone of ['ashfield', 'thornwood', 'crypt', 'fortress', 'throne']) {
      const g = generateMap(seed, zone);
      assert.equal(g.w, c.mapW); assert.equal(g.h, c.mapH);
      const at = (x, y) => g.tiles[y * g.w + x];
      const ok = (x, y, what) => { assert.ok(x >= 0 && y >= 0 && x < g.w && y < g.h, what + ' in bounds ' + x + ',' + y); assert.ok(!at(x, y).blocked, what + ' unblocked ' + x + ',' + y + ' ' + zone + seed); };
      for (const [x, y] of c.playerStarts) ok(x, y, 'player start');
      for (const [x, y] of c.spawns) ok(x, y, 'spawn');
      for (let y = c.enemyArea.y0; y <= c.enemyArea.y1; y++) for (let x = c.enemyArea.x0; x <= c.enemyArea.x1; x++) assert.ok(x < g.w && y < g.h, 'enemy area in bounds');
      // players reach the enemy area
      const [sx, sy] = c.playerStarts[0]; const seen = new Set([sx + ',' + sy]); const q = [[sx, sy]];
      while (q.length) { const [x, y] = q.pop(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= g.w || ny >= g.h || seen.has(nx + ',' + ny) || at(nx, ny).blocked) continue; seen.add(nx + ',' + ny); q.push([nx, ny]); } }
      const [ex, ey] = c.spawns[0];
      assert.ok(seen.has(ex + ',' + ey), 'enemy spawn reachable ' + zone + seed);
    }
  },
  async decorPropsSub(zones) {
    const THREE = await import('three');
    const { buildDecor } = await load('map/decor.js');
    const { generateMap } = await load('map/mapgen.js');
    for (const zone of zones) {
      const g = generateMap(3, zone);
      const grp = buildDecor(g, zone);
      assert.ok(grp.children.length >= 12, zone + ' needs props, got ' + grp.children.length);
      let compound = 0; const colors = new Set(); const shapes = new Set();
      for (const ch of grp.children) {
        let n = 0;
        ch.traverse((o) => { if (o.isMesh) { n++; colors.add(o.material.color.getHex()); shapes.add(o.geometry.type); } });
        if (ch.isGroup && n >= 3) compound++;
      }
      assert.ok(compound >= 4, zone + ' needs multi-part props (Group with 3+ meshes), got ' + compound);
      assert.ok(colors.size >= 5 && shapes.size >= 2, zone + ' colour/shape variety ' + colors.size + '/' + shapes.size);
    }
  },
  async decorPropsA1() { await this.decorPropsSub(['ashfield']); },
  async decorPropsA2() { await this.decorPropsSub(['thornwood']); },
  async decorPropsA3() { await this.decorPropsSub(['crypt']); },
  async decorPropsA() { await this.decorPropsSub(['ashfield', 'thornwood', 'crypt']); },
  async decorPropsB() { await this.decorPropsSub(['fortress', 'throne']); },
  async atmoScale() {
    const THREE = await import('three');
    const { createAtmosphere } = await load('core/atmosphere.js');
    const sc = new THREE.Scene();
    const a = createAtmosphere(sc, 0, { w: 20, h: 20 });
    const pts = []; sc.traverse((o) => { if (o.isPoints) pts.push(o); });
    assert.ok(pts.length >= 2, 'needs ember layer + drifting ash layer, got ' + pts.length);
    let maxX = -1e9, minX = 1e9;
    for (const p of pts) { const a2 = p.geometry.attributes.position; for (let i = 0; i < a2.count; i++) { maxX = Math.max(maxX, a2.getX(i)); minX = Math.min(minX, a2.getX(i)); } }
    assert.ok(maxX - minX >= 18, 'particles must cover a 20-wide map, span ' + (maxX - minX));
    a.update(0.5, 5); a.dispose();
    const left = []; sc.traverse((o) => { if (o.isPoints) left.push(o); });
    assert.equal(left.length, 0, 'dispose removes all particle layers');
  },
  async worldParty() { await this.worldWalkSub(false); },
  async worldWalk() { await this.worldWalkSub(true); },
  async worldWalkSub(walk) {
    const THREE = await import('three');
    const { createWorldMap } = await load('map/worldMap.js');
    const { createCampaign } = await load('core/campaign.js');
    globalThis.document ||= { createElement: () => ({ getContext: () => ({ fillRect() {}, fillText() {} }), width: 0, height: 0 }) };
    const sc = new THREE.Scene();
    const w = createWorldMap(sc);
    const c = createCampaign();
    w.show(c);
    const party = sc.getObjectByName('worldParty');
    assert.ok(party, 'group named worldParty must exist after show()');
    let figs = 0; party.children.forEach((ch) => { if (ch.isGroup || ch.isObject3D) figs++; });
    assert.ok(figs >= 3, 'party of 3+ small figures, got ' + figs);
    let meshes = 0; party.traverse((o) => { if (o.isMesh) meshes++; });
    assert.ok(meshes >= 30, 'figures are jointed boxy models, meshes ' + meshes);
    if (!walk) { w.hide(); w.dispose(); return; }
    const start = party.position.clone();
    assert.equal(typeof w.walkTo, 'function', 'walkTo(zoneIndex,nodeIndex,onDone) must exist');
    let done = false;
    w.walkTo(0, 1, () => { done = true; });
    for (let i = 0; i < 400 && !done; i++) w.update(0.05);
    assert.ok(done, 'walk completes with onDone callback within ~20s');
    assert.ok(party.position.distanceTo(start) > 1, 'party moved along the path');
    w.walkTo(0, 1, () => {});
    w.update(0.05); w.hide(); w.dispose();
  },
  async worldIslandH() {
    const m = await load('map/worldIsland.js');
    assert.equal(typeof m.islandHeight, 'function', 'islandHeight(x,z) export');
    const LY = await load('map/worldLayout.js');
    for (let zi = 0; zi < 5; zi++) for (let ni = 0; ni < 3; ni++) { const [nx, nz] = LY.nodePosition(zi, ni); assert.equal(m.islandHeight(nx, nz), 0, 'node ground must be land at height 0'); }
    const pts = []; for (let zi = 0; zi < 5; zi++) { for (let ni = 0; ni < 3; ni++) pts.push(LY.nodePosition(zi, ni)); pts.push(LY.landmarkPosition(zi)); } pts.push(LY.ENDLESS_POS);
    for (const [px, pz] of pts) for (let a = 0; a < 8; a++) assert.notEqual(m.islandHeight(px + Math.cos(a) * 1.8, pz + Math.sin(a) * 1.8), null, 'land around node/landmark ' + px + ',' + pz);
    let nullCount = 0, landCount = 0; const K = LY.WORLD_SCALE ?? 1; for (let x = -16 * K; x <= 16 * K; x += 0.5) for (let z = -9 * K; z <= 6.5 * K; z += 0.5) { if (m.islandHeight(x, z) === null) nullCount++; else landCount++; }
    assert.ok(nullCount > 40 && landCount > 1000 * K, 'island has an irregular coast, land=' + landCount + ' sea=' + nullCount);


    assert.equal(m.islandHeight(-20 * K, 0), null, 'open sea west'); assert.equal(m.islandHeight(0, 12 * K), null, 'open sea south'); assert.equal(m.islandHeight(20 * K, -3 * K), null, 'open sea east');
    let maxStep = 0, hmin = 9, hmax = -9;
    for (let x = -14 * K; x < 14 * K; x += 0.3) for (let z = -7 * K; z < 5 * K; z += 0.3) {
      const a = m.islandHeight(x, z), b = m.islandHeight(x + 0.3, z), c = m.islandHeight(x, z + 0.3);
      for (const n of [b, c]) if (a !== null && n !== null) maxStep = Math.max(maxStep, Math.abs(a - n));
      if (a !== null) { hmin = Math.min(hmin, a); hmax = Math.max(hmax, a); }
    }
    assert.ok(maxStep <= 2.4, 'neighbour height step <= 2.4 (cliffs ok), got ' + maxStep);
    assert.ok(hmax - hmin >= 1.0, 'terrain must have relief, got ' + (hmax - hmin));
  },
  async worldIsland() {
    const { sc, w } = await this.worldShow();
    const isl = sc.getObjectByName('worldIsland'); assert.ok(isl, 'worldIsland group');
    let inst = 0; isl.traverse((o) => { if (o.isInstancedMesh) inst += o.count; });
    assert.ok(inst >= 1000, 'island voxels >= 1000 instances, got ' + inst);
    assert.ok(sc.getObjectByName('islandTop') && sc.getObjectByName('islandBody'), 'islandTop + islandBody InstancedMesh');
    assert.ok(!sc.getObjectByName('terrain-0'), 'old per-zone terrain slabs removed');
    w.hide(); w.dispose();
  },
  async worldCoast() {
    const { sc, w, count } = await this.worldShow();
    assert.ok(sc.getObjectByName('worldSea'), 'worldSea');
    const f = sc.getObjectByName('worldFoam'); assert.ok(f && count(f) >= 30, 'worldFoam >=30');
    const r = sc.getObjectByName('worldRocks'); assert.ok(r && count(r) >= 6, 'worldRocks >=6');
    assert.ok(sc.getObjectByName('worldSkirt'), 'worldSkirt under island');
    w.hide(); w.dispose();
  },
  async worldLandSub(ids) {
    const { sc, w, count } = await this.worldShow();
    for (const id of ids) { const g = sc.getObjectByName('landmark-' + id); assert.ok(g && count(g) >= 25, 'landmark-' + id + ' >=25 meshes'); }
    w.hide(); w.dispose();
  },
  async worldLandA() { await this.worldLandSub(['ashfield', 'thornwood']); },
  async worldLandB() { await this.worldLandSub(['crypt', 'fortress']); },
  async worldLandC() { await this.worldLandSub(['throne']); },
  async worldLava() {
    const { sc, w, count } = await this.worldShow();
    const l = sc.getObjectByName('worldLava'); assert.ok(l && count(l) >= 12, 'worldLava >=12');
    const s = sc.getObjectByName('worldStairs'); assert.ok(s && count(s) >= 8, 'worldStairs >=8');
    w.hide(); w.dispose();
  },
  async worldTrees() {
    const { sc, w } = await this.worldShow();
    const t = sc.getObjectByName('worldTrees'); assert.ok(t, 'worldTrees');
    let inst = 0; t.traverse((o) => { if (o.isInstancedMesh) inst += o.count; });
    assert.ok(inst >= 120, 'tree instances >=120, got ' + inst);
    w.hide(); w.dispose();
  },
  async worldBanners() {
    const { sc, w, count } = await this.worldShow();
    for (let i = 0; i < 5; i++) { const g = sc.getObjectByName('banner-' + i); assert.ok(g && count(g) >= 3, 'banner-' + i + ' >=3 meshes'); }
    w.hide(); w.dispose();
  },
  async worldGlow() {
    const { sc, w } = await this.worldShow();
    let n = 0; sc.traverse((o) => { if (o.name === 'nodeGlow') { n++; assert.ok(o.userData.zoneIndex !== undefined, 'nodeGlow keeps node userData for picking'); } });
    assert.ok(n >= 15, 'nodeGlow >=15, got ' + n);
    w.update(0.1); w.update(0.1);
    w.hide(); w.dispose();
  },
  async worldMist() {
    const { sc, w, count } = await this.worldShow();
    assert.ok(sc.fog, 'scene.fog set while world map is shown');
    const m = sc.getObjectByName('worldMist'); assert.ok(m && count(m) >= 8, 'worldMist >=8');
    w.hide();
    assert.ok(!sc.fog, 'scene.fog restored on hide');
    w.dispose();
  },
  async worldLayout() {
    const L = await load('map/worldLayout.js');
    const { islandHeight } = await load('map/worldIsland.js');
    for (const f of ['nodePosition', 'zoneCenter', 'landmarkPosition', 'bannerPosition']) assert.equal(typeof L[f], 'function', f + ' export');
    const nodes = [];
    for (let zi = 0; zi < 5; zi++) for (let ni = 0; ni < 3; ni++) {
      const p = L.nodePosition(zi, ni);
      assert.ok(p.length === 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]), 'node pos shape');
      assert.notEqual(islandHeight(p[0], p[1]), null, 'node must be on land ' + zi + ',' + ni);
      nodes.push(p);
    }
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) assert.ok(Math.hypot(nodes[i][0] - nodes[j][0], nodes[i][1] - nodes[j][1]) >= 2.0, 'nodes >= 2.0 apart');
    for (let zi = 0; zi < 5; zi++) {
      const lp = L.landmarkPosition(zi);
      assert.notEqual(islandHeight(lp[0], lp[1]), null, 'landmark on land ' + zi);
      for (const n of nodes) assert.ok(Math.hypot(n[0] - lp[0], n[1] - lp[1]) >= 2.5, 'landmark >= 2.5 from every node, zone ' + zi);
    }
    const zs = [0, 1, 2, 3, 4].map((zi) => L.zoneCenter(zi)[1]);
    assert.ok(Math.max(...zs) - Math.min(...zs) >= 5, '2D spread: zone centre z range >= 5, got ' + (Math.max(...zs) - Math.min(...zs)));
    assert.ok(Math.abs(L.zoneCenter(0)[0] - L.zoneCenter(1)[0]) <= 3.5, 'ashfield and thornwood stacked');
    const { sc, w } = await this.worldShow();
    let found = 0;
    sc.getObjectByName('worldMapDiorama').traverse((o) => { if (o.isMesh && o.userData && o.userData.zoneIndex !== undefined && o.userData.type) {
      const [nx, nz] = L.nodePosition(o.userData.zoneIndex, o.userData.nodeIndex);
      assert.ok(Math.abs(o.position.x - nx) < 0.01 && Math.abs(o.position.z - nz) < 0.01, 'world node mesh at layout position');
      found++; } });
    assert.equal(found, 15, 'node meshes found ' + found);
    for (let zi = 0; zi < 5; zi++) { const b = sc.getObjectByName('banner-' + zi); const [bx, bz] = L.bannerPosition(zi); assert.ok(b && Math.abs(b.position.x - bx) < 0.01 && Math.abs(b.position.z - (bz - 0.05)) < 0.06, 'banner at layout position ' + zi); }
    w.hide(); w.dispose();
  },
  async worldNodeFlat() {
    const L = await load('map/worldLayout.js');
    const { islandHeight } = await load('map/worldIsland.js');
    for (let zi = 0; zi < 5; zi++) for (let ni = 0; ni < 3; ni++) {
      const [nx, nz] = L.nodePosition(zi, ni);
      for (let a = 0; a < 8; a++) { const x = nx + Math.cos(a * Math.PI / 4) * 0.9, z = nz + Math.sin(a * Math.PI / 4) * 0.9; assert.equal(islandHeight(x, z), 0, 'ground flat within 0.9 of node ' + zi + ',' + ni); }
    }
    // zone colour follows the nearest zone centre, not a vertical x band: thornwood centre vs ashfield centre differ in z
    const src = (await import('node:fs')).readFileSync(new URL('../src/map/worldIsland.js', import.meta.url), 'utf8');
    assert.ok(!/ZONE_X0|ZONE_DX|nearestCol/.test(src), 'old column logic removed from worldIsland.js');
    const wm = (await import('node:fs')).readFileSync(new URL('../src/map/worldMap.js', import.meta.url), 'utf8');
    assert.ok(!/BoxGeometry\(24,\s*0\.12/.test(wm), 'old flat base slab removed');
  },
  async worldUseLand() {
    const fs = await import('node:fs');
    const src = fs.readFileSync(new URL('../src/map/worldLandmarks.js', import.meta.url), 'utf8');
    assert.ok(!/9\.6|zoneX/.test(src), 'worldLandmarks.js must not use the old zone row constants');
    assert.ok(/landmarkPosition/.test(src), 'worldLandmarks.js uses landmarkPosition');
    const L = await load('map/worldLayout.js');
    const { sc, w } = await this.worldShow();
    ['ashfield', 'thornwood', 'crypt', 'fortress', 'throne'].forEach((id, zi) => {
      const g = sc.getObjectByName('landmark-' + id); assert.ok(g, 'landmark-' + id);
      const [lx, lz] = L.landmarkPosition(zi);
      assert.ok(Math.abs(g.position.x - lx) < 0.05 && Math.abs(g.position.z - lz) < 0.05, id + ' landmark at layout position');
    });
    w.hide(); w.dispose();
  },
  async worldUseScatter() {
    const fs = await import('node:fs');
    for (const f of ['worldProps', 'worldTrees', 'worldTerrain']) { const s = fs.readFileSync(new URL('../src/map/' + f + '.js', import.meta.url), 'utf8'); assert.ok(!/9\.6|ZONE_X0|ZONE_DX/.test(s), f + '.js must not use the old zone row constants'); }
    const L = await load('map/worldLayout.js');
    const nodes = []; for (let zi = 0; zi < 5; zi++) for (let ni = 0; ni < 3; ni++) nodes.push(L.nodePosition(zi, ni));
    const lms = [0, 1, 2, 3, 4].map((zi) => L.landmarkPosition(zi));
    const { sc, w, THREE } = await this.worldShow();
    const root = sc.getObjectByName('worldMapDiorama'); root.updateMatrixWorld(true);
    const tr = sc.getObjectByName('treeTrunks'); assert.ok(tr && tr.isInstancedMesh, 'treeTrunks');
    const m = new THREE.Matrix4();
    for (let i = 0; i < tr.count; i++) {
      tr.getMatrixAt(i, m); const x = m.elements[12], z = m.elements[14];
      for (const n of nodes) assert.ok(Math.hypot(x - n[0], z - n[1]) >= 1.2, 'tree too close to a node at ' + x.toFixed(1) + ',' + z.toFixed(1));
      for (const l of lms) assert.ok(Math.hypot(x - l[0], z - l[1]) >= 1.0, 'tree too close to a landmark at ' + x.toFixed(1) + ',' + z.toFixed(1));
    }
    const v = new THREE.Vector3();
    sc.getObjectByName('worldProps').traverse((o) => { if (o.isMesh) { o.getWorldPosition(v); for (const n of nodes) assert.ok(Math.hypot(v.x - n[0], v.z - n[1]) >= 0.9, 'prop on a node at ' + v.x.toFixed(1) + ',' + v.z.toFixed(1)); } });
    w.hide(); w.dispose();
  },
  async worldUseFeat() {
    const fs = await import('node:fs');
    for (const f of ['worldFeatures', 'worldMap']) { const s = fs.readFileSync(new URL('../src/map/' + f + '.js', import.meta.url), 'utf8'); assert.ok(!/9\.6|zoneX/.test(s), f + '.js must not use the old zone row constants'); }
    const L = await load('map/worldLayout.js');
    const nodes = []; for (let zi = 0; zi < 5; zi++) for (let ni = 0; ni < 3; ni++) nodes.push(L.nodePosition(zi, ni));
    const { sc, w, THREE } = await this.worldShow();
    sc.getObjectByName('worldMapDiorama').updateMatrixWorld(true);
    const v = new THREE.Vector3();
    for (const name of ['worldRiver', 'worldLava', 'worldStairs']) {
      const g = sc.getObjectByName(name); assert.ok(g, name);
      g.traverse((o) => { if (o.isMesh) { o.getWorldPosition(v); for (const n of nodes) assert.ok(Math.hypot(v.x - n[0], v.z - n[1]) >= 1.0, name + ' mesh too close to a node at ' + v.x.toFixed(1) + ',' + v.z.toFixed(1)); } });
    }
    w.hide(); w.dispose();
  },
  async worldTexModule() {
    const fs = await import('node:fs');
    const s = fs.readFileSync(new URL('../src/map/worldTextures.js', import.meta.url), 'utf8');
    assert.ok(/export\s+function\s+getWorldTex/.test(s), 'getWorldTex exported');
    for (const n of ['grass', 'floor', 'stone', 'wall']) assert.ok(s.includes('textures/' + n + '.png'), n + '.png imported');
    assert.ok(/typeof\s+document/.test(s), 'node guard');
    const m = await load('map/worldTextures.js');
    assert.equal(m.getWorldTex('grass'), null, 'null in node');
  },
  async worldTexIsland() {
    const fs = await import('node:fs');
    const s = fs.readFileSync(new URL('../src/map/worldIsland.js', import.meta.url), 'utf8');
    assert.ok(/worldTextures/.test(s) && /getWorldTex/.test(s), 'island uses getWorldTex');
    assert.ok(/uvOff/.test(s) && /onBeforeCompile/.test(s), 'world-continuous uv offsets');
    for (const n of ['islandTop-grass', 'islandTop-stone', 'islandTop-floor', 'islandBody']) assert.ok(s.includes(n), n);
    const { sc, w } = await this.worldShow();
    assert.ok(sc.getObjectByName('islandTop') && sc.getObjectByName('islandBody'), 'islandTop + islandBody');
    w.hide(); w.dispose();
  },
  async worldTexZones() {
    const fs = await import('node:fs');
    for (const n of ['ash', 'thorn', 'crypt', 'ember', 'throne']) assert.ok(fs.existsSync(new URL('../src/assets/textures/world_' + n + '.png', import.meta.url)), 'world_' + n + '.png exists');
    const t = fs.readFileSync(new URL('../src/map/worldTextures.js', import.meta.url), 'utf8');
    for (const n of ['ash', 'thorn', 'crypt', 'ember', 'throne']) assert.ok(t.includes('world_' + n + '.png'), 'worldTextures imports world_' + n);
    const s = fs.readFileSync(new URL('../src/map/worldIsland.js', import.meta.url), 'utf8');
    for (const n of ['islandTop-ash', 'islandTop-thorn', 'islandTop-crypt', 'islandTop-ember', 'islandTop-throne', 'islandTop-floor']) assert.ok(s.includes(n), n);
    const { sc, w } = await this.worldShow();
    assert.ok(sc.getObjectByName('islandTop') && sc.getObjectByName('islandBody'), 'islandTop + islandBody');
    w.hide(); w.dispose();
  },
  async worldTexStruct() {
    const fs = await import('node:fs');
    for (const f of ['worldLandmarks', 'worldFeatures', 'worldProps', 'worldTrees']) {
      const s = fs.readFileSync(new URL('../src/map/' + f + '.js', import.meta.url), 'utf8');
      assert.ok(/getWorldTex/.test(s), f + '.js uses getWorldTex');
    }
  },
  async worldFogFar() {
    const { sc, w } = await this.worldShow();
    assert.ok(sc.fog && sc.fog.near >= 60 && sc.fog.far >= 150, 'world fog near>=60 far>=150, got ' + (sc.fog && sc.fog.near) + '/' + (sc.fog && sc.fog.far));
    w.hide();
    w.dispose();
  },
};
await cases[process.argv[2]]();
console.log('accept ok:', process.argv[2]);
