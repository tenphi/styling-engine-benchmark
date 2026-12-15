#!/bin/sh
# Enters a run's sandbox, then runs a command in it: `enter.sh <run folder> <command…>`.
#
# `run-agent.ts` starts it in new mount and PID namespaces (`unshare --mount
# --pid --fork --mount-proc`). It hides everything a run must not see, then
# puts back only the run's own folder (its project, its home, the sandbox
# files). So the agent sees no other run, not the benchmark (spec, checks,
# records), no other repository and no other process. The command keeps the
# network: Claude Code reaches the API. Its Bash commands don't: each one runs
# through `no-network.sh`, which `CLAUDE_CODE_SHELL_PREFIX` names.
set -eu
run=$1
shift

# Keep the run folder through the hiding below.
stage=/mnt/bench-run
mkdir -p "$stage"
mount --rbind "$run" "$stage"

# /home: the benchmark and every other repository. /root: this machine's
# Claude Code state and caches. /tmp: every other run. /run: sockets of the
# session that started the run.
for dir in /home/user /root /tmp /run; do
  mount -t tmpfs -o mode=0755 tmpfs "$dir"
done

mkdir -p "$run"
mount --move "$stage" "$run"
exec "$@"
