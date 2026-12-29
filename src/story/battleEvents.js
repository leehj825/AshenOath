// 전투 중 발화 이벤트 데이터 (권역별, 순수)

const L = (arr) => Object.freeze(arr);
const ev = (id, when, lines, value) =>
  Object.freeze({ id, when, value: value ?? undefined, lines: L(lines) });

export const BATTLE_EVENTS = Object.freeze({
  0: L([
    ev('z0-refugees', 'turn', [
      { speaker: '피난민', text: '아이... 제발, 살려 주십시오.' },
    ], 3),
    ev('z0-ally', 'allyDown', [
      { speaker: '세렌', text: '서약은, 약한 이를 두지 않습니다.' },
    ]),
    ev('z0-boss', 'bossHpBelow', [
      { speaker: '피난민', text: '불씨가, 꺼지지 않습니까.' },
    ], 0.5),
  ]),
  1: L([
    ev('z1-start', 'start', [
      { speaker: '브란', text: '숲이 깊다. 대열을 흩트리지 마라.' },
    ]),
    ev('z1-turn', 'turn', [
      { speaker: '카엘', text: '가시가, 눈을 찌르는데?' },
    ], 2),
    ev('z1-ally', 'allyDown', [
      { speaker: '카일런', text: '쓰러지지 마요. 제가 갈게요!' },
    ]),
  ]),
  2: L([
    ev('z2-start', 'start', [
      { speaker: '미라', text: '스승의 기록관이에요!' },
    ]),
    ev('z2-boss', 'bossHpBelow', [
      { speaker: '오르넬의 유령', text: '서약이, 기억을 삼킨다.' },
    ], 0.5),
    ev('z2-ally', 'allyDown', [
      { speaker: '미라', text: '스승... 안 되겠어요...' },
    ]),
  ]),
  3: L([
    ev('z3-start', 'start', [
      { speaker: '보린', text: '내 대장간. 지켜내자!' },
    ]),
    ev('z3-turn', 'turn', [
      { speaker: '보린', text: '대장간 문이 저기다! 밀어붙여!' },
    ], 3),
    ev('z3-boss', 'bossHpBelow', [
      { speaker: '카스파르', text: '나는, 지키려 했을 뿐이다.' },
    ], 0.5),
  ]),
  4: L([
    ev('z4-start', 'start', [
      { speaker: '세렌', text: '왕좌 앞입니다. 진실을 마주합시다.' },
    ]),
    ev('z4-boss', 'bossHpBelow', [
      { speaker: '하이른', text: '나는, 모두를 지키려 했다.' },
    ], 0.5),
    ev('z4-ally', 'allyDown', [
      { speaker: '미라', text: '아직 포기하면 안 돼요!' },
    ]),
  ]),
});

export default BATTLE_EVENTS;
