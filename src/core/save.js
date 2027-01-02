// 캠페인 저장/불러오기 (storage 주입, 순수)

import { dedupeEquipment } from './equipment.js';

export const SAVE_KEY = 'ashenoath.save.v1';
export const CHECKPOINT_KEY = 'ashenoath.checkpoint.v1';

export function saveCampaign(storage, campaign) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(campaign));
    return true;
  } catch {
    return false;
  }
}

export function saveCheckpoint(storage, campaign) {
  try {
    storage.setItem(CHECKPOINT_KEY, JSON.stringify(campaign));
    return true;
  } catch {
    return false;
  }
}

function isValid(c) {
  if (!c || typeof c !== 'object') return false;
  if (typeof c.zoneIndex !== 'number') return false;
  if (typeof c.nodeIndex !== 'number') return false;
  if (typeof c.depth !== 'number') return false;
  if (!Array.isArray(c.cleared)) return false;
  if (typeof c.finished !== 'boolean') return false;
  if (typeof c.endlessUnlocked !== 'boolean') return false;
  if (typeof c.endless !== 'boolean') return false;
  return true;
}

export function loadCampaign(storage) {
  const raw = storage.getItem(SAVE_KEY);
  if (raw == null) return null;
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isValid(parsed)) return null;
  if (!Array.isArray(parsed.inventory)) parsed.inventory = [];
  // 예전 무한 회랑은 아이템을 id 대신 통째로 넣었다
  parsed.inventory = parsed.inventory.map((it) => (typeof it === 'string' ? it : it?.id)).filter(Boolean);
  if (Array.isArray(parsed.roster)) dedupeEquipment(parsed.roster, parsed.inventory);
  if (!Array.isArray(parsed.relics)) parsed.relics = [];
  if (!parsed.bonds || typeof parsed.bonds !== 'object') parsed.bonds = {};
  return parsed;
}

export function clearSave(storage) {
  storage.removeItem(SAVE_KEY);
}
