milestone: M18
check: node tools/accept6.mjs poolFilter && node tools/accept5.mjs jobLogic && node tools/playthrough.mjs 1
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md section "직업 성장 (FFT식)" and "공유 직업 풀".

Edit `src/core/jobs.js` (70 lines, read whole): in availableJobs, when getPool(flags) (from core/jobPool.js) returns an array, base jobs are listed only if they are in that pool; story jobs keep their ownerFlag rule; with no pool (null) behave exactly as before. Also Grep where src/ opens the party screen (partyScreen open call) and where campaign.party is first created/assigned; at those places call ensurePool(campaign) so campaign.flags.jobPool exists whenever the party screen opens or a party campaign starts. Read only the small ranges needed.
