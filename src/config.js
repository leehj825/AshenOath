// Global game constants (pure, no imports)
export const CONFIG = Object.freeze({
  TILE: 1,
  unitScale: 0.5,
  HEIGHT_STEP: 0.5,
  camera: Object.freeze({
    fov: 40,
    offset: Object.freeze({ x: 9, y: 11, z: 9 }),
    worldOffset: Object.freeze({ x: 0, y: 13, z: 11 }),
    minZoom: 0.3,
    maxZoom: 4,
    near: 0.5,
    far: 160,
  }),
  portrait: Object.freeze({
    size: 160,
    fov: 32,
    near: 0.1,
    far: 10,
    camDist: 0.9,
    camHeight: 0.12,
    lightPos: Object.freeze({ x: 1.2, y: 2.2, z: 2.5 }),
    lightIntensity: 1.6,
    ambientIntensity: 0.55,
  }),
  tileColors: Object.freeze({
    floor: 0x6b6f5a,
    grass: 0x4f7a3a,
    stone: 0x77777f,
    water: 0x2f5f8f,
    wall: 0x3a3a42,
    forest: 0x2f5f2f,
    ruin: 0x8a8a92,
    brazier: 0xb5521e,
  }),
  terrain: Object.freeze({
    floor: Object.freeze({ def: 0, res: 0, moveCost: 1 }),
    grass: Object.freeze({ def: 0, res: 0, moveCost: 1 }),
    stone: Object.freeze({ def: 0, res: 0, moveCost: 1 }),
    wall: Object.freeze({ def: 0, res: 0, moveCost: 1 }),
    water: Object.freeze({ def: -1, res: 0, moveCost: 2 }),
    forest: Object.freeze({ def: 2, res: 0, moveCost: 1 }),
    ruin: Object.freeze({ def: 1, res: 1, moveCost: 1 }),
    brazier: Object.freeze({ def: 0, res: 0, moveCost: 1 }),
  }),
  shallowWaterOpacity: 0.65,
  heightAdv: Object.freeze({ up: 1.15, down: 0.9, min: 1 }),
  highlight: Object.freeze({
    move: 0x4aa3ff,
    attack: 0xff4a4a,
    select: 0xffd84a,
    chantPlayer: 0xff884a,
    chantEnemy: 0x9b4aff,
    opacity: 0.55,
  }),
  zones: Object.freeze({
    ashfield: Object.freeze({
      sky: 0x1a1a22,
      fog: 0x1a1a22,
      fogDensity: 0.02,
      lightColor: 0xffd9a0,
      lightIntensity: 1.6,
      ambient: 0x404050,
    }),
  }),
  teams: Object.freeze({
    PLAYER: 'player',
    ENEMY: 'enemy',
  }),
  torch: Object.freeze({
    max: 10,
    sightMin: 3,
    sightPerTorch: 0.6,
    campRefill: 4,
  }),
  reinforce: Object.freeze({
    startTurn: 2,
    perTurn: 0.08,
    lowTorchBonus: 0.30,
    lowTorchAt: 3,
    maxChance: 0.6,
    maxTotal: 6,
    classId: 'goblin',
  }),
  camp: Object.freeze({
    perBattle: 2,
    safeDistance: 6,
    healRatio: 0.3,
    riskBonus: 0.2,
  }),
  counter: Object.freeze({
    range: 1,
    damageMult: 0.6,
  }),
  combo: Object.freeze({ flank: 1.3, chant: 1.25 }),
  chantGuard: Object.freeze({ damageMult: 0.5 }),
  facing: Object.freeze({ rear: 1.3, side: 1.15 }),
  attack: Object.freeze({ lunge: 0.25, flash: 0.15, ko: 0.5 }),
  shake: Object.freeze({
    dur: 0.15,
    amount: 0.2,
    threshold: 0.3,
  }),
  campaign: Object.freeze({
    // 권역별 자유 전투 적 레벨 범위, 스토리 전투 권장 레벨(장*3+노드)
    zoneLevels: Object.freeze([[1, 3], [4, 6], [7, 9], [10, 12], [13, 15]].map(Object.freeze)),
    storyLevels: Object.freeze([1, 2, 3, 4, 5, 6, 7, 8, 9, 9, 10, 11, 12, 13, 14]),
    // 보통 난이도에서 스토리 적의 체력·공격력에 더 곱하는 값 (쉬운 모드는 쓰지 않는다)
    storyScale: Object.freeze([1.3, 1.4, 1.6, 1.8, 1.9, 2, 2.15, 2.5, 2.6, 2.1, 2.05, 2.2, 2.9, 3.1, 2.65]),
    encounterChance: 0.3,
    villageScale: 0.85, // 느티말 방어전 적 배율 (storyScale[9]에 곱한다)
    mapW: 16,
    mapH: 16,
    zoneCount: 5,
    nodesPerZone: 3,
    zoneScale: 0.08,
    // Non-boss scale bonus by zoneIndex (zone 5 already in range; bosses untouched)
    normalZoneBonus: Object.freeze([0, 0, 0.45, 0.3, 0]),
    endless: Object.freeze({
      scalePerDepth: 0.45,
      scaleExponent: 0.19,
      deepScalePerDepth: 0.025,
      baseCount: 4,
      maxCount: 10,
      bossEvery: 5,
    }),
    playerStarts: Object.freeze([
      Object.freeze([1, 13]),
      Object.freeze([2, 14]),
      Object.freeze([0, 14]),
      Object.freeze([0, 13]),
      Object.freeze([1, 14]),
      Object.freeze([3, 13]),
    ]),
    enemyArea: Object.freeze({ x0: 11, y0: 0, x1: 15, y1: 4 }),
    spawns: Object.freeze([
      Object.freeze([15, 0]),
      Object.freeze([14, 0]),
      Object.freeze([15, 1]),
      Object.freeze([15, 2]),
    ]),
  }),
  growth: Object.freeze({
    // 다음 레벨까지 필요한 경험치 = base + step × (레벨 - 1)
    base: 50,
    step: 8,
    perTurn: 5,
    perKill: 20,
    victory: 30, // 이기면 살아남은 동료 모두에게
    maxLevel: 20,
    // 자유 전투에서 적보다 이 이상 높으면 경험치를 덜 받는다
    overLevel: 2,
    overLevelRate: 0.25,
    gains: Object.freeze({ maxHp: 6, atk: 2, def: 1, mp: 2, mov: 1 }),
  }),
  boss: Object.freeze({
    ogre: Object.freeze({
      enrageThreshold: 0.5,
      atkMult: 1.3,
      movBonus: 1,
    }),
    ashKnight: Object.freeze({
      everyTurns: 3,
      defBonus: 8,
    }),
    ashLord: Object.freeze({
      thresholds: Object.freeze([0.66, 0.33]),
      recoverRatio: 0.1,
    }),
  }),
  hazard: Object.freeze({ bump: 4, water: 8, brazier: 6, fall: 4 }),
  ai: Object.freeze({ dangerAdjacency: 2 }),
  // 쉬운 모드: 적 체력·공격력·방어 배율과 호위 대상 체력 배율
  easy: Object.freeze({ enemyHp: 0.5, enemyAtk: 0.35, enemyDef: 0.5, escortHp: 2 }),
});

export default CONFIG;
