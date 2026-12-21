milestone: M17
check: node tools/accept5.mjs traits
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Create ONLY `src/entities/traits.js` (imports CHARACTERS from ./characters.js). Export frozen `TRAITS` { id, name, desc } for: heir 계승자 (직업 합성을 2번까지 할 수 있다), tough 버티기 (맞을수록 방어가 오른다), mercy 자비 (치유량이 늘어난다), terrain 지형 숙련 (지형 피해를 받지 않는다), plunder 약탈 (전리품 보너스), chantRange 영창 확장 (영창 범위가 늘어난다). Korean name and desc. Export `applyTrait(unit)`: if !unit.charId return; set unit.trait = CHARACTERS[unit.charId].traitId; unit.fusionMax = unit.trait === 'heir' ? 2 : 1; unit.fusions ??= 0.
NOTE: accept check `traits` also imports src/core/party.js (task 190d). It will pass once 190d exists; for now just make sure your file is correct. If the check fails ONLY because core/party.js is missing, that is expected: finish anyway.
