milestone: M11
check: grep -q 'hud-compact' src/ui/hud.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits, keep the diff under 60 lines. All UI text is Korean.

Make the status box small so it does not cover the map. Edit only `src/ui/hud.js` and `index.html`.
- `info` gets class `hud-compact`. First line: `턴 N · 횃불 X/10 · 야영 Y` (add ` · 적 턴` during the enemy phase; drop the separate sight and phase lines).
- Selected unit: at most two lines: `이름 (직업) 체력 a/b 기력 c/d` and `이동 n 공격 n 방어 n` (add ` · 영창 중` if chanting).
- The `[T] 적 위험 범위` hint gets class `hud-hint`.
- In `index.html` under `@media (max-width: 700px)`: `#hud { font-size:11px; padding:4px 6px; }`, `.hud-hint { display:none; }`, `.hud-objective { top:auto !important; bottom:170px; font-size:12px !important; }`, `.hud-actionbar button { min-height:40px !important; padding:4px 8px !important; font-size:13px !important; }`.
