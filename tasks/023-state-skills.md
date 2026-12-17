milestone: M3
Edit `src/core/state.js` (short file; read it fully). In `createUnit`, add the field `skills: [...(cls.skills ?? [])]` (a fresh copy of the class skills) to the returned unit object. In `createState`, add `events: []` to the returned object. Change nothing else.
Update `tests/state.test.js`: add tests: `createUnit('m','mage',0,0).skills` equals ['fireball']; mutating it (push 'x') does not change `createUnit('m2','mage',0,0).skills`; `createState(createGrid(2,2), []).events` equals [].
Done when `npm test` passes.
