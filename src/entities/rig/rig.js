// 캐릭터 15관절 리그: 부모를 먼저. 모든 캐릭터가 이 관절에 바인딩되어 src/core/mocap.js 클립을 그대로 따른다.
export const BONES = ['hips', 'torso', 'head', 'hipL', 'kneeL', 'ankL', 'hipR', 'kneeR', 'ankR', 'shL', 'elL', 'wrL', 'shR', 'elR', 'wrR'];

export const PARENT = {
  torso: 'hips', head: 'torso', hipL: 'hips', kneeL: 'hipL', ankL: 'kneeL', hipR: 'hips', kneeR: 'hipR', ankR: 'kneeR',
  shL: 'torso', elL: 'shL', wrL: 'elL', shR: 'torso', elR: 'shR', wrR: 'elR',
};
