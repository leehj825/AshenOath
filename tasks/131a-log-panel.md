milestone: M11
check: test -f src/ui/logPanel.js && grep -q 'export function createLogPanel' src/ui/logPanel.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

Create `src/ui/logPanel.js` (DOM only, under 80 lines): `export function createLogPanel(root)` returning `{ update(log) }` where `log` is an array of strings.
- Only the newest entry is shown, as a one-line toast (fixed, centered, `bottom:130px`, pointer-events none) that fades out after 3 seconds. Show it again only when the log length grows.
- A small button `기록` (fixed, `top:96px; right:8px`, pointer-events auto) toggles a scrollable list of all entries (fixed, centered, `max-height:45vh; width:min(92vw,420px); overflow-y:auto; white-space:normal`), newest at the bottom. Hidden by default.
- Append all elements to `root`.
