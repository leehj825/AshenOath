milestone: M32
[외형] 세워 든 지팡이·활이 시전·달리기에서 몸통을 따라 많이 눕지 않게 한다
check: grep -qF "lean" src/entities/heroModels.js && grep -qF "keepUpright" src/entities/heroModels.js

`src/entities/heroModels.js` 의 `keepUpright` 함수만 고친다 (919 작업에서 추가된 함수).

1) `const basis = ...` 줄 다음에 한 줄을 추가한다:
`const rootUp = new THREE.Vector3();`

2) `weapon.updateMatrixWorld = function (force) {` 안의 첫 줄
`up.setFromMatrixColumn(torso.matrixWorld, 1).normalize();`
을 아래 네 줄로 바꾼다:

```js
    up.setFromMatrixColumn(torso.matrixWorld, 1).normalize();
    rootUp.setFromMatrixColumn(root.matrixWorld, 1).normalize();
    const lean = THREE.MathUtils.clamp((0.75 - up.dot(rootUp)) / 0.5, 0.2, 1); // 조금 숙이면 거의 수직, 쓰러지면 같이 눕는다
    up.multiplyScalar(lean).addScaledVector(rootUp, 1 - lean).normalize();
```
