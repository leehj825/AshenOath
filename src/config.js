// Global game constants (pure, no imports)
export const CONFIG = Object.freeze({
  TILE: 1,
  HEIGHT_STEP: 0.5,
  camera: Object.freeze({
    fov: 40,
    offset: Object.freeze({ x: 9, y: 11, z: 9 }),
    worldOffset: Object.freeze({ x: 0, y: 13, z: 11 }),
    minZoom: 0.3,
    maxZoom: 4,
    near: 0.1,
    far: 200,
  }),
  tileColors: Object.freeze({
    floor: 0x6b6f5a,
    grass: 0x4f7a3a,
    stone: 0x77777f,
    water: 0x2f5f8f,
    wall: 0x3a3a42,
  }),
  highlight: Object.freeze({
    move: 0x4aa3ff,
    attack: 0xff4a4a,
    select: 0xffd84a,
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
    startTurn: 3,
    perTurn: 0.08,
    lowTorchBonus: 0.15,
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
  campaign: Object.freeze({
    mapW: 12,
    mapH: 12,
    zoneCount: 5,
    nodesPerZone: 3,
    zoneScale: 0.08,
    endless: Object.freeze({
      scalePerDepth: 0.12,
      baseCount: 4,
      maxCount: 10,
      bossEvery: 5,
    }),
    playerStarts: Object.freeze([
      Object.freeze([1, 9]),
      Object.freeze([2, 10]),
      Object.freeze([0, 10]),
      Object.freeze([0, 9]),
      Object.freeze([1, 10]),
      Object.freeze([3, 9]),
    ]),
    enemyArea: Object.freeze({ x0: 7, y0: 0, x1: 11, y1: 4 }),
    spawns: Object.freeze([
      Object.freeze([11, 0]),
      Object.freeze([10, 0]),
      Object.freeze([11, 1]),
      Object.freeze([11, 2]),
    ]),
  }),
  growth: Object.freeze({
    base: 100,
    perTurn: 5,
    perKill: 20,
    maxLevel: 10,
    gains: Object.freeze({ maxHp: 6, atk: 2, def: 1, mp: 2, mov: 1 }),
  }),
});

export default CONFIG;
