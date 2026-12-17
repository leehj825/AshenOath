#!/usr/bin/env bash
# One command to start (or re-attach to) the ASHENOATH loop in tmux, kept awake with caffeinate.
cd "$(dirname "$0")/.." || exit 1
chmod +x tools/*.sh tools/*.py
if tmux has-session -t ashenoath 2>/dev/null; then
  echo "Loop already running. Attaching (detach with Ctrl-b then d)."
else
  tmux new-session -d -s ashenoath "caffeinate -is ./tools/run_loop.sh; echo loop exited; sleep 3600"
  echo "Loop started in tmux session 'ashenoath'."
fi
tmux attach -t ashenoath
