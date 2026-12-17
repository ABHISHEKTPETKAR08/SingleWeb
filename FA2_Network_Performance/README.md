# FA-2: The Network Performance Quest — NS-2.35

These are three missions run in NS-2.35 (Ubuntu `ns2 2.35+dfsg-5build2`, `nam 1.15`). The repository holds the trace files, the measured metrics, the graphs and genuine NAM and terminal screenshots for each mission.
Results are deterministic: the RNG seed is fixed at 12345, and re-running reproduces every number below exactly.

| Mission | Model | NS-2.35 building blocks | Label used everywhere |
|---|---|---|---|
| 1 CDMA | Uplink with N mobile stations (MS). Each MS has its own orthogonal Walsh-Hadamard code (SF = 16), and all MSs transmit at the same time onto a shared medium node (AIR) that feeds the receiving BS. | Per-user code-channel links (3.84 Mcps / 16 = 240 kb/s, 20 ms TTI) and an `ErrorModel` on every code channel. Its PER comes from multiple-access interference (MAI): SINR = 1/(α(N−1)/SF + 1/(Eb/N0)), BER = Q(√(2·SINR)). | **CDMA-inspired**: ns-2.35 has no `Mac/Cdma` |
| 2 GSM | A BTS plus N MSs sharing one carrier in time, with one slot per radio per frame. | Native **`Mac/Tdma`**: a preamble slot plus one slot per radio, at most 8 radios. Also `DumbAgent`, TwoRayGround and OmniAntenna. | **GSM-inspired**: ns-2.35 has no GSM stack |
| 3 ESS | Two BSSs (AP1, AP2) with several STAs each. A wired distribution system (DS switch) connects them to a destination server. | Native **`Mac/802_11`** in a wired-cum-wireless setup: hierarchical addressing (3 domains), APs as base-station nodes, each STA registered to its AP, and two separate RF channels. | **IEEE 802.11 ESS** (infrastructure, *not* ad hoc) |

Common settings for all missions: 20 s simulation, CBR from 1.0 s to 18.0 s (a 2 s drain), 512 B UDP/CBR packets, interval 0.05 s (normal) or 0.01 s (high traffic), 3 or 6 transmitters, queue limit 50, 1000 × 1000 m area, TwoRayGround and OmniAntenna for the wireless models, seed 12345.

Each mission has five scenarios: `normal`, `users` (6 transmitters), `traffic` (CBR 0.01 s), `stress` (6 transmitters at 0.01 s) and `failure`.
| Mission | Failure scenario |
|---|---|
| CDMA | 8–12 s: code collision (MS3 is re-assigned W1, so MS1 and MS3 become undecodable). 14–16 s: the AIR→BS link is down (base-station outage). |
| GSM | MS2 drives out of the BTS's coverage at 8 s (radio-link failure) and returns at 14 s. A separate `blocking` run uses 8 MS + BTS = 9 radios, more than the 8 slots, so `Mac/Tdma` refuses the cell (slot exhaustion). |
| ESS | The DS link AP1–DS-switch is down from 8 s to 12 s, which isolates BSS1. |

## Directory layout

```
FA2_Network_Performance/
├── setup.sh                 install ns2, nam, gawk, python3/matplotlib, Xvfb/openbox/xterm/xdotool/imagemagick (+ NAM Tk fix)
├── run_all.sh               run all 15 scenarios + blocking demo + mission extras + analysis + graphs  (≈15 s)
├── capture_screenshots.sh   genuine 1920x1080 X11 screenshots of real NAM / xterm / image windows (≈4 min)
├── run_nam.sh               open any .nam file in the real NAM GUI (applies the Tk fix)
├── CDMA/  cdma.tcl, walsh_cdma_demo.py (spreading/despreading maths), traces/*.tr|*.nam, results/
├── GSM/   gsm.tcl, tdma_slot_analysis.py (slot allocation measured from the MAC trace), traces/, results/
├── ESS/   ess.tcl, inter_bss_path.py (one inter-BSS packet followed hop by hop), traces/, results/
├── Analysis/ trace_analyzer.awk (reusable analyser), analyze.py (runs it + independent Python cross-check),
│             plot_graphs.py, results_all.csv|txt (COMPARATIVE RESULTS), timeseries.csv, crosscheck.txt
├── Graphs/   14 PNG graphs, 300 DPI
├── Screenshots/ CDMA/ GSM/ ESS/ COMPARISON/ (43 PNG), INDEX.md (what each shows), VERIFY.txt
├── Logs/     one log per simulation run, run_all.log, analysis/graph/capture logs
└── tools/    shot_lib.sh (capture helpers), verify_screenshots.py (blank/duplicate check),
              check_nam_opens.sh (opens all 15 .nam files in NAM)
```

