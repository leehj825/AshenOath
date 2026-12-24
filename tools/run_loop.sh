#!/usr/bin/env bash
# ASHENOATH orchestration loop. Start with:  ./tools/start.sh
# Picks tasks/*.md in name order, sends each to the local AI worker (fresh session per task),
# verifies with npm test + build, retries failures in the same session, commits, moves to tasks/done/.
#
# Control files (create/remove in the repo root):
#   PAUSE            finish current task, then wait until removed
#   STOP             exit cleanly after current task
#   APPROVE          approves the pending HUMAN_GATE task
# Task files: tasks/NNN-name.md, first line "milestone: M1". Filename containing HUMAN_GATE = wait for you.
# A task that fails MAX_FIX times is renamed *.blocked and skipped (changes stashed); rename it back to retry.
set -u
cd "$(dirname "$0")/.." || exit 1
ROOT="$PWD"
MAX_FIX="${MAX_FIX:-3}"
TASK_TIMEOUT="${TASK_TIMEOUT:-1800}"
mkdir -p tasks/done logs .loop
LOG=logs/progress.log
LAST_MS_BRANCH_LOGGED=""
LAST_MS=""

log() { echo "$(date '+%F %T') $*" | tee -a "$LOG"; }

write_status() { # state task detail
  printf '{"state":"%s","task":"%s","milestone":"%s","attempt":%s,"detail":"%s","session":"%s","updated":"%s"}\n' \
    "$1" "${2:-}" "${MILESTONE:-}" "${ATTEMPT:-0}" "$(printf '%s' "${3:-}" | tr '"\n' "' " | cut -c1-200)" \
    "${SESSION:-}" "$(date '+%F %T')" > status.json
  refresh_dev_status "$1" "${2:-}"
}

