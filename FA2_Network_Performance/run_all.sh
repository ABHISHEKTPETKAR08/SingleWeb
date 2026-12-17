#!/usr/bin/env bash
# =============================================================================
#  run_all.sh - run every NS-2 scenario of the three missions, then the
#  analysis (AWK + Python cross-check), CDMA/GSM/ESS demonstrations and graphs.
#  All console output is kept in Logs/.
# =============================================================================
set -uo pipefail
ROOT=$(cd "$(dirname "$0")" && pwd); cd "$ROOT"
mkdir -p Logs
SCEN="normal users traffic stress failure"
{
echo "FA-2 run_all.sh started $(date -u '+%Y-%m-%d %H:%M:%S UTC') on $(uname -sr)"
echo "ns $(echo 'puts [ns-version]; exit' > /tmp/v.tcl && ns /tmp/v.tcl)"
} | tee Logs/run_all.log
for M in CDMA GSM ESS; do
    m=$(echo $M | tr A-Z a-z)
    for s in $SCEN; do
        echo ">>> ($M) ns $m.tcl $s" | tee -a Logs/run_all.log
        start=$(date +%s.%N)
        ( cd $M && ns $m.tcl $s ) > Logs/${m}_${s}.log 2>&1
        rc=$?; t=$(echo "$(date +%s.%N) - $start" | bc)
        printf "    exit=%d  wall=%.1fs  trace=%s\n" $rc $t "$(ls -la $M/traces/${m}_${s}.tr | awk '{print $5}') bytes" | tee -a Logs/run_all.log
        [ $rc -ne 0 ] && { echo "FAILED: see Logs/${m}_${s}.log"; exit 1; }
    done
done
echo ">>> (GSM) ns gsm.tcl blocking   (EXPECTED abort: 9 radios > 8 TDMA slots)" | tee -a Logs/run_all.log
( cd GSM && ns gsm.tcl blocking ) > Logs/gsm_blocking.log 2>&1; echo "    exit=$? (non-zero expected)" | tee -a Logs/run_all.log
rm -f GSM/traces/gsm_blocking.tr GSM/traces/gsm_blocking.nam
python3 CDMA/walsh_cdma_demo.py      > Logs/cdma_spreading_demo.log 2>&1 && echo ">>> CDMA spreading demo ok" | tee -a Logs/run_all.log
python3 GSM/tdma_slot_analysis.py normal stress > Logs/gsm_slot_analysis.log 2>&1 && echo ">>> GSM slot analysis ok" | tee -a Logs/run_all.log
python3 ESS/inter_bss_path.py normal 5.0 > Logs/ess_interbss_path.log 2>&1 && echo ">>> ESS inter-BSS path ok" | tee -a Logs/run_all.log
python3 Analysis/analyze.py    > Logs/analysis.log 2>&1 && echo ">>> analysis ok (AWK == Python)" | tee -a Logs/run_all.log || { cat Logs/analysis.log; exit 1; }
python3 Analysis/plot_graphs.py > Logs/graphs.log 2>&1 && echo ">>> graphs ok" | tee -a Logs/run_all.log
cat Analysis/results_all.txt | sed -n 1,22p | tee -a Logs/run_all.log
echo "run_all.sh finished $(date -u '+%Y-%m-%d %H:%M:%S UTC')" | tee -a Logs/run_all.log