## Reproduce

```bash
./setup.sh
```
```bash
./run_all.sh
```
```bash
./capture_screenshots.sh
```
```bash
./run_nam.sh ESS/traces/ess_normal.nam
```
To run a single scenario by hand (from the mission directory):
```bash
cd CDMA && ns cdma.tcl failure
```
```bash
awk -v nam=CDMA/traces/cdma_failure.nam -v label=cdma_failure -f Analysis/trace_analyzer.awk CDMA/traces/cdma_failure.tr
```
On a desktop with a real display, `nam` works as is. The Tk fix in `run_nam.sh` is only needed for NAM 1.15 with Tk 8.6.14; see VALIDATION.md.

## Metric definitions (Analysis/trace_analyzer.awk)
- Packets are counted by **unique application-layer packet ID** (`uid`), for CBR packets only. Routing, ARP and MAC control packets are excluded, and duplicate receptions are counted separately and ignored.
- **Wireless traces (GSM, ESS):** *sent* is the first `AGT s` of a uid; *received* is the first `AGT r`. **Wired traces (CDMA):** *sent* is the first event of the uid at the source node, which also covers packets dropped before they are queued; *received* is the `r` event at the destination node. In ESS, wired DS hops are traced too, but only the AGT events count.
- PDR = recv/sent·100. Loss % = (sent−recv)/sent·100.
- Throughput (kbps) = recv bytes·8 / (duration·1000), where duration is the time from the first transmission to the last reception.
- Average E2E delay (ms) is the mean over received packets of (receive time − send time).
- `analyze.py` re-implements the same rules in Python, independently of the AWK script. All 15 scenarios **MATCH** (`Analysis/crosscheck.txt`).

## Measured results (Analysis/results_all.csv)

| Mission | Scenario | Tx | Interval (s) | Sent | Recv | Lost | PDR % | Loss % | Throughput (kbps) | Delay (ms) |
|---|---|---|---|---|---|---|---|---|---|---|
| CDMA | normal | 3 | 0.05 | 1020 | 1020 | 0 | 100.00 | 0.00 | 245.70 | 48.133 |
| CDMA | users | 6 | 0.05 | 2040 | 1811 | 229 | 88.77 | 11.23 | 436.01 | 48.133 |
| CDMA | traffic | 3 | 0.01 | 5100 | 3135 | 1965 | 61.47 | 38.53 | 718.51 | 832.158 |
| CDMA | stress | 6 | 0.01 | 10198 | 6268 | 3930 | 61.46 | 38.54 | 1436.31 | 818.840 |
| CDMA | failure | 3 | 0.05 | 1020 | 739 | 281 | 72.45 | 27.55 | 178.01 | 48.133 |
| GSM | normal | 3 | 0.05 | 1020 | 1020 | 0 | 100.00 | 0.00 | 246.11 | 16.246 |
| GSM | users | 6 | 0.05 | 2040 | 2033 | 7 | 99.66 | 0.34 | 490.11 | 22.876 |
| GSM | traffic | 3 | 0.01 | 5100 | 4384 | 716 | 85.96 | 14.04 | 1020.98 | 539.354 |
| GSM | stress | 6 | 0.01 | 10198 | 5564 | 4634 | 54.56 | 45.44 | 1269.63 | 908.887 |
| GSM | failure | 3 | 0.05 | 1020 | 891 | 129 | 87.35 | 12.65 | 214.98 | 16.360 |
| ESS | normal | 3 | 0.05 | 1020 | 1020 | 0 | 100.00 | 0.00 | 246.25 | 7.562 |
| ESS | users | 6 | 0.05 | 2040 | 2039 | 1 | 99.95 | 0.05 | 492.07 | 8.998 |
| ESS | traffic | 3 | 0.01 | 5100 | 5100 | 0 | 100.00 | 0.00 | 1228.40 | 8.617 |
| ESS | stress | 6 | 0.01 | 10198 | 7233 | 2965 | 70.93 | 29.07 | 1656.68 | 758.645 |
| ESS | failure | 3 | 0.05 | 1020 | 860 | 160 | 84.31 | 15.69 | 207.63 | 7.466 |

