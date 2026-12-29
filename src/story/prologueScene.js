// 프롤로그 컷신 단계: 함락된 왕도 밤, 벽 위 세 사람의 서약 (PROLOGUE 대사 재사용)
import { PROLOGUE } from './prologue.js';

const ID = { '카일런': 'kailen', '브란': 'bran', '세렌': 'seren' };
const NARRATION_HOLD = 2800;
const line = (i, hold) => {
  const { speaker, text } = PROLOGUE[i];
  return { say: { id: ID[speaker] ?? null, text, ...(hold ? { hold } : {}) } };
};

export const PROLOGUE_SCRIPT = Object.freeze([
  // 1) 재가 내리는 벽 위, 불타는 도시 뒤로 카메라가 천천히 다가온다
  { backdrop: 'ruinedCity' },
  { cam: { at: [0, 3.5, 10], look: [0, 1, 0], dur: 700 } },
  { par: true, fx: 'ashfall' },
  { par: true, cam: { at: [0, 2.6, 7], look: [0, 1.2, 0], dur: 3000 } },
  line(0, NARRATION_HOLD),
  line(1, NARRATION_HOLD),

  // 2) 혼자 떨고 있는 카일런, 왼편에서 브란이 걸어 들어온다
  { set: { id: 'kailen', charId: 'kailen', x: 0, z: 0, face: [0, 0, -6] } },
  { emote: { id: 'kailen', kind: 'shake' } },
  line(2),
  { set: { id: 'bran', charId: 'bran', x: -8, z: 0, face: [0, 0, 0] } },
  { walk: { id: 'bran', to: [-1.6, 0, 0.4], dur: 1600 } },
  { face: { id: 'bran', to: 'kailen' } },
  { cam: { at: [-0.8, 2.4, 6.5], look: [-0.8, 1.2, 0] } },
  line(3),
  { cam: { at: [1.4, 2.2, 3.4], look: [0, 1.4, 0] } },
  line(4),
  { cam: { at: [-2.6, 2.2, 3.2], look: [-1.6, 1.4, 0.4] } },
  line(5),
  line(6),
  { emote: { id: 'bran', kind: 'nod' } },
  { emote: { id: 'kailen', kind: 'look' } },

  // 3) 등불 든 세렌이 오른편에서 달려 들어와 삼각형으로 선다
  { set: { id: 'seren', charId: 'seren', x: 7, z: 0, face: [0, 0, 0] } },
  { par: true, walk: { id: 'seren', to: [1.6, 0, -0.8], dur: 1400 } },
  { par: true, fx: 'ember' },
  { face: { id: 'seren', to: 'kailen' } },
  { cam: { at: [0, 3, 8], look: [0, 1.2, 0] } },
  line(7, NARRATION_HOLD),
  { cam: { at: [2.8, 2.1, 3.2], look: [1.6, 1.4, -0.8] } },
  line(8),
  line(9),
  { walk: { id: 'kailen', to: [1.0, 0, -0.4], dur: 900 } },
  line(10),

  // 4) 불씨가 가슴에 스며들고 무언가가 빠져나간다
  { fx: 'flash' },
  line(11, NARRATION_HOLD),
  { emote: { id: 'kailen', kind: 'kneel' } },
  { fx: 'motes' },
  line(12),
  { emote: { id: 'bran', kind: 'nod' } },
  line(13),

  // 5) 셋이 한 줄로 카메라 쪽으로 걸어 나간다
  { par: true, walk: { id: 'bran', to: [-1, 0, 4], dur: 1800 } },
  { par: true, walk: { id: 'kailen', to: [0, 0, 4], dur: 1800 } },
  { par: true, walk: { id: 'seren', to: [1, 0, 4], dur: 1800 } },
]);
