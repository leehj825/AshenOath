// 월드맵 권역·노드 힌트 데이터 (순수 데이터, 텍스트는 한국어)

// 권역별 캡션: 현재 권역의 분위기·스토리 핵심 한 줄
export const ZONE_CAPTIONS = Object.freeze([
  '잿들판 — 안개가 닿기 전에 피난민을 강 건너로 보낸다.',
  '가시숲 — 숲을 가로질러 북쪽 길로 나간다.',
  '가라앉은 지하묘지 — 왕좌로 가는 옛 기록을 찾는다.',
  '불씨 요새 — 깨진 등불을 대장간에서 다시 벼린다.',
  '잿빛 왕좌 — 근원 불꽃 앞에 선다.',
]);

// 무한 회랑 캡션
export const ENDLESS_CAPTION = '무한 회랑 — 주인 잃은 기억들이 만든 끝없는 복도.';

// 노드별 제목·힌트 (권역 인덱스 → [노드0, 노드1, 보스])
const NODES = Object.freeze([
  [
    { title: '불탄 헛간', hint: '헛간에 갇힌 사람들이 있다.' },
    { title: '나루로 가는 길', hint: '수레가 건널 때까지 길목을 지켜라.' },
    { title: '길목의 거인', hint: '북쪽 다리를 거인이 막고 있다.' },
  ],
  [
    { title: '길 잃은 나무꾼', hint: '숲에 남은 사람을 데리고 나가라.' },
    { title: '숲의 심장', hint: '주술사가 가시를 키우고 있다.' },
    { title: '숲의 거인', hint: '숲 출구에 거인이 누워 있다.' },
  ],
  [
    { title: '침수된 회랑', hint: '사령술사가 잠든 자를 깨우고 있다.' },
    { title: '명부의 방', hint: '명부의 방을 지키는 사령술사를 쓰러뜨려라.' },
    { title: '묘지의 문지기', hint: '북쪽 수문을 지키는 자가 있다.' },
  ],
  [
    { title: '타오르는 성벽', hint: '방패병이 성문을 지키고 있다.' },
    { title: '보린의 대장간', hint: '모루가 아직 서 있다.' },
    { title: '잿빛 기사', hint: '옛 기사단장이 북문을 지킨다.' },
  ],
  [
    { title: '잿빛 계단', hint: '왕좌까지 긴 계단이 남았다.' },
    { title: '왕의 그림자', hint: '왕의 마지막 호위가 문 앞에 있다.' },
    { title: '잿빛 군주', hint: '첫 서약자가 불꽃을 지키고 있다.' },
  ],
]);

// 노드 정보 조회. 범위 밖이면 null.
export function getNodeInfo(zoneIndex, nodeIndex) {
  const zone = NODES[zoneIndex];
  if (!zone) return null;
  return zone[nodeIndex] ?? null;
}

// 무한 회랑 노드 정보
export const ENDLESS_INFO = Object.freeze({
  title: '무한 회랑',
  hint: '깊이 내려갈수록 오래된 기억이 나온다.',
});

export default { ZONE_CAPTIONS, ENDLESS_CAPTION, getNodeInfo, ENDLESS_INFO };
