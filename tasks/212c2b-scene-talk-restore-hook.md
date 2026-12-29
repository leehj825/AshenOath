milestone: M32
check: npx vitest run
Do NOT write new tests; existing tests must pass. NEVER read src/data/clips.js. Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies. Keep exported names and data shapes unchanged. Touch ONLY the files named below and finish within 10 minutes. Do NOT read whole files: use Read with offset/limit on the exact line ranges given (Grep first to confirm line numbers, they may drift by a few lines). Do not explore other files. If node tools/smoke_battle.mjs is run and prints "smoke ok" but a "full playthrough FAIL", ignore it and finish.

File: src/ui/sceneTalk.js ONLY (109 lines). Read only lines 55-109 (showSceneTalk body, finish, showLine). Do not edit COLORS or reformat unrelated lines.

Goal: let the caller restore the camera when the talk ends.
1) Next to the existing hooks.findMesh / hooks.focus reads, add: const restore = typeof hooks.restore === 'function' ? hooks.restore : null;
2) In showLine, call hooks.begin once before the first focus (only when a mesh was found and it has not been called yet): const begin = typeof hooks.begin === 'function' ? hooks.begin : null; guard with a local boolean so it runs once per talk.
3) In finish(), after stopHop() and before done(), call restore inside try/catch only if begin was called.
4) Narration lines (no mesh) must still not move the camera. Everything stays optional; with no hooks the behaviour is unchanged.
Check with: npx vitest run && npm run build
When done, append "212c2b done" to AUDIT_LOG.md (NEVER DEV_STATUS.md).
