// 월드맵 권역·노드 힌트 데이터 (순수 데이터, 텍스트는 한국어)

// 권역별 캡션: 현재 권역의 분위기·스토리 핵심 한 줄
export const ZONE_CAPTIONS = Object.freeze([
  '잿들판 — 불탄 농가 사이를 지나, 피난민을 구한다.',
  '가시숲 — 어둠 속 빛나는 가시를 피해 숲의 심장으로.',
  '가라앉은 지하묘지 — 무덤 사이를 걷고, 잠든 자를 깨우지 마라.',
  '불씨 요새 — 마지막 불꽃을 지키는 성벽을 뚫는다.',
  '잿빛 왕좌 — 왕의 이름이 새겨진 자리에 선다.',
]);

// 무한 회랑 캡션
export const ENDLESS_CAPTION = '무한 회랑 — 끝없이 이어지는 유적과 보스들.';

// 노드별 제목·힌트 (권역 인덱스 → [노드0, 노드1, 보스])
const NODES = Object.freeze([
  [
    { title: '잿더미 길', hint: '가시 없는 길은 짧지만 위험하다.' },
    { title: '피난민', hint: '약자를 돕는 서약의 시험.' },
    { title: '오거', hint: '그는 싸우고 싶지 않다.' },
  ],
  [
    { title: '잿빛 사당', hint: '속삭임을 따라가면 가시가 돋는다.' },
    { title: '숲의 심장', hint: '빛나는 심장을 보호하는 가시.' },
    { title: '가시 여왕', hint: '숲을 지배하는 존재.' },
  ],
  [
    { title: '침수된 복도', hint: '물속을 걸을수록 시야가 흐려진다.' },
    { title: '자장 곡', hint: '잠든 자를 깨우지 마라.' },
    { title: '묘지의 지킴이', hint: '죽음의 수호자.' },
  ],
  [
    { title: '타오르는 성벽', hint: '불씨를 지키는 병사들.' },
    { title: '마지막 보일러', hint: '불을 유지하는 한 성은 지킨다.' },
    { title: '불씨 수호자', hint: '끝까지 불을 지키는 자.' },
  ],
  [
    { title: '잿빛 계단', hint: '왕좌로 향하는 긴 오르막.' },
    { title: '왕의 그림자', hint: '왕의 이름이 새겨진 그림자.' },
    { title: '잿빛 왕', hint: '모든 서약의 정점.' },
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
  hint: '끝없이 이어지는 유적과 보스. 깊이를 시험하라.',
});

export default { ZONE_CAPTIONS, ENDLESS_CAPTION, getNodeInfo, ENDLESS_INFO };
