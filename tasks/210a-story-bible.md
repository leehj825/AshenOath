milestone: M30
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read the entire file. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies. Story tone rules: read CHARACTERS.md first. Each dialogue line is a plain string under 40 characters (tests enforce this). Keep exported names and data shapes unchanged. Only speakers allowed: 카일런, 브란, 세렌, 보린, 카엘, 미라, 내레이션 (plus named NPCs/bosses where the file already uses them). NEVER use the old names 알드릭 or 리라 anywhere.

Part 1/7 (do this FIRST, docs only): the story had two conflicting casts (old 알드릭/리라 vs the real party 카일런/브란/세렌/보린/카엘/미라). Rewrite CHARACTERS.md and WORLD_LORE.md sections 1, 4 so ALL later tasks share one story. Keep WORLD_LORE sections 2, 3 (zones/bosses) and 5. Keep both files short (each under 60 lines).

New canon to write:
- Theme: 「어린 사람들이 서로를 만나며 자란다」. Everyone in the party is young except 브란. Growth, not grimness. Humor and warmth between fights. Story stays SHORT; gameplay comes first.
- 카일런 (주인공, 17세 견습 기사, 인간): 겁이 많지만 도망치지 않는다. 솔직하고 어린 존댓말(~요). 붉은 스카프. 처음엔 남 뒤에 숨고, 사람을 만날 때마다 하나씩 배워 마지막엔 스스로 결정한다. 잃은 기억: 자기에게 이름을 지어 준 사람(어머니)의 얼굴. 본인은 처음엔 무엇을 잃었는지 모른다 ("이상하게 시리네요").
- 브란 (노기사, 멘토): 껄껄 웃는 반말, 속 깊음. "무서워도 발이 움직이면 기사다." 2권역 끝에서 카일런을 지키고 쓰러지며 맹세의 방패를 넘긴다.
- 세렌 (20세 수습 성직자): 온화한 존댓말, 비밀이 있다. 서약의 대가를 일부 안다.
- 보린 (젊은 드워프 대장장이, 22세): 호탕한 반말, 농담, 카일런을 동생처럼 챙긴다. 4권역 불씨 요새는 그의 고향 대장간.
- 카엘 (16세 하프링 도적, 고아): 장난꾸러기 반말, 돈 얘기. 카일런의 첫 또래 친구. 가시숲은 카엘이 어릴 적 숨어 살던 숲. 잃은 기억은 본인도 모름.
- 미라 (17세 견습 마법사): 말이 빠르고 가끔 더듬는다. 스승 오르넬을 찾는다. 카일런과 서로 용기와 지식을 나눠 준다.
- 성장 아크 (권역별 카일런의 배움): 1 잿들판=지킨다는 것의 무게(첫 피난민 구출) / 2 가시숲=믿음, 친구(카엘·보린), 브란과의 이별 / 3 지하묘지=두려움 인정, 미라와 서로 배움 / 4 불씨 요새=배신 앞에서 스스로 결정(세렌) / 5 왕좌=기억을 건 선택, 친구들이 곁에 선다.
- 장기 떡밥: 카일런이 잃은 기억(이름을 지어 준 사람). 하이른이 첫 서약자이며 그 역시 누군가의 이름을 잃었다. 엔딩에서 카일런이 그 기억의 조각을 마주한다.
- 보스 연결: 4권역 잿빛 기사 카스파르 = 브란의 옛 기사단장.

If nothing needs fixing, make ONE tiny harmless edit: append the line "210a-story-bible verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
