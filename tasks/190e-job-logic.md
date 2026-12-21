milestone: M17
check: node tools/accept5.mjs jobLogic
Do NOT write new tests; existing tests must pass (you may adjust old assertions that name the old cast only if they now fail). Grep first and Read only the ranges you need. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. Design reference: CHARACTER_PLAN.md (short).

Create ONLY `src/core/jobs.js` (imports JOBS, JOB_LEVELS from ../entities/jobs.js and getClass from ../entities/classes.js). Export:
- `availableJobs(unit, flags)`: ids of tier 'base' jobs not in unit.lost, plus tier 'story' jobs whose ownerFlag value in flags (may be undefined => treat as {}) equals unit.charId and not in unit.lost. Never hybrid.
- `jobChoicePending(unit)`: true when the count of JOB_LEVELS <= unit.level is greater than unit.jobLog.length.
- `setJobDirect(unit, jobId)`: re-base the unit onto the job with NO validation. old = JOBS[unit.jobId], new = JOBS[jobId], oc = getClass(old.classId), nc = getClass(new.classId). For each numeric key in [maxHp,maxMp,atk,def,mag,res,mov,jump,rangeMin,rangeMax]: unit[k] += (nc[k]-oc[k]) - (old.delta[k]??0) + (new.delta[k]??0). Set unit.zoc = nc.zoc, unit.classId = new.classId, unit.jobId = jobId. Clamp hp/mp to [1..max] (hp stays > 0 if it was; if maxHp grew keep hp ratio sensible: hp += max(0, maxHp diff)). Recompute unit.skills = unique([...nc.skills, ...(new.skill?[new.skill]:[]), ...(unit.learned??[]), ...(unit.subSkills??[])]).
- `chooseJob(unit, jobId, flags)`: return false unless jobChoicePending(unit) and availableJobs(unit, flags) includes jobId. Else setJobDirect, push jobId to unit.jobLog, push to unit.owned if absent, return true.
Pure JS, no DOM.
