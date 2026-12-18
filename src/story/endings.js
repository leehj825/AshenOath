// 최종 선택과 두 엔딩·에필로그 대사 데이터: 불씨를 잇다/끄다, 각자의 결말 (순수)

const L = (lines) => Object.freeze(lines);

export const FINAL_CHOICE = Object.freeze({
  prompt: '불꽃의 심장이, 여섯 명에게 묻는다. 무엇을 택하느냐.',
  options: Object.freeze([
    { id: 'relight', label: '불씨를 잇다 — 알드릭의 모든 기억으로 불꽃을 지핀다' },
    { id: 'extinguish', label: '불꽃을 끄다 — 안개를 끝내고 잃은 기억을 되찾는다' },
  ]),
});

export const ENDING_RELIGHT = L([
  { speaker: '알드릭', text: '(등불을 왕좌 위에 올려놓으며) 내 기억을, 모두 드리겠습니다.' },
  { speaker: '알드릭', text: '누이의 얼굴도, 스승의 가르침도, 이 동료들도.' },
  { speaker: '세렌', text: '알드릭, 그대가 잊으면, 우리는...' },
  { speaker: '알드릭', text: '그대가 잊는 것이, 아니라.' },
  { speaker: '알드릭', text: '내가, 잊는 것뿐입니다.' },
  { speaker: '내레이션', text: '왕좌 위로, 불꽃이 떠올랐다.' },
  { speaker: '내레이션', text: '잿빛 안개가, 서서히 걷혔다.' },
  { speaker: '내레이션', text: '알드릭의 눈이, 맑아졌다가, 비어졌다.' },
  { speaker: '알드릭', text: '(들쭉하더니) ...여러분은, 누구입니까?' },
  { speaker: '보린', text: '하... 이 바보야. 대장간 형제, 보린이다.' },
  { speaker: '리라', text: '(눈시울을 붉히며) ...나는, 리라.' },
  { speaker: '미라', text: '미, 미라요. 함께 온, 동료예요.' },
  { speaker: '카엘', text: '하... 도둑, 카엘이다. 같이 살자.' },
  { speaker: '세렌', text: '(온유하게) ...우리는, 곁을 지킵니다.' },
  { speaker: '내레이션', text: '알드릭은, 아무것도 기억하지 못했다.' },
  { speaker: '내레이션', text: '그러나 여섯 명은, 그대를 잊지 않았다.' },
  { speaker: '알드릭', text: '(웃으며) ...여러분을, 신뢰하겠습니다.' },
  { speaker: '내레이션', text: '불꽃은, 다시 세상을 비췄다.' },
]);

export const ENDING_EXTINGUISH = L([
  { speaker: '세렌', text: '불꽃은, 백성을 가둔 것입니다.' },
  { speaker: '알드릭', text: '그렇습니다. 안개가, 서약의 대가입니다.' },
  { speaker: '보린', text: '됐어! 안개는, 꺼버린다.' },
  { speaker: '리라', text: '(등불을 껐다) ...끝내자.' },
  { speaker: '미라', text: '세렌 씨, 정말로, 되찾을 수 있나요?' },
  { speaker: '세렌', text: '기억은, 모두에게 돌아갑니다.' },
  { speaker: '카엘', text: '하, 나는 뭘 잃었는지 몰랐는데, 드디어 알겠어.' },
  { speaker: '내레이션', text: '불꽃이, 꺼졌다.' },
  { speaker: '내레이션', text: '잿빛 안개가, 한꺼번에 걷혔다.' },
  { speaker: '알드릭', text: '(눈을 감으며) ...누나의 얼굴이, 떠오른다.' },
  { speaker: '보린', text: '첫 망치를, 쥐던 날. 기억난다.' },
  { speaker: '리라', text: '(울먹이며) ...엄마의 노래.' },
  { speaker: '미라', text: '첫 마법을, 썼던 그날.' },
  { speaker: '세렌', text: '서약을, 가르쳐 주신 분.' },
  { speaker: '카엘', text: '아... 나는, 어머니의 얼굴이.' },
  { speaker: '내레이션', text: '기억이, 모두에게 돌아왔다.' },
  { speaker: '내레이션', text: '그러나 불꽃이 없으니, 긴 밤이 올 것이다.' },
  { speaker: '세렌', text: '밤은, 길겠습니다.' },
  { speaker: '알드릭', text: '그러나, 새벽은 옵니다.' },
]);

export const EPILOGUE = Object.freeze({
  relight: L([
    { speaker: '알드릭', text: '누구의 이름도 모른 채, 등불을 지켰다.' },
    { speaker: '보린', text: '대장간을 다시 열고, 형제의 빈 좌석을 두 개 놨다.' },
    { speaker: '리라', text: '가시숲을 지켰고, 남의 노래를 대신 불러 주었다.' },
    { speaker: '미라', text: '오르넬 스승을 찾아나서, 마침내 다시 마법사를 되었다.' },
    { speaker: '세렌', text: '잊혀진 것을 모으는 성직자가 되어, 이름을 다시 짓주었다.' },
    { speaker: '카엘', text: '보물 대신, 여섯 명의 자리를 도둑질하듯 지켰다.' },
  ]),
  extinguish: L([
    { speaker: '알드릭', text: '누이의 이름을 되찾아, 왕궁을 지켰다.' },
    { speaker: '보린', text: '첫 망치를 다시 쥐고, 새벽을 만드는 대장간을 열었다.' },
    { speaker: '리라', text: '엄마의 노래를 불렀고, 가시숲이 피었다.' },
    { speaker: '미라', text: '오르넬을 되찾아, 첫 마법을 다시 썼다.' },
    { speaker: '세렌', text: '서약을 가르친 이를 만나, 진실을 고백했다.' },
    { speaker: '카엘', text: '잃은 것을 찾아, 이번엔 함께 살기로 했다.' },
  ]),
});
