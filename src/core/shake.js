// core/shake.js — camera screen-shake driven by CONFIG.shake (pure, no three/DOM)
import { CONFIG } from '../config.js';

export function createShake(camera, rng = Math.random) {
  const { dur, amount } = CONFIG.shake;
  let remaining = 0;
  let power = 0;
  let ox = 0;
  let oy = 0;

  function trigger(p) {
    power = Math.max(power, p);
    remaining = dur;
  }

  function update(dt) {
    camera.position.x -= ox;
    camera.position.y -= oy;
    remaining -= dt;
    if (remaining > 0) {
      const f = amount * power * (remaining / dur);
      ox = (rng() * 2 - 1) * f;
      oy = (rng() * 2 - 1) * f;
      camera.position.x += ox;
      camera.position.y += oy;
    } else {
      ox = 0;
      oy = 0;
      power = 0;
    }
  }

  return { trigger, update };
}