refresh_dev_status() {
  local done_list blocked next
  done_list=$(ls tasks/done 2>/dev/null | tail -3 | sed 's/\.md$//' | paste -sd, -)
  blocked=$(ls tasks/*.blocked 2>/dev/null | paste -sd, -)
  next=$(ls tasks/*.md 2>/dev/null | head -1)
  {
    echo "# DEV STATUS (auto-written by tools/run_loop.sh)"
    echo "- Current Milestone: ${MILESTONE:-none}"
    echo "- Loop state: $1 ${2:-}"
    echo "- Session ID: ${SESSION:-none}"
    echo "- Done (last 3): ${done_list:-none}"
    echo "- Known Bugs: ${blocked:-none}"
    echo "- Next Task: ${next:-none}"
  } > DEV_STATUS.md
}

kill_workers() { # leftover opencode runs for this repo (never matches "opencode web")
  pkill -f "opencode run .*--dir $ROOT( |\$)" 2>/dev/null || return 0
  log "killed leftover worker process"
  sleep 5
  pkill -9 -f "opencode run .*--dir $ROOT( |\$)" 2>/dev/null
  return 0
}
trap kill_workers EXIT
trap 'exit 129' HUP INT TERM

wait_controls() { # honors PAUSE and STOP
  while [ -f PAUSE ] && [ ! -f STOP ]; do write_status paused ""; sleep 10; done
  [ -f STOP ] && { log "STOP file found, exiting"; write_status stopped ""; rm -f STOP; exit 0; }
}

snapshot() { # commit anything dirty (your edits to docs/tasks) so worker changes are isolated
  if [ -n "$(git status --porcelain)" ]; then git add -A && git commit -qm "$1" ; fi
}

switch_branch() { # no branches: everything is committed on the current branch, one commit per task
  local cur
  cur=$(git rev-parse --abbrev-ref HEAD)
  if [ "$cur" != "$LAST_MS_BRANCH_LOGGED" ]; then log "committing on branch $cur (no milestone branches)"; LAST_MS_BRANCH_LOGGED="$cur"; fi
  if [ "$1" != "$LAST_MS" ]; then
    snapshot "wip: snapshot before milestone $1"; LAST_MS="$1"
  fi
}

verify() { # echoes failure output; returns nonzero on failure
  [ -f package.json ] || { echo "no package.json yet, skipping verify"; return 0; }
  local out rc=0
  [ -d node_modules ] || npm install --silent >/dev/null 2>&1
  out=$(npm test --silent 2>&1) || rc=1
  if [ $rc -eq 0 ]; then out=$(npm run build --silent 2>&1) || rc=1; fi
  if [ $rc -eq 0 ] && [ -n "${CHECK:-}" ]; then out=$(bash -c "$CHECK" 2>&1) || { rc=1; out="check failed: $CHECK
$out"; }; fi
  # 전투가 실제로 시작되는지 매 태스크마다 확인 (테스트·빌드가 못 잡는 실행 오류)
  if [ $rc -eq 0 ] && [ -f tools/smoke_battle.mjs ]; then out=$(node tools/smoke_battle.mjs 2>&1) || { rc=1; out="battle start is broken (node tools/smoke_battle.mjs):
$out"; }; fi
  [ $rc -ne 0 ] && printf '%s\n' "$out" | tail -60
  return $rc
}

build_prompt() { # taskfile
  cat <<EOF
Read ARCHITECTURE.md first, and read src/config.js only if the task needs it. Rules:
- Plain JavaScript (ES modules) with Three.js + Vite. Only allowed packages: three, vite, vitest.
- PURE files (listed in ARCHITECTURE.md) must not import three or touch the DOM, and need tests in tests/*.test.js.
- Rendering reads game state and never owns it. No magic numbers: use src/config.js.
- Implement EXACTLY the exported names and signatures given in the task. Do not rename, do not add extra features.
- Every file you create or overwrite starts with a one-line comment saying what it is. Existing stub files contain only that comment; overwrite them.
- HARD LIMIT: your reply is cut off at ~4000 tokens. Keep every file under 120 lines and create ONE file per Write call; never put two files in one reply. Write the file immediately, do not plan at length first.
- Keep each file under ~120 lines. For any larger file, read only the line range you need using offset/limit; do not read the entire file.
- Dispose unused Three.js geometries and materials.
- Existing files: make small targeted Edits only. Never rewrite a working file or drop existing behaviour to meet a line limit; the limits apply to NEW files.
- The camera is moved only through scene.setView/setTarget/setZoom and src/core/cameraControls.js. Never set camera.position elsewhere.
- Do NOT edit PROMPT.md, ARCHITECTURE.md, DEV_STATUS.md, tasks/ or tools/. Do NOT run git commands. Do NOT start dev servers.
- Verify your work only with: npm test, npm run build.
When finished, reply with a 3-line summary of what changed.

TASK ($(basename "$1")):
$(tail -n +2 "$1")
EOF
}

run_worker() { # prompt-text -> sets SESSION, returns worker rc
  local rc=0 sid
  sid=$(printf '%s' "$1" | python3 tools/worker.py "$ROOT" ".loop/worker_${TASKNAME}_${ATTEMPT}.log" "$TASK_TIMEOUT" "${SESSION:--}" 2>>"$LOG") || rc=$?
  sid=$(printf '%s' "$sid" | tail -1)
  kill_workers
  if [ -n "$sid" ]; then SESSION="$sid"; echo "$SESSION" > ".loop/session_${MILESTONE}"; fi
  return $rc
}

PROTECTED="PROMPT.md ARCHITECTURE.md tasks tools"

do_task() { # taskfile ; returns 0 done, 1 blocked
  local tf="$1" prompt rc fail
  TASKNAME=$(basename "$tf" .md)
  MILESTONE=$(head -1 "$tf" | sed -n 's/^milestone:[[:space:]]*\([A-Za-z0-9]*\).*/\1/p')
  [ -n "$MILESTONE" ] || { log "$TASKNAME: missing 'milestone: Mx' first line"; mv "$tf" "$tf.blocked"; return 1; }
  SESSION=""   # fresh opencode session per task; retries of the same task reuse it (set by run_worker)
  switch_branch "$MILESTONE" || return 1

  case "$TASKNAME" in
    *HUMAN_GATE*)
      if [ ! -f REQUIRE_GATES ]; then   # default: don't wait; create file REQUIRE_GATES to pause at gates again
        git mv "$tf" tasks/done/ 2>/dev/null || mv "$tf" tasks/done/
        snapshot "Gate auto-passed: $TASKNAME"; log "gate auto-passed (no REQUIRE_GATES file): $TASKNAME"; return 0
      fi
      log "WAITING FOR YOU: $TASKNAME  (read the task, test in browser, then: touch APPROVE)"
      write_status waiting_human "$TASKNAME"
      while [ ! -f APPROVE ] && [ ! -f STOP ]; do sleep 10; done
      [ -f STOP ] && return 0
      rm -f APPROVE; git mv "$tf" tasks/done/ 2>/dev/null || mv "$tf" tasks/done/
      snapshot "Gate approved: $TASKNAME"; log "gate approved: $TASKNAME"; return 0 ;;
  esac

  snapshot "wip: snapshot before $TASKNAME"
  CHECK=$(sed -n 's/^check:[[:space:]]*//p' "$tf" | head -1)
  export VERIFY_CMD="npm test --silent && npm run build --silent && node tools/smoke_battle.mjs${CHECK:+ && { $CHECK; \}}"
  ATTEMPT=1
  prompt=$(build_prompt "$tf")
  while :; do
    write_status working "$TASKNAME"
    log "$TASKNAME attempt $ATTEMPT (milestone $MILESTONE, session ${SESSION:-new})"
    run_worker "$prompt"; rc=$?
    git checkout -q HEAD -- $PROTECTED 2>/dev/null   # undo any worker edits to protected docs
    timeout_msg="Worker timed out after ${TASK_TIMEOUT}s. Continue the task; make smaller steps."
    if [ $rc -ne 0 ] && [ $rc -ne 124 ]; then fail="Worker reported an error. See the last output and finish the task."
    elif [ -z "$(git status --porcelain -- . ':!DEV_STATUS.md')" ]; then
      fail="No files were changed. Apply the edits now using the Edit/Write tools."
      [ $rc -eq 124 ] && fail="$timeout_msg"
    else # a timed-out turn still counts if its changes pass
      write_status verifying "$TASKNAME"
      fail=$(verify) && break
      [ $rc -eq 124 ] && fail="$timeout_msg
$fail"
    fi
    log "$TASKNAME attempt $ATTEMPT failed: $(printf '%s' "$fail" | grep -v "Multiple instances of Three" | head -3 | tr '\n' ' ')"
    if [ "$ATTEMPT" -gt "$MAX_FIX" ]; then
      git stash -q -u -m "blocked $TASKNAME" 2>/dev/null
      mv "$tf" "$tf.blocked"; write_status blocked "$TASKNAME" "$fail"
      log "BLOCKED: $TASKNAME (changes stashed: git stash list). Fix the task/docs, then rename tasks/$TASKNAME.md.blocked back to .md"
      return 1
    fi
    ATTEMPT=$((ATTEMPT + 1))
    prompt="Your previous attempt failed. Fix it. Same rules as before (no git, don't edit docs/tasks).
Problem:
$fail

Original task ($TASKNAME):
$(tail -n +2 "$tf")"
  done
  git mv "$tf" tasks/done/ 2>/dev/null || mv "$tf" tasks/done/
  snapshot "$TASKNAME: done"
  log "DONE: $TASKNAME"
  return 0
}

log "loop started (pid $$)"
kill_workers
while :; do
  wait_controls
  next=$(ls tasks/*.md 2>/dev/null | sort | head -1)
  if [ -z "$next" ]; then write_status idle ""; sleep 20; continue; fi
  do_task "$next"
done
