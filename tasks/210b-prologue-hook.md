milestone: M30
check: npx vitest run
Do NOT write new tests; existing tests must pass. Grep first and Read only the ranges you need with offset/limit; do not read the entire file. NEVER read src/data/clips.js (huge generated data). Do NOT edit tools/. All UI text is Korean. No image files, no new dependencies. Story tone rules: read CHARACTERS.md first. Each dialogue line is a plain string under 40 characters (tests enforce this). Keep exported names and data shapes unchanged. Only speakers allowed: 카일런, 브란, 세렌, 보린, 카엘, 미라, 내레이션 (plus named NPCs/bosses where the file already uses them). NEVER use the old names 알드릭 or 리라 anywhere.

Part 2/7: rewrite the game opening in src/story/prologue.js (37 lines; Read it fully). Keep exports PROLOGUE, OATH_CHOICE, default and their shapes (PROLOGUE = array of {speaker,text}; OATH_CHOICE = {prompt, options:[{label, reply:[{speaker,text}]}]}). The old opening was 4 flat lines; make it a hook: a scared 17-year-old squire on the night the capital falls, who decides to go on.

Replace PROLOGUE with EXACTLY these lines (speaker: text):
내레이션: 왕도가 무너진 밤. 하늘에서 재가 눈처럼 내렸다.
내레이션: 열일곱 견습 기사 카일런은 성벽 위에서 떨고 있었다.
카일런: 다들 도망쳤어요. 저도... 도망쳐도 되죠?
브란: 도망쳐도 된다. 부끄러운 건 돌아보지 않는 거다.
카일런: 스승님은 무섭지 않으세요?
브란: 무섭지. 사십 년을 기사로 살아도 매번 무섭다.
브란: 근데 말이다, 뒤에 누가 있는지 보면 발이 움직이더라.
내레이션: 성당 지하에서 작은 불꽃이 흔들렸다. 마지막 서약의 불씨.
세렌: 서약을 맺으면 가장 소중한 기억 하나를 잃어요.
세렌: 그래도... 하실 건가요?
카일런: ...할게요. 이제 남은 사람이 없으니까요.
내레이션: 불씨가 가슴에 스며들자, 무언가가 빠져나갔다.
카일런: 어... 뭘 잃었는지도 모르겠어요. 이상하게 시리네요.
브란: 그게 서약이다. 가자, 꼬마 기사. 이제 불씨는 네 몫이다.

Replace OATH_CHOICE: prompt '브란: 길이 멀다. 넌 왜 가려는 거냐?'. Three options, each reply is 2 lines (카일런 then 브란), under 40 chars each:
1) label '아직 지킬 사람이 있어서' -> 카일런: 스승님이랑 세렌 님이 아직 여기 있잖아요. / 브란: 허허, 그 마음 잊지 마라.
2) label '잃어버린 걸 찾고 싶어서' -> 카일런: 비어 버린 이 자리, 꼭 채우고 싶어요. / 브란: 좋다. 찾다 보면 길도 찾게 되지.
3) label '무서워도 멈추기 싫어서' -> 카일런: 무서운데요... 멈추면 더 무서울 것 같아요. / 브란: 그게 기사의 시작이다.
No gameplay code changes in this task.

If nothing needs fixing, make ONE tiny harmless edit: append the line "210b-prologue-hook verified" to AUDIT_LOG.md in the project root (create it if missing; NEVER use DEV_STATUS.md).
