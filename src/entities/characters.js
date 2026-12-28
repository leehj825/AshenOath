// 6인 파티 캐릭터 데이터 (M17): 순수 데이터, import 없음
export const PROTAGONIST = 'kailen';

export const CHARACTERS = Object.freeze({
  kailen: { id: 'kailen', name: '카일런', role: '견습 기사', traitId: 'heir', joinZone: 0, startJob: 'warrior', appearance: { skin: 0xe0b894, hair: 0x4a3020, accent: 0xc0392b, scale: 1.0 } },
  bran: { id: 'bran', name: '브란', role: '노기사 멘토', traitId: 'tough', joinZone: 0, startJob: 'warrior', appearance: { skin: 0xd8a880, hair: 0xb8b8b8, accent: 0x7f8c8d, scale: 1.08 } },
  seren: { id: 'seren', name: '세렌', role: '성직자', traitId: 'mercy', joinZone: 0, startJob: 'cleric', appearance: { skin: 0xf0d0b8, hair: 0xf2e6c8, accent: 0xf1c40f, scale: 0.95 } },
  borin: { id: 'borin', name: '보린', role: '드워프 방패', traitId: 'terrain', joinZone: 1, startJob: 'guardian', appearance: { skin: 0xc89070, hair: 0x8a4a1a, accent: 0x2e86c1, scale: 0.88 } },
  kael: { id: 'kael', name: '카엘', role: '떠돌이 도적', traitId: 'plunder', joinZone: 1, startJob: 'rogue', appearance: { skin: 0xb88860, hair: 0x1c1c24, accent: 0x27ae60, scale: 0.97 } },
  mira: { id: 'mira', name: '미라', role: '마법사', traitId: 'chantRange', joinZone: 2, startJob: 'mage', appearance: { skin: 0xf2d8c4, hair: 0x7b3fa0, accent: 0x8e44ad, scale: 0.93 } },
});
