milestone: M16
check: node -e "import('./src/core/battleView.js').then(m=>{if(!m.createBattleView&&!m.default&&Object.keys(m).length===0)process.exit(1)})" && grep -q 'exitX' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean.

Edit ONLY `src/core/battleView.js` (read lines near createHighlighter/hi and refresh with offset/limit). When state.objective?.type === 'escort', draw a visible exit marker on the tile (exitX, exitY): a thin glowing gold ring or flat gold tile overlay (THREE mesh, MeshBasicMaterial, transparent) placed at the tile's world position using the same tile-to-world helper the highlighter uses, slowly pulsing in update(). Remove it in dispose(). No marker for other objectives. Do not break the existing exports.
