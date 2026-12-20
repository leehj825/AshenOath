// 캐릭터 리그/모션 태스크 완료 검사: node tools/check_rig.mjs <case> [ids...]. 작업자는 수정 불가.
import assert from 'node:assert/strict';
import * as THREE from 'three';
const load = (p) => import('../src/' + p);
const BONES = ['hips', 'torso', 'head', 'hipL', 'kneeL', 'ankL', 'hipR', 'kneeR', 'ankR', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR'];
const colours = (g) => { const s = new Set(); g.traverse((o) => { if (o.material?.color) s.add(o.material.color.getHex()); }); return s.size; };
const pose = (rig) => BONES.map((b) => rig.j[b].quaternion.toArray().map((v) => v.toFixed(3)).join()).join(';');

const cases = {
  async figure() {
    const { buildFigure } = await load('entities/rig/figure.js');
    let geared = false;
    const f = buildFigure({ gear: (j, D) => { geared = !!(j.wrR && D.headR); } });
    for (const b of BONES) assert.ok(f.j[b], 'joint ' + b);
    assert.ok(geared, 'gear(j, D) must be called');
    assert.ok(f.hips === f.j.hips && f.hipsRest > 0.6);
    const box = new THREE.Box3().setFromObject(f.root);
    assert.ok(box.max.y > 1.4 && box.max.y < 2.1 && box.min.y > -0.08 && box.min.y < 0.05, `height ${box.min.y}..${box.max.y}`);
    assert.ok(colours(f.root) >= 4, 'colours');
  },
  async mocap() {
    const { buildFigure } = await load('entities/rig/figure.js');
    const { compile, sample } = await load('core/mocap.js');
    const clips = compile((await load('data/clips.js')).default);
    const f = buildFigure({});
    sample(clips, f, 'run', 0.1); const a = pose(f);
    sample(clips, f, 'run', 0.4);
    assert.notEqual(a, pose(f), 'pose must change');
    assert.ok(Math.abs(f.hips.position.y - f.hipsRest) < f.hipsRest * 0.3, 'hips height while running');
    sample(clips, f, 'die', 9);
    assert.ok(f.hips.position.y > -0.1, 'hips must not sink below the floor');
  },
  async looks(ids) {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    for (const classId of ids) {
      const g = createUnitMesh({ id: classId, classId, team: 'player' });
      const rig = g.userData.rig;
      assert.ok(rig?.j?.wrR && rig.look?.attack && rig.look?.idle, classId + ': userData.rig with look.idle/attack');
      assert.ok(colours(g) >= 5, classId + ': colours ' + colours(g));
      const box = new THREE.Box3().setFromObject(g);
      const h = box.max.y / (g.userData.baseScale ?? 1);
      assert.ok(h > 0.8 && h < 2.0, classId + ': height ' + h);
    }
  },
  async animator() {
    const { createUnitMesh } = await load('entities/unitMesh.js');
    const { createAnimator } = await load('core/animator.js');
    const g = createUnitMesh({ id: 'a', classId: 'warrior', team: 'player' });
    const anim = createAnimator();
    anim.add(g);
    anim.add(new THREE.Group());
    anim.update(0.1); const idle = pose(g.userData.rig);
    for (let i = 0; i < 6; i++) { g.position.x += 0.08; anim.update(0.05); }
    assert.equal(anim.current(g), 'run');
    assert.ok(Math.abs(g.rotation.y - Math.PI / 2) < 0.01, 'faces the direction of travel');
    assert.notEqual(idle, pose(g.userData.rig));
    anim.update(0.05); assert.equal(anim.current(g), 'idleSword');
    assert.equal(typeof g.userData.onTween, 'function');
    g.userData.onTween('lunge', { x: g.position.x, z: g.position.z + 2 });
    anim.update(0.05); assert.equal(anim.current(g), 'slash');
    assert.ok(Math.abs(g.rotation.y) < 0.01, 'faces the target');
    for (let i = 0; i < 40; i++) anim.update(0.05);
    assert.equal(anim.current(g), 'idleSword');
    g.userData.onTween('die'); anim.update(0.05); assert.equal(anim.current(g), 'die');
  },
  async rigmotion() {
    const { createMotion } = await load('core/motion.js');
    const vec = (x = 0, y = 0, z = 0) => ({ x, y, z, set(a, b, c) { this.x = a; this.y = b; this.z = c; } });
    const seen = [];
    const mesh = (ranged) => ({ position: vec(), rotation: vec(), scale: vec(1, 1, 1), userData: { rig: {}, ranged, onTween: (k) => seen.push(k) } });
    const m = createMotion(), a = mesh(false), b = mesh(true);
    let top = 0, far = 0, tilt = 0;
    m.hop(a, { x: 2, y: 0, z: 0 });
    for (let i = 0; i < 60; i++) { m.update(0.02); top = Math.max(top, a.position.y); }
    assert.ok(top < 0.01 && Math.abs(a.position.x - 2) < 0.01, 'rigs run flat');
    m.lunge(b, { x: 3, y: 0, z: 0 });
    for (let i = 0; i < 60; i++) { m.update(0.02); far = Math.max(far, Math.abs(b.position.x)); }
    assert.ok(far < 0.01, 'ranged units stay in place');
    let done = false;
    m.die(a, () => { done = true; });
    for (let i = 0; i < 80; i++) { m.update(0.02); tilt = Math.max(tilt, Math.abs(a.rotation.x)); }
    assert.ok(done && tilt < 0.01, 'rigs do not tip over as a whole');
    assert.deepEqual(seen, ['hop', 'lunge', 'die']);
  },
};

const [name, ...args] = process.argv.slice(2);
await cases[name](args);
console.log(name, 'ok');
