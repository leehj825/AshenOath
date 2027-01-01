milestone: M32
[외형] 지팡이·창·낫·활을 팔과 나란히 늘어뜨리지 않고, 팔꿈치를 굽혀 손으로 쥔다
check: grep -qF "holdPole(root" src/entities/heroModels.js && grep -qF "'spear'" src/entities/heroModels.js && cmp -s /Users/hjapp/homelab_scratch_rig/mira_rigged.glb src/assets/Mira_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/enemy_knight_rigged.glb src/assets/ShieldGuard_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/enemy_bishop_rigged.glb src/assets/AshPriest_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/goblin_shaman_rigged.glb src/assets/GoblinShaman_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/necromancer_rigged.glb src/assets/Necromancer_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/ash_lord_rigged.glb src/assets/AshLord_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/goblin_archer_rigged.glb src/assets/GoblinArcher_rigged.glb && cmp -s /Users/hjapp/homelab_scratch_rig/hunter_rigged.glb src/assets/Hunter_rigged.glb

1) bash 로 파일 여덟 개를 복사한다 (바이너리라 읽지 마라):
`S=/Users/hjapp/homelab_scratch_rig; D=src/assets`
`cp $S/mira_rigged.glb $D/Mira_rigged.glb`
`cp $S/enemy_knight_rigged.glb $D/ShieldGuard_rigged.glb`
`cp $S/enemy_bishop_rigged.glb $D/AshPriest_rigged.glb`
`cp $S/goblin_shaman_rigged.glb $D/GoblinShaman_rigged.glb`
`cp $S/necromancer_rigged.glb $D/Necromancer_rigged.glb`
`cp $S/ash_lord_rigged.glb $D/AshLord_rigged.glb`
`cp $S/goblin_archer_rigged.glb $D/GoblinArcher_rigged.glb`
`cp $S/hunter_rigged.glb $D/Hunter_rigged.glb`

2) `src/entities/heroModels.js` 만 고친다 (약 130줄).

- `const UPRIGHT = [...]` 배열에 `'spear'` 를 추가한다.
- 그 아래 줄에 `const POLES = ['staff', 'scythe', 'spear', 'bow'];` 를 추가한다.
- `createHeroFigure` 함수 바로 위에 아래 함수를 그대로 넣는다:

```js
// 긴 무기를 든 팔은 옆으로 조금 벌리고 팔꿈치를 앞으로 굽혀, 자루와 나란하지 않게 손으로 쥔다
function holdPole(root, torso, weapon) {
  const wrist = weapon.parent, elbow = wrist.parent, shoulder = elbow.parent;
  const sign = shoulder.position.x > 0 ? 1 : -1;
  const up = new THREE.Vector3(), fwd = new THREE.Vector3(), out = new THREE.Vector3(), now = new THREE.Vector3(), want = new THREE.Vector3();
  const pos = new THREE.Vector3(), scale = new THREE.Vector3(), parentQ = new THREE.Quaternion(), delta = new THREE.Quaternion();
  const aim = (bone, child, fix) => {
    const update = bone.updateMatrixWorld;
    bone.updateMatrixWorld = function (force) {
      this.parent.matrixWorld.decompose(pos, parentQ, scale);
      up.setFromMatrixColumn(torso.matrixWorld, 1).normalize();
      out.setFromMatrixColumn(torso.matrixWorld, 0).normalize().multiplyScalar(sign);
      fwd.setFromMatrixColumn(root.matrixWorld, 2).normalize();
      fwd.addScaledVector(up, -fwd.dot(up)).normalize();
      now.copy(child.position).normalize().applyQuaternion(this.quaternion).applyQuaternion(parentQ);
      want.copy(now);
      fix();
      delta.setFromUnitVectors(now, want.normalize());
      this.quaternion.premultiply(parentQ).premultiply(delta).premultiply(parentQ.invert());
      update.call(this, force);
    };
  };
  // 위팔: 몸 바깥쪽으로 벌려 자루가 얼굴을 가리지 않게 한다
  aim(shoulder, elbow, () => { want.addScaledVector(out, Math.max(0, 0.5 - want.dot(out))); });
  // 아래팔: 수직(자루와 나란함)에 가까우면 앞으로 굽힌다
  aim(elbow, wrist, () => {
    const c = now.dot(up), t = THREE.MathUtils.clamp((Math.abs(c) - 0.25) / 0.35, 0, 1);
    const keep = THREE.MathUtils.clamp(c, -0.25, 0.25);
    want.addScaledVector(up, -c);
    want.addScaledVector(fwd, t * Math.max(0, 0.7 - want.dot(fwd)));
    want.addScaledVector(out, t * Math.max(0, 0.25 - want.dot(out)));
    want.normalize().multiplyScalar(Math.sqrt(1 - keep * keep)).addScaledVector(up, keep);
  });
}
```

- `createHeroFigure` 안의 `for (const name of UPRIGHT)` 반복문에서 `if (weapon && j.torso) keepUpright(root, j.torso, weapon);` 줄을 아래로 바꾼다:

```js
    if (!weapon || !j.torso) continue;
    keepUpright(root, j.torso, weapon);
    if (POLES.includes(name)) holdPole(root, j.torso, weapon);
```

다른 코드는 고치지 않는다.
