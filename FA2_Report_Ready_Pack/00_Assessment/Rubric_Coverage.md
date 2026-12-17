# Rubric coverage: where each marking criterion is evidenced

All paths are relative to the pack root.

| Criterion (marks) | What was implemented | Evidence in this pack |
|---|---|---|
| **Topology and NS-2 scripts (10)** | Three commented NS-2.35 Tcl scripts, each with 5 scenarios selected by argument: CDMA-inspired (MS, shared medium AIR, BS), GSM-inspired (BTS + MS, native Mac/Tdma), ESS (2 BSS, 2 APs, STAs, wired DS, server, hierarchical addressing) | `01_CDMA/cdma.tcl`, `02_GSM/gsm.tcl`, `03_ESS/ess.tcl`; `01_CDMA/Network_Configuration.md`, `02_GSM/Network_Configuration.md`, `03_ESS/Network_Configuration.md`; `01_CDMA/Topology.png`, `02_GSM/Topology.png`, `03_ESS/Topology.png`; terminal runs in `01_CDMA/Screenshots/CDMA_02_Terminal_Execution.png`, `02_GSM/Screenshots/GSM_02_Terminal_Execution.png`, `03_ESS/Screenshots/ESS_02_Terminal_Execution.png` |
| **Traffic generation (10)** | UDP agents + CBR (512 B, 0.05 s / 0.01 s, 3 / 6 sources, staggered start at 1.0 s, stop at 18.0 s, 2 s drain); uplinks and inter-BSS flows in both directions | the scripts above; flow tables in each `Network_Configuration.md`; offered vs delivered in `04_Performance_Analysis/Comparative_Graphs/graph_traffic_load_effect.png` |
| **NAM, packet observation, modification/failure (15)** | Genuine NAM captures: initial state, active transmission, more users, more traffic, failures (code collision, BS outage, MS out of coverage, TDMA slot exhaustion, DS link down); raw trace views; slot-allocation and inter-BSS packet tracking | `SCREENSHOT_INDEX.md`; the `Screenshots/` folder of each mission; `05_Discussion/Network_Failure_Analysis.md`; `01_CDMA/Trace_Excerpts.txt`, `02_GSM/Trace_Excerpts.txt`, `03_ESS/Trace_Excerpts.txt` |
| **Trace analysis and performance calculations (15)** | Reusable AWK analyser (unique uid, excludes routing, ARP and duplicates) with an independent Python cross-check (15/15 match); TXT/CSV results; worked calculations; 14 graphs at 300 DPI | `04_Performance_Analysis/trace_analyzer.awk`, `04_Performance_Analysis/analyze.py`, `04_Performance_Analysis/crosscheck.txt`, `04_Performance_Analysis/results_all.csv`, `04_Performance_Analysis/Formulas.md`, `04_Performance_Analysis/Sample_Calculations.md`, `04_Performance_Analysis/Comparative_Graphs/graph_dashboard_all_metrics.png` |

## Mandatory screenshots (per mission)
| # | Item | CDMA | GSM | ESS |
|---|---|---|---|---|
| 1 | Topology | `01_CDMA/Topology.png` | `02_GSM/Topology.png` | `03_ESS/Topology.png` |
| 2 | Terminal execution | `01_CDMA/Screenshots/CDMA_02_Terminal_Execution.png` | `02_GSM/Screenshots/GSM_02_Terminal_Execution.png` | `03_ESS/Screenshots/ESS_02_Terminal_Execution.png` |
| 3 | NAM initial | `01_CDMA/Screenshots/CDMA_03_NAM_Initial_Configuration.png` | `02_GSM/Screenshots/GSM_03_NAM_Initial_Configuration.png` | `03_ESS/Screenshots/ESS_03_NAM_Initial_Configuration.png` |
| 4 | NAM active transmission | `01_CDMA/Screenshots/CDMA_04_NAM_Active_Transmission.png` | `02_GSM/Screenshots/GSM_04_NAM_Active_Transmission.png` | `03_ESS/Screenshots/ESS_04_NAM_Active_Transmission.png` |
| 5 | Increased nodes / traffic | `01_CDMA/Screenshots/CDMA_05_NAM_Increased_Users_6MS.png`, `01_CDMA/Screenshots/CDMA_06_NAM_High_Traffic.png` | `02_GSM/Screenshots/GSM_05_NAM_Increased_Users_6MS.png`, `02_GSM/Screenshots/GSM_06_NAM_High_Traffic.png` | `03_ESS/Screenshots/ESS_05_NAM_Increased_Users_6TX.png`, `03_ESS/Screenshots/ESS_06_NAM_High_Traffic_Stress.png` |
| 6 | Modification / failure | `01_CDMA/Screenshots/CDMA_07_NAM_Failure_Code_Collision.png`, `01_CDMA/Screenshots/CDMA_08_NAM_Failure_BS_Link_Outage.png` | `02_GSM/Screenshots/GSM_07_NAM_Failure_Out_of_Coverage.png`, `02_GSM/Screenshots/GSM_08_Terminal_Failure_Slot_Exhaustion.png` | `03_ESS/Screenshots/ESS_07_NAM_Failure_DS_Link_Down.png` |
| 7 | Raw trace | `01_CDMA/Screenshots/CDMA_09_Raw_Trace_File.png` | `02_GSM/Screenshots/GSM_09_Raw_Trace_File.png` | `03_ESS/Screenshots/ESS_08_Raw_Trace_File.png` |
| 8 | Performance output | `01_CDMA/Screenshots/CDMA_10_Performance_Calculation_Output.png` | `02_GSM/Screenshots/GSM_10_Performance_Calculation_Output.png` | `03_ESS/Screenshots/ESS_09_Performance_Calculation_Output.png` |
| 9 | Comparison graphs | `01_CDMA/Screenshots/CDMA_11_Performance_Graphs.png` | `02_GSM/Screenshots/GSM_11_Performance_Graphs.png` | `03_ESS/Screenshots/ESS_10_Performance_Graphs.png` |
| + | Mission-specific | spreading/despreading: `01_CDMA/Screenshots/CDMA_12_Spreading_Despreading_Terminal.png`, `01_CDMA/Screenshots/CDMA_13_Spreading_Despreading_Figure.png` | time-slot allocation: `02_GSM/Screenshots/GSM_12_Timeslot_Allocation_Terminal.png`, `02_GSM/Screenshots/GSM_13_Timeslot_Allocation_Figure.png` | inter-BSS: `03_ESS/Screenshots/ESS_11_Inter_BSS_Path_Terminal.png`, `03_ESS/Screenshots/ESS_12_Inter_BSS_NAM.png` |

The cross-mission comparison screenshots are in `04_Performance_Analysis/Screenshots/`.

## Deliverables checklist (from the brief)
| Deliverable | Status / location |
|---|---|
| Complete project ZIP | `FA2_Complete_Project.zip` (repository root) |
| Separate screenshots ZIP | `FA2_Screenshots.zip` (repository root) |
| Comparative results CSV | `04_Performance_Analysis/results_all.csv` |
| High-resolution graphs | 14 PNG at 300 DPI: the `Graphs/` folder of each mission and `04_Performance_Analysis/Comparative_Graphs/` |
| Execution logs and reproduction commands | `07_Logs/`, `06_Execution_Scripts/`, the `Execution_Procedure.md` of each mission |
| Screenshot index | `SCREENSHOT_INDEX.md` |
| VALIDATION.md | `VALIDATION.md` |
| Report, PDF, DOCX, PPT, viva | **not produced** (excluded by the brief); this pack is the input for writing them |
