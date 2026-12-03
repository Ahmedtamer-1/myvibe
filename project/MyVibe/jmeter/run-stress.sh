#!/usr/bin/env bash
# Stress test: increases users step by step until the server starts failing.
# Each step gets its own HTML report. Override steps: STEPS="10 20 40" ./run-stress.sh
cd "$(dirname "$0")"
JMETER=${JMETER:-jmeter}
STEPS=${STEPS:-"25 50 100 150 200"}
STAMP=$(date +%Y%m%d-%H%M%S)
for USERS in $STEPS; do
  OUT=results/stress-$STAMP/users-$USERS
  mkdir -p "$OUT"
  echo "=== Stress step: $USERS users per scenario ($((USERS*5)) total) ==="
  "$JMETER" -n -t MyVibe_Load_Stress.jmx -q target.properties -q stress.properties -Jthreads=$USERS \
    -l "$OUT/results.jtl" -j "$OUT/jmeter.log" -e -o "$OUT/html-report" "$@"
done
echo "Reports are in results/stress-$STAMP/"
