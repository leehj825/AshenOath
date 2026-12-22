// 파티 스토리 대사 (M17): PARTY_EVENTS 각 id별 대사 배열, 순수 데이터
import { PARTY_EVENTS } from '../core/partyFlow.js';

const L = {
  seren_join: [
    { speaker: '내레이션', text: '잿더미 사이로 중상한 이가 쓰러졌다.' },
    { speaker: '세렌', text: '살려 주세요. 저는 약초를 아는데…' },
    { speaker: '카일런', text: '그대 같은 이는 필요하니 함께 가세.' },
    { speaker: '세렌', text: '고마…합니다. 하지만 이 불씨를…' },
    { speaker: '세렌', text: '이 불꽃을 바라보며 오래 멈추었다.' },
  ],
  borin_join: [
    { speaker: '내레이션', text: '산길에서 무거운 발소리가 다가왔다.' },
    { speaker: '보린', text: '드워프 보린이 두꺼운 방패를 들고 나타났다.' },
    { speaker: '보린', text: '길은 위험하니, 뒤에 서게나.' },
    { speaker: '카엘', text: '방패는 무겁지만 나는 짐꾼으로 따르세.' },
    { speaker: '카일런', text: '좋소, 방패와 약초, 두 명이나 더 늘었다.' },
  ],
  kael_join: [
    { speaker: '내레이션', text: '그림자에서 한 사내가 웃으며 걸어왔다.' },
    { speaker: '카엘', text: '도적이라 부르기엔 좀 과하오, 나는 카엘이오.' },
    { speaker: '카일런', text: '약삭빠르게 훅 끼치는 자라니.' },
    { speaker: '카엘', text: '함께 가면 재밌겠소, 제법.' },
  ],
  bran_death: [
    { speaker: '브란', text: '자네가 가면 내가 이 길을 막겠소.' },
    { speaker: '브란', text: '적을 맞받아, 후속을 지켜!' },
    { speaker: '브란', text: '이 방패는 자네에게 맡기세.' },
    { speaker: '카일런', text: '브란…!' },
    { speaker: '내레이션', text: '맹세의 수호자가 카일런의 손에 전해졌다.' },
  ],
  mira_join: [
    { speaker: '미라', text: '피난민들을 호위하던 중, 여기까지 왔소.' },
    { speaker: '카일런', text: '그대는… 마법을 쓰는구나.' },
    { speaker: '미라', text: '약한 이를 지키는 것은 내 일이라네.' },
    { speaker: '미라', text: '함께 가겠소.' },
  ],
  kael_leave: [
    { speaker: '카엘', text: '이쯤에서 갈 길을 가겠소.' },
    { speaker: '카엘', text: '단검 하나는 남겨두세, 기념으로.' },
    { speaker: '카일런', text: '다시 만날 날이 있으면…' },
    { speaker: '카엘', text: '그 날을 기대하세.' },
  ],
  hunter_grant: [
    { speaker: '내레이션', text: '잔불 앞에서 낡은 활을 가는 자를 보았다.' },
    { speaker: '사냥꾼', text: '이 불씨를 쫓는 자, 화살 하나는 못 쏠 리 없지.' },
    { speaker: '카일런', text: '군, 화살 하나만은 가르쳐 주게.' },
    { speaker: '사냥꾼', text: '그러면, 우리 식구에 하나 더 붙이는 셈이세.' },
    { speaker: '사냥꾼', text: '궁수의 길, 이제 너들의 몫이니라.' },
  ],
  seren_betray: [
    { speaker: '세렌', text: '이제 진실이라 하겠소.' },
    { speaker: '세렌', text: '불씨를 넘기기로 했습니다. 그게 제 길이라.' },
    { speaker: '카일런', text: '세렌… 너까지인가.' },
    { speaker: '세렌', text: '더 이상 동료가 아님을 알라.' },
    { speaker: '내레이션', text: '성직자가 적으로 돌아섰다.' },
  ],
  kael_return: [
    { speaker: '내레이션', text: '그림자에서 낯익은 웃음이 다시 떴다.' },
    { speaker: '카엘', text: '다시 왔소, 카엘이.' },
    { speaker: '카엘', text: '도적의 길을 이어온 나도, 이제 카일런 편이라 하세.' },
    { speaker: '카일런', text: '돌아와 줘서 고맙소.' },
  ],
  seren_slain: [
    { speaker: '카일런', text: '세렌, 여기서 끝내세.' },
    { speaker: '세렌', text: '그래도… 이 불씨는…' },
    { speaker: '카일런', text: '쓰러져도 너의 재를 내가 받겠소.' },
    { speaker: '내레이션', text: '카일런이 세렌을 쓰러뜨리고, 재의 사제가 되었다.' },
  ],
  seren_spared: [
    { speaker: '카일런', text: '세렌, 멈추게. 되돌아올 수 있소.' },
    { speaker: '세렌', text: '내가… 다시 믿어도 되는가.' },
    { speaker: '카일런', text: '믿어 보세. 내가 함께 하겠소.' },
    { speaker: '세렌', text: '무릎 꿇어, 돌아오겠소.' },
    { speaker: '내레이션', text: '세렌이 돌아와 재의 사제가 되었다.' },
  ],
};

export const PARTY_STORY = {
  ...L,
  ...Object.fromEntries(PARTY_EVENTS.filter((e) => !L[e.id]).map((e) => [e.id, []])),
};

export default PARTY_STORY;
