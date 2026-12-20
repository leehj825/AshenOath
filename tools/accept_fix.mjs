// 자동 플레이에서 찾은 버그의 수정 검사. usage: node tools/accept_fix.mjs objective|push
import { createServer } from 'vite';

const server = await createServer({ root: process.cwd(), logLevel: 'silent', server: { middlewareMode: true, hmr: false, watch: null }, appType: 'custom' });
const load = (p) => server.ssrLoadModule(p);
const ok = (c, m) => { if (!c) throw new Error(m); };
let failed = false;
try {
  const { createCampaign } = await load('/src/core/campaign.js');
  const { setupBattle } = await load('/src/core/battleSetup.js');
  const { makeRng } = await load('/src/core/rng.js');
  if (process.argv[2] === 'objective') {
    const want = { '0-0': 'rout', '0-1': 'survive', '1-0': 'escort', '2-1': 'commander', '0-2': 'commander' };
    for (const [k, type] of Object.entries(want)) {
      const [zoneIndex, nodeIndex] = k.split('-').map(Number);
      const s = setupBattle({ ...createCampaign(), zoneIndex, nodeIndex }, makeRng(1), 1);
      ok(s.objective?.type === type, `node ${k}: state.objective.type should be '${type}', got '${s.objective?.type}'`);
    }
    const e = setupBattle({ ...createCampaign(), endless: true }, makeRng(1), 1);
    ok(e.objective?.type === 'rout', `endless: state.objective.type should be 'rout', got '${e.objective?.type}'`);
  } else {
    const { useSkill } = await load('/src/combat/skills.js');
    const { SKILLS } = await load('/src/entities/skills.js');
    const all = Array.isArray(SKILLS) ? SKILLS : Object.values(SKILLS ?? {});
    const skill = all.find((x) => x.push && x.kind === 'damage' && !x.chant);
    ok(skill, 'no push skill found');
    const setup = () => {
      const s = setupBattle(createCampaign(), makeRng(1), 1);
      const a = s.units.find((u) => u.team === 'player'), t = s.units.find((u) => u.team === 'enemy');
      for (const tile of s.grid.tiles) { tile.blocked = false; tile.h = 0; }
      for (const u of s.units) if (u !== a && u !== t) u.alive = false;
      Object.assign(a, { x: 2, y: 2, mp: 99, cooldowns: {}, level: 9, skills: [skill.id] });
      Object.assign(t, { x: 3, y: 2, hp: 999, maxHp: 999 });
      Object.assign(s.grid.tiles[2 * s.grid.w + 4], { blocked: true, type: 'water' });
      return { s, a, t };
    };
    const probe = setup();
    const r = useSkill(probe.s, probe.a, skill.id, 3, 2);
    ok(r.ok, 'push skill could not be used: ' + r.reason);
    const { s, a, t } = setup();
    t.hp = r.damage + 1;
    useSkill(s, a, skill.id, 3, 2);
    ok(t.hp === 0 && t.alive === false, `unit killed by push hazard must have alive=false (hp=${t.hp}, alive=${t.alive})`);
  }
  console.log('accept_fix ok: ' + process.argv[2]);
} catch (e) {
  failed = true;
  console.log('FAIL: ' + e.message);
}
await server.close();
process.exit(failed ? 1 : 0);
