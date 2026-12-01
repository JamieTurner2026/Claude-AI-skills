#!/usr/bin/env bash
# Unattended improve loop: run each fitter, score the stills, keep the step only if it raised that panel's score.
#   bash scripts/autoloop.sh SIM_DIR REF.mp4 OUTDIR [ROUNDS]
#   e.g. bash "$SKILL_DIR/scripts/autoloop.sh" "$SKILL_DIR/sims/ring-run" ref.mp4 out/auto 2
# Steps per round (edit STEPS to change): ship poses, station layouts and cameras for both panels.
# State lives in SIM_DIR/{params.json,cam_fix.json,grade.json}; each step is snapshotted and restored if it loses.
# Log: OUTDIR/autoloop.log (one line per step: before, after, kept or reverted). Stops early when a whole round
# keeps nothing (converged). On software WebGL a round takes about 40 minutes.
set -euo pipefail
HERE="$(cd "$(dirname "$0")/.." && pwd)"
SIMDIR="$(realpath "$1")"; REF="$(realpath "$2")"; O="$(realpath -m "$3")"; ROUNDS="${4:-2}"
TIMES="${TIMES:-0.5,2,3.5,5,7,8.5,9.5}"
EPS="${EPS:-0.0005}"
mkdir -p "$O/snap"
LOG="$O/autoloop.log"
ALL_T=$(python3 -c "print(','.join(str(i*0.25) for i in range(41)))")
STEPS=(
  "A ship --times 0.5,3,9.5,9.9 --sym --write"
  "B ship --times 0.5,3,9.5,9.9 --sym --write"
  "A model --times 1,2,3,4,5,6,7 --evals 120 --write"
  "B model --times 1,2,3,4,5,6,7 --evals 120 --write"
  "A camera --times $ALL_T"
  "B camera --times $ALL_T --keys az,el,yaw,pitch,roll"
)

score() { # prints "all A B" averaged over TIMES
  bash "$HERE/scripts/compare.sh" stills "$SIMDIR" "$REF" "$O/stills" "$TIMES" \
    | awk '/^t=/{for(i=2;i<=NF;i++){split($i,a,"=");s[a[1]]+=a[2]};n++} END{printf "%.4f %.4f %.4f\n", s["all"]/n, s["A"]/n, s["B"]/n}'
}
snap() { cp "$SIMDIR"/params.json "$SIMDIR"/cam_fix.json "$SIMDIR"/grade.json "$O/snap/"; }
restore() { cp "$O/snap/params.json" "$O/snap/cam_fix.json" "$O/snap/grade.json" "$SIMDIR/"; }

read -r ALL A B <<< "$(score)"
echo "$(date -u +%FT%TZ) start all=$ALL A=$A B=$B" | tee -a "$LOG"
for ((round = 1; round <= ROUNDS; round++)); do
  kept=0
  for step in "${STEPS[@]}"; do
    read -r side mode rest <<< "$step"
    snap
    if [ "$mode" = camera ]; then  # a camera refit starts from the script: clear that panel's rows first
      python3 -c "import json,sys;p=sys.argv[1];d=json.load(open(p));d[sys.argv[2]]=[];open(p,'w').write(json.dumps(d,separators=(',',':')).replace('],[','],\n[')+'\n')" "$SIMDIR/cam_fix.json" "$side"
    fi
    # shellcheck disable=SC2086
    node "$HERE/scripts/fit.mjs" "$mode" "$SIMDIR" "$REF" "$side" $rest > "$O/last_fit.txt" 2>&1 || { echo "  fit failed, see $O/last_fit.txt" | tee -a "$LOG"; restore; continue; }
    read -r nALL nA nB <<< "$(score)"
    before=$([ "$side" = A ] && echo "$A" || echo "$B")
    after=$([ "$side" = A ] && echo "$nA" || echo "$nB")
    if python3 -c "import sys;sys.exit(0 if float(sys.argv[1])>float(sys.argv[2])+float(sys.argv[3]) else 1)" "$after" "$before" "$EPS"; then
      ALL=$nALL; A=$nA; B=$nB; kept=$((kept + 1))
      echo "$(date -u +%FT%TZ) round $round  $side $mode: $before -> $after  kept  (all=$ALL)" | tee -a "$LOG"
    else
      restore
      echo "$(date -u +%FT%TZ) round $round  $side $mode: $before -> $after  reverted" | tee -a "$LOG"
    fi
  done
  if [ "$kept" = 0 ]; then echo "$(date -u +%FT%TZ) converged after round $round" | tee -a "$LOG"; break; fi
done
echo "$(date -u +%FT%TZ) end all=$ALL A=$A B=$B" | tee -a "$LOG"
