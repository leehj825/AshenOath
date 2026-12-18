// 전투 중 발화 이벤트 데이터 (권역별, 순수)

const L = (arr) => Object.freeze(arr);
const ev = (id, when, lines, value) =>
  Object.freeze({ id, when, value: value ?? undefined, lines: L(lines) });

export const BATTLE_EVENTS = Object.freeze({
  0: L([
    ev('z0-refugees', 'turn', [
      { speaker: '내레이션', text: '잿더미 사이로, 피난민들의 비명이 들렸다.' },
      { speaker: '피난민', text: '(떨며) 대장님... 제발, 아이를...' },
      { speaker: '알드릭', text: '(등불을 높이 들며) 두려워 마십시오. 불씨가 있습니다.' },
    ], 3),
    ev('z0-ally', 'allyDown', [
      { speaker: '세렌', text: '(눈을 감으며) ...서약은, 약한 이를 두지 않습니다.' },
    ]),
    ev('z0-boss', 'bossHpBelow', [
      { speaker: '피난민', text: '불씨... 불씨가, 꺼지지 않습니까.' },
    ], 0.5),
  ]),
  1: L([
    ev('z1-start', 'start', [
      { speaker: '리라', text: '(조용히) ...가시숲은, 나를 애타게 부른다.' },
    ]),
    ev('z1-turn', 'turn', [
      { speaker: '카엘', text: '가시가, 눈이 찌르는데?' },
      { speaker: '리라', text: '(짧게) ...내 고향이다. 침착해.' },
    ], 2),
    ev('z1-ally', 'allyDown', [
      { speaker: '리라', text: '(입술을 깨물며) ...나는, 여기서 멈추지 않는다.' },
    ]),
  ]),
  2: L([
    ev('z2-start', 'start', [
      { speaker: '미라', text: '여기... 여기가 스승의 기록관이에요!' },
    ]),
    ev('z2-boss', 'bossHpBelow', [
      { speaker: '오르넬의 유령', text: '(푸르게 빛으며) 서약이 먹는 기억은, 불꽃이 삼킨다.' },
      { speaker: '미라', text: '스, 스승! 정말로, 여기 계셨어요!' },
    ], 0.5),
    ev('z2-ally', 'allyDown', [
      { speaker: '미라', text: '(더듬으며) 스승... 우리, 안 되겠어요...' },
    ]),
  ]),
  3: L([
    ev('z3-start', 'start', [
      { speaker: '보린', text: '불씨 요새. 내 고향 대장간이다. 지켜내자!' },
    ]),
    ev('z3-turn', 'turn', [
      { speaker: '알드릭', text: '(검을 든 채) ...스승이시여, 여기십니다.' },
    ], 3),
    ev('z3-boss', 'bossHpBelow', [
      { speaker: '카스파르', text: '(정중히) 알드릭... 나는, 지키려 했을 뿐이다.' },
      { speaker: '알드릭', text: '(검끝을 떨며) 스승... 제발, 그 불꽃을 멈추십시오.' },
    ], 0.5),
  ]),
  4: L([
    ev('z4-start', 'start', [
      { speaker: '세렌', text: '(느긋이) ...왕좌 앞입니다. 서약의 진실을 마주합시다.' },
    ]),
    ev('z4-boss', 'bossHpBelow', [
      { speaker: '하이른', text: '(느리고 위엄 있게) 나는, 모두를 지키려 했다.' },
      { speaker: '세렌', text: '(고개를 숙이며) ...왕이시여.' },
    ], 0.5),
    ev('z4-ally', 'allyDown', [
      { speaker: '알드릭', text: '(검을 다시 들며) 아직은, 포기하지 마십시오.' },
    ]),
  ]),
});

export default BATTLE_EVENTS;
