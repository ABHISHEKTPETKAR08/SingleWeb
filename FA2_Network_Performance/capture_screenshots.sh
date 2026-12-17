#!/usr/bin/env bash
# =============================================================================
#  capture_screenshots.sh - GENUINE 1920x1080 screenshots of the real NAM,
#  xterm (terminal) and ImageMagick viewer windows on a virtual X display
#  (Xvfb + openbox).  Every image is an X11 screen grab (`import -window root`)
#  of a live application; nothing is drawn synthetically.
#  Prerequisites: ./setup.sh and ./run_all.sh
#  Output: Screenshots/<MISSION>/NN_name.png, Screenshots/INDEX.md,
#          Screenshots/VERIFY.txt (blank/duplicate check)
# =============================================================================
set -uo pipefail
ROOT=$(cd "$(dirname "$0")" && pwd); cd "$ROOT"
export ROOT
source tools/shot_lib.sh
start_x
S=Screenshots
mkdir -p $S/CDMA $S/GSM $S/ESS $S/COMPARISON
INDEX=$S/INDEX.md
printf "# Screenshot index (genuine X11 captures, 1920x1080)\n\n| File | Shows |\n|---|---|\n" > $INDEX
idx() { echo "| \`$1\` | $2 |" >> $INDEX; }
# first MAC-layer data transmission after time t (+0.8 ms -> radio wave in flight)
macT() { awk -v t0=$2 '$1=="s"&&$4=="MAC"&&$7=="cbr"&&$2+0>t0{printf "%.4f", $2+0.0008; exit}' $1; }
FS=12

# ------------------------------------------------------------------ CDMA
D=$S/CDMA; T=CDMA/traces
echo "== CDMA"
NAMW=1180 SIDECMD="sed -n '136,178p' CDMA/cdma.tcl" shot_nam $D/01_topology.png $T/cdma_normal.nam 0.2 0
idx CDMA/01_topology.png "Topology: live NAM (MS1-MS3 with Walsh codes W1-W3, shared medium AIR = chip sum, receiving BS = despreader) beside the cdma.tcl code that builds it"
TERMWAIT=4 shot_term $D/02_terminal_execution.png "ns cdma.tcl normal" $FS "cd CDMA && ns cdma.tcl normal && ls -la traces/cdma_normal.*"
idx CDMA/02_terminal_execution.png "Terminal: successful ns-2.35 run - Walsh matrix, orthogonality check, code assignment, SINR/BER/PER, finished traces"
shot_nam $D/03_nam_initial.png $T/cdma_normal.nam 0.9;                    idx CDMA/03_nam_initial.png "NAM initial configuration at t=0.9 s (before CBR start) with model annotation"
shot_nam $D/04_nam_active_transmission.png $T/cdma_normal.nam 5.030;     idx CDMA/04_nam_active_transmission.png "NAM t=5.03 s: all 3 MSs transmit SIMULTANEOUSLY on their code channels (code division)"
shot_nam $D/05_increased_users.png $T/cdma_users.nam 5.030;              idx CDMA/05_increased_users.png "NAM increased users: 6 MSs (W1-W6) transmitting at the same time; MAI error model active"
shot_nam $D/05b_high_traffic.png $T/cdma_traffic.nam 10.004;             idx CDMA/05b_high_traffic.png "NAM high traffic (CBR 0.01 s): code-channel queues full, overflow drops"
shot_nam $D/06_failure_code_collision.png $T/cdma_failure.nam 9.030;     idx CDMA/06_failure_code_collision.png "NAM failure 1 (t=9.03 s): code collision - MS3 re-assigned W1, MS1/MS3 packets dropped (labels show COLLISION)"
shot_nam $D/06b_failure_bs_outage.png $T/cdma_failure.nam 14.530;        idx CDMA/06b_failure_bs_outage.png "NAM failure 2 (t=14.53 s): AIR-BS link DOWN (red) - base-station outage"
shot_term $D/07_trace_file.png "cdma trace" $FS "head -n 34 CDMA/traces/cdma_normal.tr; echo '...  drop (d) events of the failure scenario:'; grep -m 12 '^d' CDMA/traces/cdma_failure.tr"
idx CDMA/07_trace_file.png "Raw NS-2 wired trace (+ - r d events, uid in last column) and error-model drop lines"
shot_term $D/08_performance_output.png "trace analyzer" $FS "awk -v nam=CDMA/traces/cdma_failure.nam -v label=cdma_failure -f Analysis/trace_analyzer.awk CDMA/traces/cdma_failure.tr; echo; head -n 8 Analysis/results_all.txt | tail -n 4; grep '^CDMA' Analysis/results_all.txt"
idx CDMA/08_performance_output.png "AWK analyser output (sent, received, lost, PDR, loss, throughput, delay, per-flow) + CDMA results table"
shot_img $D/09_performance_graphs.png Graphs/graph_cdma_scenarios.png "graph_cdma_scenarios.png";  idx CDMA/09_performance_graphs.png "CDMA performance graphs (PDR, loss, throughput, delay per scenario)"
shot_term $D/10_spreading_despreading_terminal.png "walsh_cdma_demo.py" 9 "python3 CDMA/walsh_cdma_demo.py"
idx CDMA/10_spreading_despreading_terminal.png "Walsh-Hadamard spreading/despreading demonstration: 3 and 6 users recovered without error, code collision failure, MAI PER table"
shot_img $D/11_spreading_despreading_figure.png Graphs/cdma_spreading_despreading.png "cdma_spreading_despreading.png"
idx CDMA/11_spreading_despreading_figure.png "Spreading chips per MS, composite shared-medium signal, despread correlator outputs (normal and code collision)"

