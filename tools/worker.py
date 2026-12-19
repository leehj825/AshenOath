#!/usr/bin/env python3
"""Run one OpenCode (local Qwen) turn with a hard timeout.

usage: worker.py REPO LOG_FILE TIMEOUT_SEC SESSION_ID_OR_DASH < prompt
Prints the session id (ses_...) on stdout's last line. Exit codes:
0 ok, 1 worker error, 124 timeout.

The turn ends early (exit 0) once files have changed, stayed untouched for
SETTLE_SEC and npm test + build pass. The worker's process group is always killed
on exit, including when this script gets SIGTERM/SIGHUP/SIGINT.
"""
import json
import os
import signal
import subprocess
import sys
import time

SETTLE_SEC = int(os.environ.get("SETTLE_SEC", "180"))
POLL_SEC = int(os.environ.get("POLL_SEC", "15"))
VERIFY_TIMEOUT = 300
VERIFY_CMD = os.environ.get("VERIFY_CMD", "npm test --silent && npm run build --silent")
IGNORED = ["DEV_STATUS.md", "PROMPT.md", "ARCHITECTURE.md", "tasks", "tools", "status.json", "logs", ".loop"]


def kill_group(proc):
    """Terminate proc and everything it spawned."""
    for sig in (signal.SIGTERM, signal.SIGKILL):
        try:
            os.killpg(proc.pid, sig)
        except OSError:
            return
        try:
            proc.wait(10)
        except subprocess.TimeoutExpired:
            pass


def fingerprint(repo):
    """State of uncommitted work; empty when nothing has changed."""
    spec = ["."] + [":!" + p for p in IGNORED]
    out = subprocess.run(["git", "status", "--porcelain", "-uall", "-z", "--", *spec],
                         cwd=repo, capture_output=True, text=True).stdout
    result = []
    for entry in filter(None, out.split("\0")):
        try:
            st = os.stat(os.path.join(repo, entry[3:]))
            result.append((entry, st.st_mtime_ns, st.st_size))
        except OSError:
            result.append((entry, 0, 0))
    return tuple(result)


def verify_passes(repo):
    if not os.path.exists(os.path.join(repo, "package.json")):
        return False
    proc = subprocess.Popen(VERIFY_CMD, shell=True, cwd=repo, stdin=subprocess.DEVNULL,
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True)
    try:
        return proc.wait(timeout=VERIFY_TIMEOUT) == 0
    except subprocess.TimeoutExpired:
        return False
    finally:
        kill_group(proc)


def watch(proc, repo, timeout):
    """Wait for the worker. Returns (exit code, finished early)."""
    deadline = time.monotonic() + timeout
    last, since, checked = fingerprint(repo), time.monotonic(), None
    while True:
        remaining = deadline - time.monotonic()
        if remaining <= 0:
            return 124, False
        try:
            return proc.wait(timeout=min(POLL_SEC, remaining)), False
        except subprocess.TimeoutExpired:
            pass
        now = fingerprint(repo)
        if now != last:
            last, since = now, time.monotonic()
        elif now and now != checked and time.monotonic() - since >= SETTLE_SEC:
            checked = now
            if verify_passes(repo) and fingerprint(repo) == now:
                return 0, True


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
    for s in (signal.SIGTERM, signal.SIGHUP, signal.SIGINT):
        signal.signal(s, lambda num, frame: sys.exit(128 + num))
    with open(log, "wb") as lf:
        proc = subprocess.Popen(cmd, cwd=repo, env={**os.environ, "PWD": repo}, stdin=subprocess.DEVNULL,
                                stdout=lf, stderr=subprocess.STDOUT, start_new_session=True)
        try:
            code, early = watch(proc, repo, timeout)
        finally:
            kill_group(proc)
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
    if early:
        errors = []
        print("worker stopped early: tests and build pass", file=sys.stderr)
    for e in errors:
        print("worker error:", e, file=sys.stderr)
    print(session)
    if code == 124:
        sys.exit(124)
    sys.exit(1 if (code != 0 or errors) else 0)


if __name__ == "__main__":
    main()
