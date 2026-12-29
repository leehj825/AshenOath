milestone: M31
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read the entire file. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (THREE primitives via src/entities/rig/figure.js buildFigure), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Part 4/4: story scenes must show the characters, not only text and buttons. Add a "stage" above the dialogue box.
1) src/ui/dialogue.js showDialogue(lines, onDone) (lines ~77-160). Read only lines 77-231 using offset/limit; do not read the entire file. Add a stage layer (a fixed full-width strip in the lower-middle of the screen, above the text box, pointer-events none) that shows the full-body chibi 3D figures (use renderPortrait style caching from src/ui/portraitRenderer.js, task 211c; add a second export renderFullBody(charId) with a taller camera) of every distinct known speaker in the current dialogue (max 4), left to right in order of first appearance.
2) The current speaker is bright, slightly larger and bounces once when their line starts; the others are dimmed (opacity 0.55, grayscale 40%). 내레이션 lines dim everyone. Characters slide in from the side when the dialogue starts. Unknown speakers (enemies/NPCs/bosses) show no figure.
3) Also show the stage for showChoice (the oath choice after the prologue): the party stands behind the buttons.
4) Everything must clean up in finishSilently (no leaks, no leftover canvases) and be guarded for vitest (no WebGL).
5) In the prologue (src/main.js playPrologue, lines ~110-119) nothing else changes.
Check with: node tools/check_units.mjs && npx vitest run
If nothing needs fixing, append "211d verified" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
