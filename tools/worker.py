#!/usr/bin/env python3
"""Run one OpenCode (local Qwen) turn with a hard timeout.

usage: worker.py REPO LOG_FILE TIMEOUT_SEC SESSION_ID_OR_DASH < prompt
Prints the session id (ses_...) on stdout's last line. Exit codes:
0 ok, 1 worker error, 124 timeout.
"""
import json
import os
import signal
import subprocess
import sys


def detect_model():
    if os.environ.get("WORKER_MODEL"):
        return os.environ["WORKER_MODEL"]
    try:
        out = subprocess.run(["opencode", "models"], capture_output=True, text=True, timeout=60).stdout
        for line in out.splitlines():
            if line.strip().endswith("qwen3.8:27b"):
                return line.strip()
    except Exception:
        pass
    return "ollama/qwen3.8:27b"


def main():
    repo, log, timeout, sid = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
    prompt = sys.stdin.read()
    cmd = ["opencode", "run", "-m", detect_model(), "--format", "json", "--auto", "--dir", repo]
    if sid != "-":
        cmd += ["-s", sid]
    cmd.append(prompt)
    code = 0
    with open(log, "wb") as lf:
        proc = subprocess.Popen(cmd, cwd=repo, env={**os.environ, "PWD": repo}, stdin=subprocess.DEVNULL,
                                stdout=lf, stderr=subprocess.STDOUT, start_new_session=True)
        try:
            code = proc.wait(timeout=timeout)
        except subprocess.TimeoutExpired:
            os.killpg(proc.pid, signal.SIGTERM)
            try:
                proc.wait(10)
            except subprocess.TimeoutExpired:
                os.killpg(proc.pid, signal.SIGKILL)
            code = 124
    session, errors = sid if sid != "-" else "", []
    for line in open(log, errors="replace"):
        try:
            ev = json.loads(line)
        except json.JSONDecodeError:
            continue
        if isinstance(ev, dict):
            s = ev.get("sessionID")
            if isinstance(s, str) and s.startswith("ses_"):
                session = s
            if ev.get("type") == "error":
                errors.append(json.dumps(ev.get("error", ev))[:300])
    for e in errors:
        print("worker error:", e, file=sys.stderr)
    print(session)
    if code == 124:
        sys.exit(124)
    sys.exit(1 if (code != 0 or errors) else 0)


if __name__ == "__main__":
    main()
