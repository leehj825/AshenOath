#!/usr/bin/env bash
# Quick status without attaching to tmux.
cd "$(dirname "$0")/.." || exit 1
echo "--- status.json"; cat status.json 2>/dev/null
echo "--- last log lines"; tail -15 logs/progress.log 2>/dev/null
echo "--- tasks pending:"; ls tasks/*.md tasks/*.blocked 2>/dev/null
echo "--- recent commits"; git log --oneline -6
