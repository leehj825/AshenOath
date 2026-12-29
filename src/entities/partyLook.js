// 파티원 look에 캐릭터 외형 색을 합친다 (PURE, three 비의존)
import { LOOKS } from './rig/looks.js';
import { CHARACTERS } from './characters.js';
import { JOBS } from './jobs.js';

function classIdFor(member) {
  if (member?.classId) return member.classId;
  if (member?.jobId) return JOBS[member.jobId]?.classId;
  return JOBS[CHARACTERS[member?.charId]?.startJob]?.classId;
}

// 파티원({charId, jobId} 등)의 LOOKS를 CHARACTERS[charId].appearance 색으로 합친 look을 반환한다.
// 못 찾으면 null. unitMesh.createUnitMesh와 worldMap.buildParty가 공유한다.
export function lookForMember(member) {
  const look = LOOKS[classIdFor(member)];
  if (!look) return null;
  const ap = member?.charId ? CHARACTERS[member.charId]?.appearance : null;
  if (!ap) return look;
  return {
    ...look,
    colours: {
      ...look.colours,
      skin: ap.skin,
      hair: ap.hair,
      body: ap.accent,
      ...(look.colours.robe !== undefined ? { robe: ap.accent } : {}),
    },
  };
}
