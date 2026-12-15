#!/bin/sh
# Runs one of the agent's Bash commands with no network and no capabilities:
# Claude Code calls it as `no-network.sh <command>` (CLAUDE_CODE_SHELL_PREFIX).
#
# Every command of a run joins the run's own network namespace
# (BENCH_NETNS), which has only a loopback: a server one command starts
# stays reachable from the next, and nothing outside is. Dropping every
# capability keeps a root shell from joining another namespace, mounting, or
# lifting the sandbox. setpriv execs the command, so it keeps its own PID.
exec nsenter --net="$BENCH_NETNS" -- \
  setpriv --bounding-set=-all --inh-caps=-all --ambient-caps=-all --no-new-privs -- \
  /bin/sh -c "$*"
