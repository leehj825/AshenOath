// 파티 스토리 대사 (M17): PARTY_EVENTS 각 id별 대사 배열, 순수 데이터
import { PARTY_EVENTS } from '../core/partyFlow.js';

const L = {
  seren_join: [
    { speaker: '내레이션', text: '마을을 나서던 길, 어린 사제가 홀로 서 있었다.' },
    { speaker: '세렌', text: '저는 세렌. 혼자서는 무서워서 못 가요.' },
    { speaker: '브란', text: '괜찮아. 우리 뒤에서 치유만 해주면 돼.' },
    { speaker: '카일런', text: '함께 가요. 위험하면 제가 먼저 막을게요.' },
    { speaker: '세렌', text: '약초와 기도로, 다친 이들을 도울게요.' },
  ],
  borin_join: [
    { speaker: '내레이션', text: '산길에서 무거운 망치 소리가 들려왔다.' },
    { speaker: '보린', text: '거기 꼬마 기사, 머리부터 말려 보자!' },
    { speaker: '보린', text: '머리, 엉망이네. 이렇게 하면 낫지.' },
    { speaker: '카일런', text: '보린님… 머리가… 조금 불편해요.' },
    { speaker: '보린', text: '난 보린. 앞은 내가 막고, 뒤는 너 따라와.' },
  ],
  kael_join: [
    { speaker: '내레이션', text: '그림자 사이에서 낯선 웃음소리가 났다.' },
    { speaker: '카엘', text: '휴, 지갑 한 보따리, 주워 가야지!' },
    { speaker: '카일런', text: '제 지갑이에요! 잠깐만요!' },
    { speaker: '카엘', text: '농담이야, 농담. 제자리에 돌려줄게.' },
    { speaker: '카엘', text: '난 카엘. 돈 얘기 좋아하니, 잘 놀자.' },
  ],
  bran_death: [
    { speaker: '내레이션', text: '적들이 몰려오자 브란이 카일런 앞에 섰다.' },
    { speaker: '브란', text: '하하! 아직 내 방패가 버티고 있잖아!' },
    { speaker: '브란', text: '이 방패, 너에게 맡긴다!' },
    { speaker: '브란', text: '이제 네가 앞에 서라, 꼬마 기사.' },
    { speaker: '카일런', text: '...네. 서 볼게요.' },
  ],
  mira_join: [
    { speaker: '내레이션', text: '가시숲 입구에서 소녀가 헉헉거리며 다가왔다.' },
    { speaker: '미라', text: '제, 저, 피난민들을 호위하다가…!' },
    { speaker: '카일런', text: '괜찮아요? 다친 데는 없어요?' },
    { speaker: '미라', text: '저, 저는 마법사예요! 약한 이들을 돕는…' },
    { speaker: '미라', text: '함께… 가요. 같이요. 같이 가요!' },
  ],
  kael_leave: [
    { speaker: '카엘', text: '이번엔 각자 가야 할 길이 있네.' },
    { speaker: '카일런', text: '카엘… 돌아와 줘. 기다리고 있을게.' },
    { speaker: '카엘', text: '단검 하나는 맡겨둘게. 기념으로.' },
    { speaker: '카엘', text: '다시 만날 때, 밥은 내가 살게.' },
  ],
  hunter_grant: [
    { speaker: '내레이션', text: '잔불 앞에서 낡은 활을 가는 자를 보았다.' },
    { speaker: '사냥꾼', text: '이 불씨를 쫓는 자, 화살 하나는 못 쏠 리 없지.' },
    { speaker: '카일런', text: '군, 화살 하나만은 가르쳐 주게.' },
    { speaker: '사냥꾼', text: '그러면, 우리 식구에 하나 더 붙이는 셈이세.' },
    { speaker: '사냥꾼', text: '궁수의 길, 이제 너들의 몫이니라.' },
  ],
  seren_betray: [
    { speaker: '내레이션', text: '성직자의 표정이 서서히 차갑게 굳었다.' },
    { speaker: '세렌', text: '카일런, 이제 제가 진실을 말하겠습니다.' },
    { speaker: '세렌', text: '불씨는 제가 넘겨야 합니다. 용서해 주세요.' },
    { speaker: '카일런', text: '세렌… 너까지인가요.' },
    { speaker: '내레이션', text: '성직자가 적의 편으로 돌아섰다.' },
  ],
  kael_return: [
    { speaker: '내레이션', text: '그림자에서 낯익은 웃음소리가 다시 울렸다.' },
    { speaker: '카엘', text: '어라, 아직 살아 있네. 잘 지냈어?' },
    { speaker: '카일런', text: '카엘! 돌아와 줘서 정말 고마워요.' },
    { speaker: '카엘', text: '돈 얘기부터 하자. 오랜만인 걸, 밥은 내가.' },
  ],
  seren_slain: [
    { speaker: '카일런', text: '세렌, 여기서 끝이에요.' },
    { speaker: '세렌', text: '그래도… 이 불씨는… 지켜야…' },
    { speaker: '카일런', text: '미안해요. 그래도 멈출 수는 없어요.' },
    { speaker: '내레이션', text: '카일런이 세렌을 쓰러뜨리고 재의 사제가 되었다.' },
  ],
  seren_spared: [
    { speaker: '카일런', text: '세렌, 멈춰요. 아직 돌아올 수 있어요.' },
    { speaker: '세렌', text: '저를… 다시 믿어 주실 수 있나요.' },
    { speaker: '카일런', text: '믿어 보세요. 제가 곁에 있을게요.' },
    { speaker: '세렌', text: '고맙습니다… 돌아오겠습니다.' },
    { speaker: '내레이션', text: '세렌이 돌아와 재의 사제가 되었다.' },
  ],
};

export const PARTY_STORY = {
  ...L,
  ...Object.fromEntries(PARTY_EVENTS.filter((e) => !L[e.id]).map((e) => [e.id, []])),
};

export default PARTY_STORY;
