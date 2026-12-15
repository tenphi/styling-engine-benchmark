#!/usr/bin/env bash
# The compare-1 round: 3 runs of each engine with each model, a few at a time
# in one container. Each job runs the agent (Task 1, then Task 2), measures the
# run, and has the judge (always Opus) read its Task 1.
#
#   JOBS=3 runs/compare-1/run.sh
#
# A job whose judge verdict exists is skipped, so the script can be run again
# after a failure: it redoes only what is missing.
set -u
cd "$(dirname "$0")/../.."
export LABEL=compare-1
export LOGS=/tmp/bench/logs/$LABEL
mkdir -p "$LOGS"

job() {
  read -r engine model run <<<"$1"
  local records="runs/$LABEL/$model/$engine/run-$run"
  local log="$LOGS/$model-$engine-$run.log"
  local node=(env -u NODE_OPTIONS node)
  [ -f "$records/judge-task-1.json" ] && { echo "skip $1"; return 0; }
  {
    echo "== $(date -u +%FT%TZ) start $1"
    if [ ! -f "$records/measure.json" ]; then
      "${node[@]}" scripts/run-agent.ts --engine "$engine" --run "$run" \
        --label "$LABEL" --model "$model" &&
        "${node[@]}" scripts/measure.ts --engine "$engine" --run "$run" \
          --label "$LABEL/$model"
    fi &&
      "${node[@]}" scripts/judge.ts --engine "$engine" --run "$run" \
        --label "$LABEL/$model"
    echo "== $(date -u +%FT%TZ) end $1: exit $?"
  } >>"$log" 2>&1
  tail -1 "$log"
}
export -f job

# Round by round, so a stop part-way leaves every engine and model with the
# same number of runs.
for run in 1 2 3; do
  for engine in tasty tasty-zero tailwind panda stylex; do
    for model in opus sonnet; do
      echo "$engine $model $run"
    done
  done
done | xargs -P "${JOBS:-3}" -I{} bash -c 'job "$1"' _ {}
