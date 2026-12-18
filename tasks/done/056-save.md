milestone: M5
Create `src/core/save.js` (pure; storage is passed in, never use `localStorage` directly in this file).
Export:
- `SAVE_KEY = 'ashenoath.save.v1'`.
- `saveCampaign(storage, campaign)` -> `storage.setItem(SAVE_KEY, JSON.stringify(campaign))`; returns true. On exception returns false.
- `loadCampaign(storage)` -> parsed object if the stored JSON parses and has numeric `zoneIndex`, `nodeIndex`, `depth`, array `cleared`, boolean `finished`, `endlessUnlocked`, `endless`; otherwise `null` (also null for missing key or invalid JSON).
- `clearSave(storage)` -> `storage.removeItem(SAVE_KEY)`.
Create `tests/save.test.js` with a fake storage object `{ data:{}, getItem(k){ return k in this.data ? this.data[k] : null }, setItem(k,v){ this.data[k]=String(v) }, removeItem(k){ delete this.data[k] } }` and `createCampaign`, `completeNode` from '../src/core/campaign.js': round trip equals the original; load from empty storage is null; invalid JSON is null; JSON missing `cleared` is null; a storage whose setItem throws makes saveCampaign return false; clearSave then load gives null.
Done when `npm test` passes.
