milestone: M14
check: grep -q 'fx.explosion(' src/core/battleView.js
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. Small targeted edits. All UI text is Korean.

Edit ONLY `src/core/battleView.js`. In refresh, remember each unit's chant {skillId, tx, ty} from the previous refresh. When a living unit's chant disappears and at least one unit was damaged in this refresh, call fx.explosion(tx, ty) at the old target and shake trigger(1). No explosion if the chant was interrupted (nothing damaged).
