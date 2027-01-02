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
  { backdrop: 'ramparts' },
  { cam: { at: [6, 7.5, 12], look: [0, 0.6, -1.5], dur: 700 } },
  { par: true, fx: 'ashfall' },
  { par: true, cam: { at: [3, 4.6, 8], look: [0, 0.8, -0.8], dur: 3000 } },
  line(0, NARRATION_HOLD),
  line(1, NARRATION_HOLD),
  line(2, NARRATION_HOLD),
  line(3, NARRATION_HOLD),

  // 2) 혼자 떨고 있는 카일런, 왼편에서 브란이 걸어 들어온다
  { set: { id: 'kailen', charId: 'kailen', x: 0, z: 0, face: [0, 0, -6] } },
  { emote: { id: 'kailen', kind: 'shake' } },
  { set: { id: 'bran', charId: 'bran', x: -8, z: 0, face: [0, 0, 0] } },
  { walk: { id: 'bran', to: [-1.6, 0, 0.4], dur: 1600 } },
  { face: { id: 'bran', to: 'kailen' } },
  { cam: { at: [1.4, 3.6, 6.4], look: [-0.8, 0.9, -0.3] } },
  line(4),
  line(5),
  line(6),
  line(7),
  { emote: { id: 'bran', kind: 'nod' } },

  // 3) 성당 지하: 등불을 지키던 세렌이 오른편에서 다가와 삼각형으로 선다
  { par: true, fx: 'fade' },
  { par: true, delay: 500, backdrop: 'crypt' },
  { set: { id: 'seren', charId: 'seren', x: 7, z: 0, face: [0, 0, 0] } },
  { par: true, walk: { id: 'seren', to: [1.6, 0, -0.8], dur: 1400 } },
  { par: true, fx: 'ember' },
  { face: { id: 'seren', to: 'kailen' } },
  { cam: { at: [-2.4, 4.8, 8], look: [0, 0.8, -1] } },
  line(8, NARRATION_HOLD),
  line(9),
  line(10),
  line(11),
  line(12),
  line(13),
  line(14),
  line(15),
  line(16),
  line(17),
  { walk: { id: 'kailen', to: [1.0, 0, -0.4], dur: 900 } },
  line(18),

  // 4) 불씨가 가슴에 스며들고 무언가가 빠져나간다
  { fx: 'flash' },
  line(19, NARRATION_HOLD),
  { emote: { id: 'kailen', kind: 'kneel' } },
  { fx: 'motes' },
  line(20),
  line(21, NARRATION_HOLD),
  line(22),
  { emote: { id: 'bran', kind: 'nod' } },
  line(23),
  line(24),

  // 5) 셋이 한 줄로 카메라 쪽으로 걸어 나간다
  { par: true, walk: { id: 'bran', to: [-1, 0, 4], dur: 1800 } },
  { par: true, walk: { id: 'kailen', to: [0, 0, 4], dur: 1800 } },
  { par: true, walk: { id: 'seren', to: [1, 0, 4], dur: 1800 } },
]);
