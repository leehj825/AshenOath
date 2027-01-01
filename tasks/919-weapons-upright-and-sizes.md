milestone: M32
[외형] 지팡이·활·낫·등불·향로를 어떤 동작에서도 세워 들고, GLB 캐릭터 크기를 다시 맞춘다
check: grep -qF "keepUpright" src/entities/heroModels.js && grep -qE "AshLord_rigged.glb.*scale: 1\.38" src/entities/heroModels.js && grep -qE "Ogre_rigged.glb.*scale: 2\.45" src/entities/heroModels.js && grep -qE "Hunter_rigged.glb.*scale: 1\.60" src/entities/heroModels.js

`src/entities/heroModels.js` 파일 하나만 고친다 (약 120줄).

1) `HEROES` 표에서 아래 캐릭터의 `scale` 값만 바꾼다. url, height, headY, tint, glow 는 그대로. 적혀 있지 않은 캐릭터는 바꾸지 않는다.
- goblin 0.87, goblin_archer 1.09, goblin_shaman 0.86
- orc 1.52, skeleton 1.02, necromancer 1.27, shield_guard 1.69, ash_priest 1.43
- ogre 2.45, ash_knight 1.77, ash_lord 1.38
- refugee 1.03, hunter 1.60

2) `createHeroFigure` 함수 바로 위에 아래 코드를 그대로 넣는다:

```js
// 긴 무기와 매다는 물건은 손목이 돌아가도 세워 든다 (몸통이 기울면 같이 기운다)
const UPRIGHT = ['staff', 'scythe', 'bow', 'lantern', 'censer'];

function keepUpright(root, torso, weapon) {
  const rest = weapon.quaternion.clone();
  const up = new THREE.Vector3(), fwd = new THREE.Vector3(), side = new THREE.Vector3();
  const pos = new THREE.Vector3(), scale = new THREE.Vector3(), parentQ = new THREE.Quaternion();
  const basis = new THREE.Matrix4(), world = new THREE.Quaternion();
  const update = weapon.updateMatrixWorld;
  weapon.updateMatrixWorld = function (force) {
    up.setFromMatrixColumn(torso.matrixWorld, 1).normalize();
    fwd.setFromMatrixColumn(root.matrixWorld, 2).normalize();
    fwd.addScaledVector(up, -fwd.dot(up));
    if (fwd.lengthSq() < 1e-4) fwd.setFromMatrixColumn(root.matrixWorld, 1).negate().addScaledVector(up, -up.dot(fwd));
    fwd.normalize();
    side.crossVectors(up, fwd);
    world.setFromRotationMatrix(basis.makeBasis(side, up, fwd));
    this.parent.matrixWorld.decompose(pos, parentQ, scale);
    this.quaternion.copy(parentQ.invert()).multiply(world).multiply(rest);
    update.call(this, force);
  };
}
```

3) `createHeroFigure` 안에서 `root.traverse(...)` 블록 다음, `return` 줄 앞에 아래를 넣는다:

```js
  for (const name of UPRIGHT) {
    const weapon = root.getObjectByName(name);
    if (weapon && j.torso) keepUpright(root, j.torso, weapon);
  }
```