# ------------------------------------------------------------------ GSM
D=$S/GSM; T=GSM/traces
echo "== GSM"
NAMW=1180 SIDECMD="sed -n '95,129p' GSM/gsm.tcl" shot_nam $D/01_topology.png $T/gsm_normal.nam 0.2 2
idx GSM/01_topology.png "Topology: live NAM (BTS red at cell centre, MS1-MS3 blue on a 150 m ring, 1000x1000 m area) beside the gsm.tcl code that builds it"
TERMWAIT=4 shot_term $D/02_terminal_execution.png "ns gsm.tcl normal" $FS "cd GSM && ns gsm.tcl normal && ls -la traces/gsm_normal.*"
idx GSM/02_terminal_execution.png "Terminal: successful ns-2.35 run with native Mac/Tdma - slot time, frame length, offered load"
shot_nam $D/03_nam_initial.png $T/gsm_normal.nam 0.9 1;                  idx GSM/03_nam_initial.png "NAM initial configuration at t=0.9 s with TDMA annotation"
shot_nam $D/04_nam_active_transmission.png $T/gsm_normal.nam $(macT $T/gsm_normal.tr 5.0) 2;  idx GSM/04_nam_active_transmission.png "NAM: an MS transmitting in its TDMA slot (radio wave circle) towards the BTS"
shot_nam $D/05_increased_users.png $T/gsm_users.nam $(macT $T/gsm_users.tr 5.0) 2;            idx GSM/05_increased_users.png "NAM increased users: 6 MSs sharing the carrier (8-slot frame incl. preamble and BTS)"
shot_nam $D/05b_high_traffic.png $T/gsm_traffic.nam $(macT $T/gsm_traffic.tr 10.0) 2;         idx GSM/05b_high_traffic.png "NAM high traffic (CBR 0.01 s): back-to-back slot use, IFQ overflow drops"
# NAM 1.15 only applies node movement while it PLAYS through the movement
# record, so start before t=8 s and play ~3.5 s of simulated time
NAMRATE=50ms shot_nam $D/06_failure_out_of_coverage.png $T/gsm_failure.nam 7.9 0 3500
idx GSM/06_failure_out_of_coverage.png "NAM failure (played from t=7.9 s, time shown in the window): MS2 (orange) has driven out of BTS coverage - radio-link failure"
TERMWAIT=4 shot_term $D/06b_failure_slot_exhaustion.png "ns gsm.tcl blocking" $FS "cd GSM && ns gsm.tcl blocking; echo \"exit status = \$?  (9 radios > 8 TDMA slots: Mac/Tdma refuses -> blocking)\""
rm -f GSM/traces/gsm_blocking.tr GSM/traces/gsm_blocking.nam
idx GSM/06b_failure_slot_exhaustion.png "Terminal: slot exhaustion - 8 MS + BTS = 9 radios > 8 slots, ns-2 Mac/Tdma aborts (GSM-style blocking)"
shot_term $D/07_trace_file.png "gsm trace" $FS "sed -n '1,12p' GSM/traces/gsm_normal.tr; echo '...'; grep -m 30 ' cbr ' GSM/traces/gsm_normal.tr"
idx GSM/07_trace_file.png "Raw NS-2 wireless trace (AGT/RTR/MAC layers, uid, cbr 512 B) of the TDMA cell"
shot_term $D/08_performance_output.png "trace analyzer" $FS "awk -v nam=GSM/traces/gsm_failure.nam -v label=gsm_failure -f Analysis/trace_analyzer.awk GSM/traces/gsm_failure.tr; echo; head -n 8 Analysis/results_all.txt | tail -n 4; grep '^GSM' Analysis/results_all.txt"
idx GSM/08_performance_output.png "AWK analyser output for the failure scenario + GSM results table"
shot_img $D/09_performance_graphs.png Graphs/graph_gsm_scenarios.png "graph_gsm_scenarios.png";  idx GSM/09_performance_graphs.png "GSM performance graphs per scenario"
shot_term $D/10_timeslot_allocation_terminal.png "tdma_slot_analysis.py" $FS "python3 GSM/tdma_slot_analysis.py normal stress"
idx GSM/10_timeslot_allocation_terminal.png "Measured time-slot allocation from the MAC trace: slot 2.4 ms, frame 5 slots (3 MS) / 8 slots (6 MS), one fixed slot per MS"
shot_img $D/11_timeslot_allocation_figure.png Graphs/gsm_tdma_slot_allocation.png "gsm_tdma_slot_allocation.png"
idx GSM/11_timeslot_allocation_figure.png "Time-slot allocation chart (MAC transmissions vs time, measured frame boundaries)"

