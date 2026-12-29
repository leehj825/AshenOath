milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read entire large files. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (src/entities/rig/figure.js buildFigure, src/entities/partyLook.js lookForMember), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Problem: the prologue cutscene (src/core/cutscene.js playCutscene + src/story/prologueScene.js) plays on a plain black background. Give it a real backdrop built from code.
1) In playCutscene (read only lines 37-75 and the 'set'/'fx' handlers via Grep) support a new step { backdrop: 'ruinedCity' } that builds a THREE.Group (added to parent, removed and disposed in cleanup) and sets S.scene.background to a dark ember-orange to indigo gradient (CanvasTexture vertical gradient is fine) plus S.scene.fog.
2) 'ruinedCity' contents: a stone rampart floor strip and crenellated wall under the heroes, a row of ruined tower/building silhouettes (boxes/cones, dark) far behind, a few glowing orange window/fire points with a flickering PointLight, a large pale moon sphere, drifting ember particles. Keep it under ~150 meshes, cheap materials.
3) Add { backdrop: 'ruinedCity' } as the first step of PROLOGUE_SCRIPT, and also use it for the reply cutscenes in src/main.js playReplyCutscene (lines ~111-130, read only those) if they start from black.
4) cleanup() must restore the old background/fog and dispose everything. If anything throws, the cutscene must still run without backdrop.
Check with: node tools/check_units.mjs && node tools/smoke_battle.mjs && npx vitest run
If done, append "212a done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
