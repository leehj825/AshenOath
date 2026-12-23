// 로우폴리 타일 메쉬 빌더/디스포저 (three 렌더, 타일 텍스처 적용)
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { tileToWorld } from './grid.js';
import grassUrl from '../assets/textures/grass.png';
import floorUrl from '../assets/textures/floor.png';
import stoneUrl from '../assets/textures/stone.png';
import waterUrl from '../assets/textures/water.png';
import wallUrl from '../assets/textures/wall.png';

export const MAP_EPS = 0.015;

export function tileTopY(tile) {
  return tile.h * CONFIG.HEIGHT_STEP + CONFIG.HEIGHT_STEP;
}

// canonical texture URL per tile type
const TEX_URL = { grass: grassUrl, floor: floorUrl, stone: stoneUrl, water: waterUrl, wall: wallUrl };

// brightness/rotation variants so repetition is less visible (deterministic pick)
// 6 variants: first 3 neutral, next 3 add small hue/sat shifts to break up the grid
const VARIANTS = [
  { bright: 1.18, rot: 0, hue: 0 },
  { bright: 1.34, rot: Math.PI / 2, hue: 0 },
  { bright: 1.06, rot: Math.PI, hue: 0 },
  { bright: 1.24, rot: Math.PI / 3, hue: 0.03 },
  { bright: 1.10, rot: Math.PI / 4, hue: -0.04 },
  { bright: 1.30, rot: 5 * Math.PI / 6, hue: 0.05 },
];

// small hue/saturation shift layered onto the grayscale variant colour
function variantColor(spec) {
  const c = new THREE.Color(spec.bright, spec.bright, spec.bright);
  if (spec.hue) c.offsetHSL(spec.hue, 0.05, 0);
  return c;
}

let baseTex = null; // module-level cached base textures (loaded once, guarded for node)

function loadBaseTextures() {
  if (baseTex) return baseTex;
  baseTex = {};
  if (typeof document === 'undefined' || typeof Image === 'undefined') return baseTex; // node
  const loader = new THREE.TextureLoader();
  for (const key of Object.keys(TEX_URL)) {
    const t = loader.load(TEX_URL[key]);
    t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.NearestFilter;
    baseTex[key] = t;
  }
  baseTex.forest = baseTex.grass; // forest->grass, ruin->stone
  baseTex.ruin = baseTex.stone;
  return baseTex;
}

function rotTex(base, rot, disposables) {
  if (!base) return null;
  const t = base.clone();
  t.rotation = rot;
  t.center.set(0.5, 0.5);
  t.needsUpdate = true;
  disposables.push(t);
  return t;
}

// builds the 6-material array for a BoxGeometry (top=type tex, sides/bottom=wall)
function buildMatArray(type, variant, tex, disposables) {
  const spec = VARIANTS[variant % VARIANTS.length];
  const topTex = rotTex(tex?.[type], spec.rot, disposables);
  const sideTex = rotTex(tex?.wall, spec.rot, disposables);
  const top = new THREE.MeshStandardMaterial({
    map: topTex,
    color: variantColor(spec),
    flatShading: true,
    transparent: type === 'water',
    opacity: type === 'water' ? CONFIG.shallowWaterOpacity : 1,
  });
  const side = new THREE.MeshStandardMaterial({
    map: sideTex,
    color: variantColor(spec).multiplyScalar(0.88),
    flatShading: true,
  });
  disposables.push(top, side);
  return [side, side, top, side, side, side];
}

