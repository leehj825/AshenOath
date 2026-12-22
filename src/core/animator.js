// 151q: skeletal animator — mocap clip playback with 0.15s slerp transitions.
import * as THREE from 'three'
import { compile, sample } from './mocap.js'
import CLIPS from '../data/clips.js'
import { BONES } from '../entities/rig/rig.js'

const clips = compile(CLIPS)
const tmp = new THREE.Quaternion()
const DUR = { slash: 0.7, slashHeavy: 0.7, stab: 0.7, shoot: 0.7, cast: 0.7, heal: 0.7, bite: 0.7, hit: 0.4, die: 0.9 }

export function createAnimator() {
  const meshes = []

  function add(mesh) {
    if (!mesh || !mesh.userData) return
    const creature = mesh.userData.creature && !mesh.userData.rig ? mesh.userData.creature : null
    if (!creature && !mesh.userData.rig) return
    mesh.userData.onTween = (name, point) => {
      if (name === 'lunge') {
        mesh.rotation.y = Math.atan2(point.x - mesh.position.x, point.z - mesh.position.z)
        play(mesh, creature ? 'bite' : mesh.userData.rig.look.attack)
      } else if (name === 'knock') {
        play(mesh, 'hit')
      } else if (name === 'die') {
        play(mesh, 'die')
      }
    }
    meshes.push({
      mesh,
      creature: creature || null,
      time: 0,
      clip: creature ? 'idle' : mesh.userData.rig.look.idle,
      oneShot: null,
      pending: null,
      lastX: mesh.position.x,
      lastZ: mesh.position.z,
      transT: 0,
      fromQ: null,
    })
  }

  function play(mesh, name, delay = 0) {
    const s = meshes.find((m) => m.mesh === mesh)
    if (!s) return
    if (delay > 0) s.pending = { name, delay }
    else { s.oneShot = name; s.time = 0 }
  }

  function current(mesh) {
    const s = meshes.find((m) => m.mesh === mesh)
    return s ? s.clip : null
  }

  function update(dt) {
    for (const s of meshes) {
      const m = s.mesh

      if (s.pending) {
        s.pending.delay -= dt
        if (s.pending.delay <= 0) {
          s.oneShot = s.pending.name
          s.pending = null
          s.time = 0
        }
      }

      if (s.creature) {
        if (s.oneShot && s.oneShot !== 'die' && s.time >= DUR[s.oneShot]) s.oneShot = null
        let target = s.oneShot
        if (!s.oneShot) {
          const dx = m.position.x - s.lastX
          const dz = m.position.z - s.lastZ
          const dist = Math.hypot(dx, dz)
          if (dist > 0.001 && dist < 0.6) {
            target = 'run'
            m.rotation.y = Math.atan2(dx, dz)
          } else {
            target = 'idle'
          }
        }
        s.lastX = m.position.x
        s.lastZ = m.position.z
        if (target !== s.clip) { s.clip = target; s.time = 0 }
        s.time += dt
        s.creature.pose(s.clip, s.time)
        continue
      }

      const rig = m.userData.rig
      if (s.oneShot && s.time >= DUR[s.oneShot]) s.oneShot = null

      let target = s.oneShot
      if (!s.oneShot) {
        const dx = m.position.x - s.lastX
        const dz = m.position.z - s.lastZ
        const dist = Math.hypot(dx, dz)
        if (dist > 0.001 && dist < 0.6) {
          target = 'run'
          m.rotation.y = Math.atan2(dx, dz)
        } else {
          target = rig.look.idle
        }
      }
      s.lastX = m.position.x
      s.lastZ = m.position.z

      if (target !== s.clip) {
        s.fromQ = {}
        for (const b of BONES) {
          const j = b === 'hips' ? rig.hips : rig.j[b]
          if (j) s.fromQ[b] = j.quaternion.clone()
        }
        s.clip = target
        s.time = 0
        s.transT = 0.15
      }
      s.time += dt
      sample(clips, rig, s.clip, s.oneShot ? s.time * (clips[s.clip].d / DUR[s.oneShot]) : s.time)
      if (s.transT > 0) {
        const k = 1 - Math.max(0, s.transT) / 0.15
        for (const b of BONES) {
          const j = b === 'hips' ? rig.hips : rig.j[b]
          if (!j || !s.fromQ[b]) continue
          tmp.copy(j.quaternion)
          j.quaternion.copy(s.fromQ[b]).slerp(tmp, k)
        }
        s.transT -= dt
      }
    }
  }

  return { add, update, play, current }
}
