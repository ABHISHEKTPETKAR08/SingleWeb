# Screenshot index (genuine X11 captures, 1920x1080)

| File | Shows |
|---|---|
| `CDMA/01_topology.png` | Topology: live NAM (MS1-MS3 with Walsh codes W1-W3, shared medium AIR = chip sum, receiving BS = despreader) beside the cdma.tcl code that builds it |
| `CDMA/02_terminal_execution.png` | Terminal: successful ns-2.35 run - Walsh matrix, orthogonality check, code assignment, SINR/BER/PER, finished traces |
| `CDMA/03_nam_initial.png` | NAM initial configuration at t=0.9 s (before CBR start) with model annotation |
| `CDMA/04_nam_active_transmission.png` | NAM t=5.03 s: all 3 MSs transmit SIMULTANEOUSLY on their code channels (code division) |
| `CDMA/05_increased_users.png` | NAM increased users: 6 MSs (W1-W6) transmitting at the same time; MAI error model active |
| `CDMA/05b_high_traffic.png` | NAM high traffic (CBR 0.01 s): code-channel queues full, overflow drops |
| `CDMA/06_failure_code_collision.png` | NAM failure 1 (t=9.03 s): code collision - MS3 re-assigned W1, MS1/MS3 packets dropped (labels show COLLISION) |
| `CDMA/06b_failure_bs_outage.png` | NAM failure 2 (t=14.53 s): AIR-BS link DOWN (red) - base-station outage |
| `CDMA/07_trace_file.png` | Raw NS-2 wired trace (+ - r d events, uid in last column) and error-model drop lines |
| `CDMA/08_performance_output.png` | AWK analyser output (sent, received, lost, PDR, loss, throughput, delay, per-flow) + CDMA results table |
| `CDMA/09_performance_graphs.png` | CDMA performance graphs (PDR, loss, throughput, delay per scenario) |
| `CDMA/10_spreading_despreading_terminal.png` | Walsh-Hadamard spreading/despreading demonstration: 3 and 6 users recovered without error, code collision failure, MAI PER table |
| `CDMA/11_spreading_despreading_figure.png` | Spreading chips per MS, composite shared-medium signal, despread correlator outputs (normal and code collision) |
| `GSM/01_topology.png` | Topology: live NAM (BTS red at cell centre, MS1-MS3 blue on a 150 m ring, 1000x1000 m area) beside the gsm.tcl code that builds it |
| `GSM/02_terminal_execution.png` | Terminal: successful ns-2.35 run with native Mac/Tdma - slot time, frame length, offered load |
| `GSM/03_nam_initial.png` | NAM initial configuration at t=0.9 s with TDMA annotation |
| `GSM/04_nam_active_transmission.png` | NAM: an MS transmitting in its TDMA slot (radio wave circle) towards the BTS |
| `GSM/05_increased_users.png` | NAM increased users: 6 MSs sharing the carrier (8-slot frame incl. preamble and BTS) |
| `GSM/05b_high_traffic.png` | NAM high traffic (CBR 0.01 s): back-to-back slot use, IFQ overflow drops |
| `GSM/06_failure_out_of_coverage.png` | NAM failure (played from t=7.9 s, time shown in the window): MS2 (orange) has driven out of BTS coverage - radio-link failure |
| `GSM/06b_failure_slot_exhaustion.png` | Terminal: slot exhaustion - 8 MS + BTS = 9 radios > 8 slots, ns-2 Mac/Tdma aborts (GSM-style blocking) |
| `GSM/07_trace_file.png` | Raw NS-2 wireless trace (AGT/RTR/MAC layers, uid, cbr 512 B) of the TDMA cell |
| `GSM/08_performance_output.png` | AWK analyser output for the failure scenario + GSM results table |
| `GSM/09_performance_graphs.png` | GSM performance graphs per scenario |
| `GSM/10_timeslot_allocation_terminal.png` | Measured time-slot allocation from the MAC trace: slot 2.4 ms, frame 5 slots (3 MS) / 8 slots (6 MS), one fixed slot per MS |
| `GSM/11_timeslot_allocation_figure.png` | Time-slot allocation chart (MAC transmissions vs time, measured frame boundaries) |
| `ESS/01_topology.png` | Topology: live NAM (SERVER - DS-SWITCH wired DS - AP1/AP2, BSS1 STAs green, BSS2 STAs magenta) beside the ess.tcl code that builds it |
| `ESS/02_terminal_execution.png` | Terminal: successful run - hierarchical address domains, flows (uplink + inter-BSS) |
| `ESS/03_nam_initial.png` | NAM initial configuration at t=0.9 s (DSDV route set-up inside each BSS) with ESS annotation |
| `ESS/04_nam_active_transmission.png` | NAM: 802.11 transmission STA->AP inside a BSS |
| `ESS/05_increased_users.png` | NAM increased users: 4 STAs per BSS, 6 transmitters |
| `ESS/05b_high_traffic.png` | NAM high traffic + 6 transmitters: contention, IFQ drops |
| `ESS/06_failure_ds_link_down.png` | NAM failure (t=9 s): DS link AP1-DS-SWITCH DOWN (red), BSS1 isolated from server and BSS2 |
| `ESS/07_trace_file.png` | Raw mixed wired-cum-wireless trace: 802.11 MAC/AGT lines and wired DS (+ - r) lines with hierarchical addresses |
| `ESS/08_performance_output.png` | AWK analyser output (DS-link failure) + ESS results table |
| `ESS/09_performance_graphs.png` | ESS performance graphs per scenario |
| `ESS/10_inter_bss_terminal.png` | One inter-BSS packet followed by uid: B1-STA2 -> AP1 -> DS-SWITCH -> AP2 -> B2-STA2 (raw trace lines) |
| `ESS/11_inter_bss_nam.png` | NAM t=5.0099 s: inter-BSS packet on the wired distribution system (AP1 -> DS-SWITCH) |
| `COMPARISON/01_results_table.png` | Measured results of all 15 scenarios + AWK vs Python cross-check (all MATCH) |
| `COMPARISON/02_dashboard_all_metrics.png` | PDR, loss, throughput, delay - all missions x all scenarios |
| `COMPARISON/03_failure_timeseries.png` | Throughput vs time, normal vs failure, for each mission |
| `COMPARISON/04_traffic_load.png` | Offered vs delivered throughput (traffic load / saturation) |
| `COMPARISON/05_node_count.png` | Effect of 3 vs 6 transmitters at both loads |