export function buildMap(grid) {
  const group = new THREE.Group();
  const geoCache = new Map();
  const matCache = new Map();
  const geometries = [];
  const disposables = [];
  const tex = loadBaseTextures();

  // shared brazier bowl (dark cylinder) + flame cone (orange emissive), reused per tile
  const bowlGeo = new THREE.CylinderGeometry(CONFIG.TILE * 0.18, CONFIG.TILE * 0.13, CONFIG.HEIGHT_STEP * 0.25, 6);
  const bowlMat = new THREE.MeshStandardMaterial({ color: CONFIG.tileColors.wall, flatShading: true });
  const flameGeo = new THREE.ConeGeometry(CONFIG.TILE * 0.14, CONFIG.HEIGHT_STEP * 0.6, 6);
  const flameMat = new THREE.MeshStandardMaterial({ color: CONFIG.tileColors.brazier, emissive: CONFIG.tileColors.brazier, emissiveIntensity: 1.4, flatShading: true });
  geometries.push(bowlGeo, flameGeo);
  disposables.push(bowlMat, flameMat);

  // shared thin top-edge rim for raised tiles / walls, and a translucent water top plate
  const T = CONFIG.TILE;
  const rimThick = 0.08;
  const trimGeo = new THREE.BoxGeometry(T * 1.0, rimThick, T * 1.0);
  const trimMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(CONFIG.tileColors.wall).multiplyScalar(0.55), flatShading: true });
  geometries.push(trimGeo);
  disposables.push(trimMat);

  const waterPlateGeo = new THREE.BoxGeometry(T * 0.9, 0.02, T * 0.9);
  const waterPlateMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(CONFIG.tileColors.water).multiplyScalar(0.85),
    flatShading: true,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
  });
  geometries.push(waterPlateGeo);
  disposables.push(waterPlateMat);

  let trimAdded = false;
  for (let y = 0; y < grid.h; y++) {
    for (let x = 0; x < grid.w; x++) {
      const tile = grid.tiles[y * grid.w + x];
      const boxH = Math.max(0.2, (tile.h + 1) * CONFIG.HEIGHT_STEP);

      let geo = geoCache.get(boxH);
      if (!geo) {
        geo = new THREE.BoxGeometry(CONFIG.TILE * 0.98, boxH, CONFIG.TILE * 0.98);
        geoCache.set(boxH, geo);
        geometries.push(geo);
      }

      const variant = (x * 3 + y * 5) % VARIANTS.length;
      const matKey = tile.type + '#' + variant;
      let mat = matCache.get(matKey);
      if (!mat) {
        mat = buildMatArray(tile.type, variant, tex, disposables);
        matCache.set(matKey, mat);
      }

      const mesh = new THREE.Mesh(geo, mat);
      const p = tileToWorld(x, y, tile.h);
      const top = tileTopY(tile);
      mesh.position.set(p.x, top - boxH / 2, p.z);
      mesh.userData = { tileX: x, tileY: y };
      group.add(mesh);

      if (tile.type === 'brazier') {
        const bowl = new THREE.Mesh(bowlGeo, bowlMat);
        bowl.position.set(p.x, top + CONFIG.HEIGHT_STEP * 0.12, p.z);
        group.add(bowl);
        const flame = new THREE.Mesh(flameGeo, flameMat);
        flame.position.set(p.x, top + CONFIG.HEIGHT_STEP * 0.4, p.z);
        group.add(flame);
      }

      // raised tiles (h>=1) and walls get a thin darker top-edge rim
      if (tile.h >= 1 || tile.type === 'wall') {
        const trim = new THREE.Mesh(trimGeo, trimMat);
        trim.position.set(p.x, top - rimThick / 2 - MAP_EPS, p.z);
        if (!trimAdded) { trim.name = 'tileTrim'; trimAdded = true; }
        group.add(trim);
      }

      // water tiles get a thin translucent top plate sitting slightly below the top
      if (tile.type === 'water') {
        const plate = new THREE.Mesh(waterPlateGeo, waterPlateMat);
        plate.position.set(p.x, top + 0.012, p.z);
        group.add(plate);
      }
    }
  }

  // floating diorama: dark base slab + stepped rock skirt under the whole map
  const mapW = grid.w * T;
  const mapD = grid.h * T;
  const cx = mapW / 2;
  const cz = mapD / 2;
  const overhang = 0.6;
  const baseThick = 1.2;

  function addSlab(name, w, h, d, color, y, parent) {
    const key = `${name}:${w.toFixed(3)}:${h}:${d.toFixed(3)}`;
    let geo = geoCache.get(key);
    if (!geo) { geo = new THREE.BoxGeometry(w, h, d); geoCache.set(key, geo); geometries.push(geo); }
    const mat = new THREE.MeshStandardMaterial({ color, flatShading: true });
    disposables.push(mat);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = name;
    mesh.position.set(cx, y, cz);
    parent.add(mesh);
    return mesh;
  }

  addSlab('mapBase', mapW + overhang * 2, baseThick, mapD + overhang * 2,
    new THREE.Color(CONFIG.tileColors.wall).multiplyScalar(0.8), -baseThick / 2, group);

  const skirt = new THREE.Group();
  skirt.name = 'mapSkirt';
  const skirtLevels = [
    { scale: 0.84, thick: 0.5, shade: 0.7 },
    { scale: 0.62, thick: 0.6, shade: 0.55 },
    { scale: 0.4, thick: 0.7, shade: 0.4 },
  ];
  let topY = -baseThick;
  for (const lvl of skirtLevels) {
    const color = new THREE.Color(CONFIG.tileColors.wall).multiplyScalar(lvl.shade);
    addSlab(`skirt-${lvl.scale}`, mapW * lvl.scale, lvl.thick, mapD * lvl.scale, color, topY - lvl.thick / 2, skirt);
    topY -= lvl.thick;
  }
  group.add(skirt);

  group.userData.disposables = [...geometries, ...disposables];
  return group;
}

export function disposeMap(group) {
  const disposables = group?.userData?.disposables;
  if (!disposables) return;
  for (const item of disposables) item.dispose();
}
