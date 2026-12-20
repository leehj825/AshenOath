milestone: M13
check: grep -q 'export function showLootChoice' src/ui/rewardScreen.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Create ONLY `src/ui/rewardScreen.js` (DOM). `export function showLootChoice(ids, onPick)`: full screen dark overlay titled '전리품 하나를 고르세요', one large button per id showing the item's name and effect (look up the item in `ITEMS` from '../entities/items.js'; read that file's fields first). Clicking removes the overlay and calls `onPick(id)`. Buttons wrap on small screens, min-height 44px.
