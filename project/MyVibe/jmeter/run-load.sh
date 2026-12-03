#!/usr/bin/env bash
# Load test: normal traffic. Needs JMeter 5.6+ on PATH (or set JMETER=/path/to/bin/jmeter)
cd "$(dirname "$0")"
JMETER=${JMETER:-jmeter}
STAMP=$(date +%Y%m%d-%H%M%S)
OUT=results/load-$STAMP
mkdir -p "$OUT"
"$JMETER" -n -t MyVibe_Load_Stress.jmx -q target.properties -q load.properties \
  -l "$OUT/results.jtl" -j "$OUT/jmeter.log" -e -o "$OUT/html-report" "$@"
echo "Report: $OUT/html-report/index.html"