# ------------------------------------------------------------------ ESS
D=$S/ESS; T=ESS/traces
echo "== ESS"
NAMW=1180 SIDEFS=9 SIDECMD="sed -n '116,176p' ESS/ess.tcl" shot_nam $D/01_topology.png $T/ess_normal.nam 0.2 2
idx ESS/01_topology.png "Topology: live NAM (SERVER - DS-SWITCH wired DS - AP1/AP2, BSS1 STAs green, BSS2 STAs magenta) beside the ess.tcl code that builds it"
TERMWAIT=4 shot_term $D/02_terminal_execution.png "ns ess.tcl normal" $FS "cd ESS && ns ess.tcl normal && ls -la traces/ess_normal.*"
idx ESS/02_terminal_execution.png "Terminal: successful run - hierarchical address domains, flows (uplink + inter-BSS)"
shot_nam $D/03_nam_initial.png $T/ess_normal.nam 0.9 2;                  idx ESS/03_nam_initial.png "NAM initial configuration at t=0.9 s (DSDV route set-up inside each BSS) with ESS annotation"
shot_nam $D/04_nam_active_transmission.png $T/ess_normal.nam $(macT $T/ess_normal.tr 5.0) 2;  idx ESS/04_nam_active_transmission.png "NAM: 802.11 transmission STA->AP inside a BSS"
shot_nam $D/05_increased_users.png $T/ess_users.nam $(macT $T/ess_users.tr 5.0) 2;            idx ESS/05_increased_users.png "NAM increased users: 4 STAs per BSS, 6 transmitters"
shot_nam $D/05b_high_traffic.png $T/ess_stress.nam $(macT $T/ess_stress.tr 10.0) 2;           idx ESS/05b_high_traffic.png "NAM high traffic + 6 transmitters: contention, IFQ drops"
shot_nam $D/06_failure_ds_link_down.png $T/ess_failure.nam 9.0 2;        idx ESS/06_failure_ds_link_down.png "NAM failure (t=9 s): DS link AP1-DS-SWITCH DOWN (red), BSS1 isolated from server and BSS2"
shot_term $D/07_trace_file.png "ess trace" $FS "sed -n '1,8p' ESS/traces/ess_normal.tr; echo '...'; grep -m 32 ' cbr ' ESS/traces/ess_normal.tr"
idx ESS/07_trace_file.png "Raw mixed wired-cum-wireless trace: 802.11 MAC/AGT lines and wired DS (+ - r) lines with hierarchical addresses"
shot_term $D/08_performance_output.png "trace analyzer" $FS "awk -v nam=ESS/traces/ess_failure.nam -v label=ess_failure -f Analysis/trace_analyzer.awk ESS/traces/ess_failure.tr; echo; head -n 8 Analysis/results_all.txt | tail -n 4; grep '^ESS' Analysis/results_all.txt"
idx ESS/08_performance_output.png "AWK analyser output (DS-link failure) + ESS results table"
shot_img $D/09_performance_graphs.png Graphs/graph_ess_scenarios.png "graph_ess_scenarios.png";  idx ESS/09_performance_graphs.png "ESS performance graphs per scenario"
shot_term $D/10_inter_bss_terminal.png "inter_bss_path.py" $FS "python3 ESS/inter_bss_path.py normal 5.0"
idx ESS/10_inter_bss_terminal.png "One inter-BSS packet followed by uid: B1-STA2 -> AP1 -> DS-SWITCH -> AP2 -> B2-STA2 (raw trace lines)"
TDS=$(awk '$1=="+" && $3==2 && $4==1 && $5=="cbr" && $9=="1.0.2.0" && $2>5.0 {printf "%.4f", $2+0.0006; exit}' $T/ess_normal.tr)
shot_nam $D/11_inter_bss_nam.png $T/ess_normal.nam $TDS 2;               idx ESS/11_inter_bss_nam.png "NAM t=${TDS} s: inter-BSS packet on the wired distribution system (AP1 -> DS-SWITCH)"

