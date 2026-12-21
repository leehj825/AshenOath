milestone: M17
check: node tools/accept5.mjs jobs
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Create ONLY `src/entities/jobs.js` (pure data, no imports). Export `JOB_LEVELS = Object.freeze([3, 5, 8])` and frozen `JOBS`. Each job: { id, name, classId, tier, delta, skill, recipe, ownerFlag } (delta {} when none, skill/recipe/ownerFlag null when none). classId must be an existing player class in src/entities/classes.js (warrior, dwarf, archer, mage, cleric, rogue); skill must be an id in src/entities/skills.js.
base (tier 'base', delta {}, skill null): warrior 전사/warrior, guardian 수호자/dwarf, archer 궁수/archer, mage 마법사/mage, cleric 성직자/cleric, rogue 도적/rogue.
story (tier 'story'): oathguard 맹세의 수호자, dwarf, delta {def:3,res:2,maxHp:6}, skill guardStrike, ownerFlag 'oathguard_owner'; ashpriest 재의 사제, cleric, delta {mag:3,res:2,maxMp:6}, skill darkBolt, ownerFlag 'ashpriest_owner'.
hybrid (tier 'hybrid', ownerFlag null, recipe = two base job ids): swordmage 마검사 warrior [warrior,mage] {mag:4,maxMp:8} runeBolt; poisonhealer 독 치유사 cleric [cleric,rogue] {atk:3,mov:1} darkBolt; shadowarcher 그림자 사수 archer [archer,rogue] {atk:4,mov:1} sharpShot; paladin 성기사 dwarf [guardian,cleric] {def:3,res:3,maxHp:6} holyStrike; spellsniper 주문 저격수 mage [mage,archer] {mag:3,rangeMax:1} meteor.
