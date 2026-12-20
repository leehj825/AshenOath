milestone: M15
check: node tools/check_rig.mjs animator
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Create ONLY `src/core/animator.js` (under 120 lines). Imports: `* as THREE from 'three'`, `compile, sample` from './mocap.js', default `CLIPS` from '../data/clips.js'. BONES from '../entities/rig/rig.js'.
A mesh made by createUnitMesh has `userData.rig` = `{ j, hips, hipsRest, look: { idle, attack } }` or nothing.
Export `createAnimator()` returning `{ add(mesh), update(dt), play(mesh, name, delay = 0), current(mesh) }`.
- add: ignore meshes without userData.rig. State {time, clip: look.idle, oneShot: null, pending: null, lastX, lastZ}. Set `mesh.userData.onTween = (kind, point) => {...}`: 'lunge' -> face point, play look.attack; 'knock' -> play 'hit'; 'die' -> play 'die'; ignore others.
- play: one-shot clip; its on-screen duration is slash/slashHeavy/stab/shoot/cast/heal 0.7s, hit 0.4s, die 0.9s (scale the sampling time by clip.d / duration). With delay it waits first. When finished return to idle/run.
- update: for each mesh: dx,dz since last frame. If no one-shot: moved (distance > 0.001 and < 0.6) -> 'run' and `mesh.rotation.y = Math.atan2(dx, dz)`; otherwise look.idle. Advance time (reset to 0 when the clip changes) and call sample(clips, rig, clip, time).
- Smooth clip changes: for 0.15s after a change, slerp each joint from the previous pose quaternion to the new one.
- current(mesh): the clip name now playing.