### What the numbers show (all checked against the traces)

**CDMA**
- With 3 users the MAI-based PER is about 0.0002, so PDR is 100 %.
- With 6 users the PER rises to 0.1246 (analytic). The measured loss is 11.23 %, and every drop is an error-model drop on the code channels.
- At 0.01 s each user offers 409.6 kb/s, which is more than the 240 kb/s code channel. The code-channel queues overflow and throughput caps at 3 × 240 kb/s ≈ 718.5 kb/s.
- In the failure run, the code collision drops 159 packets of MS1 and MS3; the remaining losses come from the base-station outage.

**GSM**
- The measured TDMA slot is 2.4 ms. The frame is 12 ms (5 slots) with 3 MSs and 19.2 ms (8 slots) with 6 MSs, which allows at most 83.3 or 52.1 packets/s per MS.
- At 100 packets/s offered, throughput saturates at the slot capacity: 1021 kb/s ≈ 3 × 83.3 × 4096 bit, and 1270 kb/s ≈ 6 × 52.1 × 4096 bit. The losses are IFQ overflows.
- In the failure run, MS2's packets are sent while it is out of range and never received (−12.65 % PDR).

**ESS**
- The 802.11 DCF carries the normal, users and traffic loads with about 100 % PDR.
- Under stress each BSS carries four 409.6 kb/s streams (three uplinks plus one AP downlink, about 1.64 Mb/s). That is more than 2 Mb/s DCF with RTS/CTS/ACK overhead can deliver, so the interface queues overflow, losing 29 %.
- When the DS link is down, BSS1 is cut off for 4 s (−15.7 % PDR).
- `ESS/results/ess_normal_interbss_path.txt` follows one inter-BSS packet, uid 250: STA → AP1 → DS-switch → AP2 → STA in 9.656 ms.

## Graphs (Graphs/, 300 DPI)
`graph_pdr`, `graph_loss`, `graph_throughput`, `graph_delay` (all missions × scenarios), `graph_dashboard_all_metrics`, `graph_node_count_effect` (3 vs 6 transmitters), `graph_traffic_load_effect` (offered vs delivered), `graph_failure_timeseries` (normal vs failure throughput over time), `graph_{cdma,gsm,ess}_scenarios`, `cdma_spreading_despreading`, `cdma_mai_per_vs_users`, `gsm_tdma_slot_allocation`.

## Screenshots
There are 43 genuine captures in `Screenshots/`, covering all 9 mandatory views per mission. Extra views cover CDMA spreading/despreading, GSM time-slot allocation and ESS inter-BSS communication.
Each capture is an `import -window root` grab of real NAM, xterm or ImageMagick windows on Xvfb (1920 × 1080). See `Screenshots/INDEX.md`.
`Screenshots/VERIFY.txt` records the automatic check: correct size, not blank, and no exact or near duplicates (full-resolution pixel comparison).

Archives are in the repository root:
- `FA2_Complete_Project.zip`: this whole project.
- `FA2_Screenshots.zip`: the 43 screenshots, renamed by mission with an INDEX.md.
- `FA2_Report_Ready_Pack.zip`: the evidence pack for writing the report, also unpacked in `FA2_Report_Ready_Pack/`.