# ------------------------------------------------------------------ comparison
D=$S/COMPARISON
echo "== COMPARISON"
shot_term $D/01_results_table.png "results" $FS "sed -n '1,21p' Analysis/results_all.txt; echo; cat Analysis/crosscheck.txt"
idx COMPARISON/01_results_table.png "Measured results of all 15 scenarios + AWK vs Python cross-check (all MATCH)"
shot_img $D/02_dashboard_all_metrics.png Graphs/graph_dashboard_all_metrics.png "graph_dashboard_all_metrics.png"; idx COMPARISON/02_dashboard_all_metrics.png "PDR, loss, throughput, delay - all missions x all scenarios"
shot_img $D/03_failure_timeseries.png Graphs/graph_failure_timeseries.png "graph_failure_timeseries.png";       idx COMPARISON/03_failure_timeseries.png "Throughput vs time, normal vs failure, for each mission"
shot_img $D/04_traffic_load.png Graphs/graph_traffic_load_effect.png "graph_traffic_load_effect.png";          idx COMPARISON/04_traffic_load.png "Offered vs delivered throughput (traffic load / saturation)"
shot_img $D/05_node_count.png Graphs/graph_node_count_effect.png "graph_node_count_effect.png";               idx COMPARISON/05_node_count.png "Effect of 3 vs 6 transmitters at both loads"

python3 tools/verify_screenshots.py | tee $S/VERIFY.txt
