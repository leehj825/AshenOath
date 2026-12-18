milestone: M6
Make the screen usable on small/narrow viewports and touch. Edit `src/core/scene.js` (on window `resize` and `orientationchange` update renderer size, camera aspect and pixel ratio capped at 2) and `src/ui/hud.js` plus the CSS in `index.html` (HUD panels shrink or stack below 700px width; buttons at least 44px tall; no horizontal page scroll). Add `touch-action: none` to the canvas. If you add any math, put it in a pure helper `computeViewport(w, h, dpr)` with a unit test.
Done when `npm test` and `npm run build` pass.
