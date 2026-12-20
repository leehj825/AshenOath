// 로우폴리 타일 메쉬 빌더/디스포저 (three 렌더, 타일 텍스처 적용)
import * as THREE from 'three';
import { CONFIG } from '../config.js';
import { tileToWorld } from './grid.js';
import grassUrl from '../assets/textures/grass.png';
import floorUrl from '../assets/textures/floor.png';
import stoneUrl from '../assets/textures/stone.png';
import waterUrl from '../assets/textures/water.png';
import wallUrl from '../assets/textures/wall.png';

export function tileTopY(tile) {
  return tile.h * CONFIG.HEIGHT_STEP + CONFIG.HEIGHT_STEP;
}

// canonical texture URL per tile type
const TEX_URL = { grass: grassUrl, floor: floorUrl, stone: stoneUrl, water: waterUrl, wall: wallUrl };

// brightness/rotation variants so repetition is less visible (deterministic pick)
const VARIANTS = [
  { bright: 1.18, rot: 0 },
  { bright: 1.34, rot: Math.PI / 2 },
  { bright: 1.06, rot: Math.PI },
];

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
    color: new THREE.Color(spec.bright, spec.bright, spec.bright),
    flatShading: true,
    transparent: type === 'water',
    opacity: type === 'water' ? CONFIG.shallowWaterOpacity : 1,
  });
  const side = new THREE.MeshStandardMaterial({
    map: sideTex,
    color: new THREE.Color(spec.bright * 0.88, spec.bright * 0.88, spec.bright * 0.88),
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
    }
  }

  group.userData.disposables = [...geometries, ...disposables];
  return group;
}

export function disposeMap(group) {
  const disposables = group?.userData?.disposables;
  if (!disposables) return;
  for (const item of disposables) item.dispose();
}
