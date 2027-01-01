// 전투 중 발화 이벤트 데이터 (권역별, 순수)

const L = (arr) => Object.freeze(arr);
const ev = (id, when, lines, value) =>
  Object.freeze({ id, when, value: value ?? undefined, lines: L(lines) });

export const BATTLE_EVENTS = Object.freeze({
  0: L([
    ev('z0-turn', 'turn', [
      { speaker: '피난민', text: '기사님, 수레가 아직 덜 빠졌습니다!' },
    ], 3),
    ev('z0-ally', 'allyDown', [
      { speaker: '세렌', text: '제가 갈게요. 앞만 보세요!' },
    ]),
    ev('z0-boss', 'bossHpBelow', [
      { speaker: '오거', text: '아들... 아들이...' },
    ], 0.5),
  ]),
  1: L([
    ev('z1-start', 'start', [
      { speaker: '브란', text: '숲이 깊다. 서로 보이는 거리를 지켜라.' },
    ]),
    ev('z1-turn', 'turn', [
      { speaker: '카엘', text: '가시 조심해. 찔리면 사흘은 가.' },
    ], 2),
    ev('z1-ally', 'allyDown', [
      { speaker: '카일런', text: '일어나요! 제가 막고 있을게요!' },
    ]),
  ]),
  2: L([
    ev('z2-start', 'start', [
      { speaker: '미라', text: '물이 차요. 스승님, 이런 데서 이레를...' },
    ]),
    ev('z2-boss', 'bossHpBelow', [
      { speaker: '오거', text: '돌아가라... 아직... 늦지 않았다...' },
    ], 0.5),
    ev('z2-ally', 'allyDown', [
      { speaker: '미라', text: '안 돼요, 눈 감지 마세요!' },
    ]),
  ]),
  3: L([
    ev('z3-start', 'start', [
      { speaker: '보린', text: '내 집이다. 발밑 조심하고, 밀어붙여!' },
    ]),
    ev('z3-turn', 'turn', [
      { speaker: '보린', text: '모루가 저기다! 조금만 더!' },
    ], 3),
    ev('z3-boss', 'bossHpBelow', [
      { speaker: '카스파르', text: '문을... 지켜라... 누가 명령했더라...' },
    ], 0.5),
  ]),
  4: L([
    ev('z4-start', 'start', [
      { speaker: '미라', text: '여기서 멈추면 아무것도 못 봐요. 가요!' },
    ]),
    ev('z4-boss', 'bossHpBelow', [
      { speaker: '하이른', text: '끄지 마라... 아이들이 얼어 죽는다...' },
    ], 0.5),
    ev('z4-ally', 'allyDown', [
      { speaker: '보린', text: '일어나, 이놈아! 밥 한 끼 남았다!' },
    ]),
  ]),
});

export default BATTLE_EVENTS;
