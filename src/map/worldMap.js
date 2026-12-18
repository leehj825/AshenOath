// 5권역 디오라마 노드 맵 & 이동/안개 해제 연출

import * as THREE from 'three';
import { ZONES } from '../entities/zones.js';
import { isNodeAvailable, nodeId } from '../core/campaign.js';

function makeLabelSprite(text) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(0, 0, 256, 64);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 34);
  const texture = new THREE.CanvasTexture(canvas);
  const material = new THREE.SpriteMaterial({ map: texture, transparent: true });
  const sprite = new THREE.Sprite(material);
  sprite.scale.set(4, 1, 1);
  sprite.userData._texture = texture;
  return sprite;
}

function makeNode(zi, ni, type, x, z) {
  const geo = type === 'boss'
    ? new THREE.CylinderGeometry(0.85, 1.0, 0.7, 6)
    : new THREE.CylinderGeometry(0.6, 0.7, 0.4, 8);
  const mat = new THREE.MeshStandardMaterial({ color: 0x55555c, flatShading: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, 0.3, z);
  mesh.userData = { zoneIndex: zi, nodeIndex: ni, baseY: 0.3, type, isBoss: type === 'boss' };
  return mesh;
}

function makeEndlessNode(x, z) {
  const geo = new THREE.OctahedronGeometry(0.8);
  const mat = new THREE.MeshStandardMaterial({ color: 0xb070ff, flatShading: true });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, 0.3, z);
  mesh.userData = { endless: true, baseY: 0.3 };
  return mesh;
}

function makeConnector(from, to) {
  const len = from.distanceTo(to);
  const geo = new THREE.BoxGeometry(0.1, 0.05, len);
  const mat = new THREE.MeshStandardMaterial({ color: 0x888890, flatShading: true });
  const mesh = new THREE.Mesh(geo, mat);
  const mid = new THREE.Vector3().addVectors(from, to).multiplyScalar(0.5);
  mesh.position.copy(mid);
  mesh.lookAt(to);
  mesh.userData._connector = true;
  return mesh;
}

export function createWorldMap(scene) {
  let group = null;
  const nodes = [];
  const disposables = [];
  let time = 0;

  function build(campaign) {
    if (group) {
      scene.remove(group);
      for (const obj of disposables) {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          if (obj.material.map) obj.material.map.dispose();
          obj.material.dispose();
        }
      }
      disposables.length = 0;
      nodes.length = 0;
    }

    group = new THREE.Group();
    group.name = 'worldMapDiorama';

    const baseGeo = new THREE.BoxGeometry(24, 0.4, 9);
    const baseMat = new THREE.MeshStandardMaterial({ color: 0x2a2a30, flatShading: true });
    const base = new THREE.Mesh(baseGeo, baseMat);
    base.position.set(0, -0.2, 0);
    group.add(base);
    disposables.push(base);

    for (let zi = 0; zi < ZONES.length; zi += 1) {
      const zx = -9.6 + zi * 4.8;
      const zoneNodes = [];
      for (let ni = 0; ni < ZONES[zi].nodes.length; ni += 1) {
        const type = ZONES[zi].nodes[ni];
        const nz = -2.4 + ni * 2.4;
        const node = makeNode(zi, ni, type, zx, nz);
        group.add(node);
        nodes.push(node);
        disposables.push(node);
        zoneNodes.push(node);
      }
      for (let i = 1; i < zoneNodes.length; i += 1) {
        const from = zoneNodes[i - 1].position.clone();
        const to = zoneNodes[i].position.clone();
        group.add(makeConnector(from, to));
      }
      if (zi > 0) {
        const prevBoss = nodes.find(n => n.userData.zoneIndex === zi - 1 && n.userData.isBoss);
        const first = nodes.find(n => n.userData.zoneIndex === zi && n.userData.nodeIndex === 0);
        if (prevBoss && first) {
          const from = prevBoss.position.clone();
          const to = first.position.clone();
          group.add(makeConnector(from, to));
        }
      }
      const sprite = makeLabelSprite(ZONES[zi].name);
      sprite.position.set(zx, 1.6, -3.6);
      group.add(sprite);
      disposables.push(sprite);
    }

    for (const node of nodes) {
      const { zoneIndex, nodeIndex, isBoss } = node.userData;
      const id = nodeId(zoneIndex, nodeIndex);
      let color;
      if (campaign.cleared.includes(id)) {
        color = 0x4f7a3a;
      } else if (isNodeAvailable(campaign, zoneIndex, nodeIndex)) {
        color = 0xffd84a;
      } else if (isBoss) {
        color = 0x703030;
      } else {
        color = 0x55555c;
      }
      node.material.color.setHex(color);
    }

    if (campaign.endlessUnlocked || campaign.endless) {
      const endlessNode = makeEndlessNode(12.5, 0);
      group.add(endlessNode);
      nodes.push(endlessNode);
      disposables.push(endlessNode);
      const endlessSprite = makeLabelSprite('무한 회랑');
      endlessSprite.position.set(12.5, 1.6, -3.6);
      group.add(endlessSprite);
      disposables.push(endlessSprite);
    }

    scene.add(group);
  }

  function show(campaign, camera) {
    build(campaign);
    if (camera) {
      camera.position.set(0, 13, 11);
      camera.lookAt(0, 0, 0);
    }
  }

  function hide() {
    if (group) scene.remove(group);
  }

  function pick(raycaster) {
    if (!group) return null;
    const intersects = raycaster.intersectObjects(group.children, true);
    for (const hit of intersects) {
      if (hit.object.userData && (hit.object.userData.zoneIndex !== undefined || hit.object.userData.endless)) {
        return hit.object.userData;
      }
    }
    return null;
  }

  function update(dt) {
    time += dt;
    for (const node of nodes) {
      if (node.userData.available || node.userData.endless) {
        node.position.y = node.userData.baseY + Math.sin(time * 2.0) * 0.15;
      }
    }
  }

  function dispose() {
    hide();
    for (const obj of disposables) {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (obj.material.map) obj.material.map.dispose();
        obj.material.dispose();
      }
    }
    disposables.length = 0;
    nodes.length = 0;
  }

  for (const node of nodes) {
    node.userData.available = false;
  }

  const api = { show, hide, pick, update, dispose };

  const _origShow = show;
  api.show = function (campaign, camera) {
    _origShow(campaign, camera);
    for (const node of nodes) {
      const { zoneIndex, nodeIndex, isBoss } = node.userData;
      if (isBoss) continue;
      node.userData.available = isNodeAvailable(campaign, zoneIndex, nodeIndex);
    }
    if (campaign.endlessUnlocked || campaign.endless) {
      const endlessNode = nodes.find(n => n.userData.endless);
      if (endlessNode) endlessNode.userData.available = campaign.endless;
    }
  };

  return api;
}

export default createWorldMap;
