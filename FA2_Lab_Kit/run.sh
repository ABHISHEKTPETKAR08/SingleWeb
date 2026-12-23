#!/usr/bin/env bash
# =============================================================================
#  run.sh - run the FA-2 missions with NS-2.35 and analyse the traces
#  Usage:  bash run.sh <cdma|gsm|ess|all> [scenario] [--nam]
#          bash run.sh extras          (Walsh demo, TDMA slot map, inter-BSS path)
#   scenario: normal | users | traffic | stress | failure | all (default: all)
#             gsm also: blocking  (9 radios > 8 TDMA slots, NS-2 aborts on purpose)
#   --nam   : open the NAM animation of the last scenario that was run
#  Output : <MISSION>/traces/*.tr/*.nam, results/*.txt, logs/*.log, Graphs/*.png
# =============================================================================
set -uo pipefail
cd "$(dirname "$0")"; KIT=$PWD
AWK=$(command -v gawk || command -v awk)
mkdir -p logs results Graphs
mission=${1:-all}; scen=${2:-all}; nam=0
for a in "$@"; do [ "$a" = "--nam" ] && nam=1; done
[ "$scen" = "--nam" ] && scen=all

if [ "$mission" = "extras" ]; then
    for need in GSM/traces/gsm_normal.tr GSM/traces/gsm_stress.tr ESS/traces/ess_normal.tr; do
        [ -f "$need" ] || { echo "run 'bash run.sh all' first ($need missing)"; exit 1; }
    done
    python3 CDMA/walsh_cdma_demo.py             | tee logs/cdma_spreading_demo.log
    python3 GSM/tdma_slot_analysis.py normal stress | tee logs/gsm_slot_analysis.log
    python3 ESS/inter_bss_path.py normal 5.0    | tee logs/ess_interbss_path.log
    echo "graphs: $(ls Graphs)"; exit 0
fi

case $mission in all) MS="cdma gsm ess";; cdma|gsm|ess) MS=$mission;;
    *) echo "unknown mission '$mission' (cdma|gsm|ess|all|extras)"; exit 1;; esac
case $scen in all) SS="normal users traffic stress failure";;
    normal|users|traffic|stress|failure|blocking) SS=$scen;;
    *) echo "unknown scenario '$scen'"; exit 1;; esac

last=""; checked=0; same=0
for m in $MS; do
    M=$(echo "$m" | tr a-z A-Z)
    for s in $SS; do
        if [ "$s" = "blocking" ]; then
            [ "$m" = "gsm" ] || continue
            echo ">>> ns gsm.tcl blocking   (expected: NS-2 aborts, 9 radios > 8 TDMA slots)"
            (cd GSM && ns gsm.tcl blocking) > logs/gsm_blocking.log 2>&1
            echo "    exit=$?  $(grep -i 'too many' logs/gsm_blocking.log | head -1)"
            rm -f GSM/traces/gsm_blocking.tr GSM/traces/gsm_blocking.nam; continue
        fi
        echo ">>> ns $m.tcl $s"
        if ! (cd "$M" && ns "$m.tcl" "$s") > "logs/${m}_${s}.log" 2>&1; then
            echo "    FAILED - see logs/${m}_${s}.log"; tail -5 "logs/${m}_${s}.log"; exit 1
        fi
        tr="$M/traces/${m}_${s}.tr"; nf="$M/traces/${m}_${s}.nam"
        "$AWK" -v nam="$nf" -v label="${m}_${s}" -f Analysis/trace_analyzer.awk "$tr" > "results/${m}_${s}.txt"
        sed -n '2,11p' "results/${m}_${s}.txt" | sed 's/^/    /'
        got=$(grep '^CSV,' "results/${m}_${s}.txt" | cut -d, -f2-)
        ref=$(grep "^${m}_${s}," expected_results.csv)
        checked=$((checked+1))
        if [ "$got" = "$ref" ]; then same=$((same+1)); echo "    = matches the reference run"
        else echo "    ! differs from reference: $ref"; fi
        last=$nf
    done
done
[ $checked -gt 0 ] && echo "reference check: $same/$checked scenarios identical to expected_results.csv"
if [ $nam -eq 1 ] && [ -n "$last" ]; then
    echo "opening NAM: $last  (NAM messages -> logs/nam.log)"
    nohup bash "$KIT/nam.sh" "$last" > logs/nam.log 2>&1 &
fi
