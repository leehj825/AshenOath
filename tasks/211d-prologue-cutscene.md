milestone: M31
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read the entire file. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies; characters are built from code (THREE primitives via src/entities/rig/figure.js buildFigure and src/entities/partyLook.js lookForMember from task 211a), never image sprites. Keep exported names and data shapes unchanged. Work in small steps and finish within 20 minutes.

Part 4/5: replace the text-only prologue with a real opening cutscene using playCutscene from src/core/cutscene.js (task 211c). Keep PROLOGUE and OATH_CHOICE exports in src/story/prologue.js unchanged (tests use them); add a NEW export PROLOGUE_SCRIPT (cutscene steps) in a new file src/story/prologueScene.js and use it in src/main.js playPrologue (lines ~110-119; read only lines 105-122 using offset/limit; do not read the entire file). Fallback: if the cutscene throws or no WebGL, use the old showDialogue path.
Scene to stage (night, fallen royal city wall, short, about 60-90 seconds, same story and lines as PROLOGUE, lines may be trimmed but stay under 40 chars):
1) fx ashfall (falling ash) and dim red sky; wide camera slowly pushes in on the wall top with burning city glow behind. Narration captions for the first two lines.
2) 카일런 stands alone at the wall edge, shoulders shaking (emote shake), looks back at the city. He asks 브란 (appears walking in from the left, heavy steps, camera cuts to a two-shot). Camera shows close-ups when each speaks. 브란 puts a hand on his head (nod/raise), 카일런 looks up.
3) 세렌 runs in from the right carrying a small glowing lantern (fx ember). The three stand in a triangle. Her oath lines. 카일런 steps forward alone (walk) toward the lantern.
4) The ember moves into his chest: flash fx, he staggers (emote kneel then stand), a few soft white light motes float away from him (the lost memory). His confused line, then 브란 pats him.
5) Ends with the three walking away toward the camera/horizon in a line, then the existing showChoice (OATH_CHOICE) appears over a freeze-frame of the three standing together, and the chosen reply plays as cutscene say steps, then enterWorld.
Check with: node tools/check_units.mjs && npx vitest run
If nothing needs fixing, append "211d verified" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
