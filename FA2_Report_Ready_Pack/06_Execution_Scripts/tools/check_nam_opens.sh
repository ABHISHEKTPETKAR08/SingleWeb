#!/usr/bin/env bash
# check_nam_opens.sh - open every .nam trace in the real NAM GUI (Xvfb) and
# confirm that the main "nam: <file>" window appears and NAM keeps running.
ROOT=$(cd "$(dirname "$0")/.." && pwd); cd "$ROOT"; export ROOT
source tools/shot_lib.sh
start_x
ok=0; n=0
for f in CDMA/traces/*.nam GSM/traces/*.nam ESS/traces/*.nam; do
    n=$((n + 1))
    $NAMENV nam -j 1.0 "$f" >/dev/null 2>&1 & p=$!
    w=""
    for i in $(seq 1 40); do
        w=$(xdotool search --name "^nam: " 2>/dev/null | head -1); [ -n "$w" ] && break; sleep 0.25
    done
    if [ -n "$w" ] && kill -0 $p 2>/dev/null; then ok=$((ok + 1)); echo "OK    $f"; else echo "FAIL  $f"; fi
    kill $p 2>/dev/null; wait $p 2>/dev/null; sleep 0.5
done
echo "NAM opened $ok/$n trace files"
[ "$ok" -eq "$n" ]
