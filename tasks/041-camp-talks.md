milestone: M4
Create `src/entities/campTalks.js` (pure, no imports). Plain data in simple Korean. Characters (exact names): 알드릭, 보린, 리라, 미라, 세렌, 카엘.
Export `CAMP_TALKS` = array of exactly 6 objects `{ id, lines }`; `id` = 'talk1'..'talk6'; `lines` = array of 3 objects `{ speaker, text }` where `speaker` is one of the 6 names and `text` is one short Korean sentence (under 40 characters, plain words, no hidden meanings). Themes, one per talk: 1) 불씨가 꺼져 가는 횃불 걱정 (알드릭, 세렌, 보린) 2) 보린이 드워프 고향 이야기 (보린, 리라, 알드릭) 3) 미라가 영창이 무서웠던 첫 경험 (미라, 카엘, 세렌) 4) 리라가 숲에서 본 별 이야기 (리라, 카엘, 미라) 5) 세렌이 부상자를 치료하며 하는 말 (세렌, 알드릭, 카엘) 6) 카엘이 훔친 빵을 나눠 주는 장면 (카엘, 보린, 리라).
Export `pickCampTalk(rng)` -> `CAMP_TALKS[Math.floor(rng() * CAMP_TALKS.length)]` (clamp the index to length-1).
Create `tests/campTalks.test.js`: 6 talks; every talk has 3 lines; every speaker is one of the 6 names; every text is a non-empty string under 40 characters; `pickCampTalk(() => 0).id === 'talk1'`; `pickCampTalk(() => 0.999).id === 'talk6'`.
Done when `npm test` passes.
