import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { buildHeightField, MODEL_NODES, MODEL_ENDLESS, ROAD_POINTS, NODE_DIST, pointOnRoad } from '../src/map/worldModelLayout.js';

// GLB에서 첫 메쉬의 정점·인덱스만 읽는다
function readMesh() {
  const buf = readFileSync(new URL('../src/assets/world_island.glb', import.meta.url));
  const jsonLen = buf.readUInt32LE(12);
  const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString());
  const bin = 20 + jsonLen + 8;
  const read = (i, Type, width) => {
    const acc = gltf.accessors[i];
    const view = gltf.bufferViews[acc.bufferView];
    const start = bin + (view.byteOffset ?? 0) + (acc.byteOffset ?? 0);
    const bytes = buf.subarray(start, start + acc.count * width * Type.BYTES_PER_ELEMENT);
    return new Type(new Uint8Array(bytes).buffer);
  };
  const p = gltf.meshes[0].primitives[0];
  return [read(p.attributes.POSITION, Float32Array, 3), read(p.indices, Uint16Array, 1)];
}

describe('월드 섬 모델 배치', () => {
  const height = buildHeightField(...readMesh());

  it('모든 노드가 섬 위에 있다', () => {
    for (const [x, z] of [...MODEL_NODES.flat(), MODEL_ENDLESS]) expect(height(x, z)).not.toBeNull();
  });

  it('노드끼리 겹치지 않는다', () => {
    const all = [...MODEL_NODES.flat(), MODEL_ENDLESS];
    for (let i = 0; i < all.length; i++) {
      for (let j = i + 1; j < all.length; j++) expect(Math.hypot(all[i][0] - all[j][0], all[i][1] - all[j][1])).toBeGreaterThan(2);
    }
  });

  it('섬 밖은 지면이 없다', () => {
    expect(height(-23, -23)).toBeNull();
  });

  it('길은 섬 위를 지난다 (다리·해안 틈 제외)', () => {
    let total = 0, off = [];
    for (let d = 0; d <= ROAD_POINTS.at(-1).d; d += 0.4) {
      const p = pointOnRoad(d);
      total += 1;
      if (height(p.x, p.z) === null) off.push([p.x.toFixed(1), p.z.toFixed(1)]);
    }
    expect(off.length / total).toBeLessThan(0.02);
  });

  it('노드 거리는 길을 따라 늘어난다', () => {
    expect(NODE_DIST).toHaveLength(15);
    for (let i = 1; i < 15; i++) expect(NODE_DIST[i]).toBeGreaterThan(NODE_DIST[i - 1]);
  });
});
