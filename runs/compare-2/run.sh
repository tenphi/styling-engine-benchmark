#!/usr/bin/env bash
# The compare-2 round: compare-1 again on Tasty 3.24.2, each run in its own
# sandbox (METHODOLOGY.md → Changes). The agents run one at a time; each
# finished run is measured and judged in a second queue, also one at a time,
# while the next agent works.
#
#   runs/compare-2/run.sh
#
# LABEL and MODELS run the same setup under another label or with other
# models, such as the Haiku runs:
#
#   LABEL=compare-2-haiku MODELS=haiku runs/compare-2/run.sh
#
# Done work is skipped, so the script can be run again after a failure.
set -u
cd "$(dirname "$0")/../.."
export LABEL=${LABEL:-compare-2}
MODELS=${MODELS:-opus sonnet}
export LOGS=/tmp/bench/logs/$LABEL
mkdir -p "$LOGS"
node=(env -u NODE_OPTIONS node)

check() {
  read -r engine model run <<<"$1"
  local records="runs/$LABEL/$model/$engine/run-$run"
  local log="$LOGS/$model-$engine-$run.log"
  [ -f "$records/judge-task-1.json" ] && return 0
  {
    [ -f "$records/measure.json" ] ||
      env -u NODE_OPTIONS node scripts/measure.ts --engine "$engine" \
        --run "$run" --label "$LABEL/$model"
    env -u NODE_OPTIONS node scripts/judge.ts --engine "$engine" \
      --run "$run" --label "$LABEL/$model"
    echo "== $(date -u +%FT%TZ) checked $1: exit $?"
  } >>"$log" 2>&1
  tail -1 "$log"
}
export -f check

queue=$(mktemp -u)
mkfifo "$queue"
xargs -P 1 -I{} bash -c 'check "$1"' _ {} <"$queue" &
checker=$!
exec 3>"$queue"

# Round by round, so a stop part-way leaves every engine and model with the
# same number of runs.
for run in 1 2 3; do
  for engine in tasty tasty-zero tailwind panda stylex; do
    for model in $MODELS; do
      records="runs/$LABEL/$model/$engine/run-$run"
      log="$LOGS/$model-$engine-$run.log"
      if [ ! -f "$records/meta.json" ] ||
        ! grep -q '"task": 2' "$records/meta.json"; then
        echo "== $(date -u +%FT%TZ) agent $engine $model $run" | tee -a "$log"
        "${node[@]}" scripts/run-agent.ts --engine "$engine" --run "$run" \
          --label "$LABEL" --model "$model" >>"$log" 2>&1 ||
          { echo "agent failed: $engine $model $run"; continue; }
      fi
      echo "$engine $model $run" >&3
    done
  done
done
exec 3>&-
wait "$checker"
rm -f "$queue"
