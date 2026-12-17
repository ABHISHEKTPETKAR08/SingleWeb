> Copied unchanged from the complete project (FA2_Network_Performance/VALIDATION.md). Paths in this file are relative to that project folder (FA2_Complete_Project.zip). In this pack, logs are in 07_Logs/, results in 04_Performance_Analysis/ and the mission folders, and screenshots are renamed as listed in SCREENSHOT_INDEX.md.

# VALIDATION: what was tested, what was not, and what NS-2.35 cannot do

Environment: Ubuntu 24.04.5 LTS container, `ns2 2.35+dfsg-5build2`, `nam 1.15-6`, GNU Awk 5.2.1, Python 3.13, matplotlib 3.11.2, numpy 2.5.3, Pillow 13.0.0. Screenshots were taken on Xvfb :99 (1920×1080×24) with openbox.

## 1. Tested and passed

| Item | Evidence |
|---|---|
| All 15 scenarios (3 missions × normal/users/traffic/stress/failure) run with exit 0 | `Logs/run_all.log`, `Logs/<mission>_<scenario>.log` |
| GSM `blocking` scenario aborts as intended (exit 255, "Too many nodes taking part in the simulations, aborting...") | `Logs/gsm_blocking.log`, `Screenshots/GSM/06b_failure_slot_exhaustion.png` |
| Same results on every run (fixed seed 12345): `run_all.sh` was run again after the screenshots were captured, and `results_all.csv` was byte-identical to the previous run | `Analysis/results_all.csv` |
| AWK analyser and an independent Python parser agree on sent, received, throughput and delay for all 15 scenarios | `Analysis/crosscheck.txt` (15 × MATCH) |
| Every unique packet ID is accounted for: received + lost = sent, and duplicates are counted separately (0 in all runs) | `*/results/*_metrics.txt` |
| CDMA: the Walsh matrix is orthogonal (W·Wᵀ = 16·I), and spreading → chip sum → despreading recovers every bit for 3 and 6 users. A code collision corrupts MS1 and MS3 and leaves the other users intact. | `CDMA/results/cdma_spreading_demo.txt`, `Graphs/cdma_spreading_despreading.png` |
| CDMA: measured loss matches the analytic MAI model. 6 users: analytic PER 12.46 %, measured loss 11.23 %. 3 users: PER 0.02 %, measured 0 %. | `CDMA/results/cdma_users_metrics.txt` |
| GSM: slot allocation measured from the MAC trace: slot 2.4 ms, frame 5 slots / 12 ms (3 MS) and 8 slots / 19.2 ms (6 MS). Each MS uses one fixed slot index in 100 % of its transmissions. This matches the theory (600 B × 8 / 2 Mb/s; preamble + BTS + N MS slots). | `GSM/results/gsm_{normal,stress}_slots.txt`, `Graphs/gsm_tdma_slot_allocation.png` |
| GSM: saturated throughput matches slot capacity: 3 × 83.33 × 4096 bit = 1024 kb/s vs 1021 measured, and 6 × 52.08 × 4096 bit = 1280 kb/s vs 1270 measured. | `Analysis/results_all.txt` |
| ESS: an inter-BSS packet is relayed STA → AP1 → wired DS → AP2 → STA (raw trace lines for uid 250, 9.656 ms end-to-end). No STA ever forwards for another STA. | `ESS/results/ess_normal_interbss_path.txt`, `Screenshots/ESS/10_*`, `11_*` |
| NAM opens every trace file (15/15) | `tools/check_nam_opens.sh` → `Logs/nam_open_check.log`; rendered views in `Screenshots/*/0[3-6]*.png` |
| 43 screenshots: all 1920×1080, none blank, no exact duplicates (MD5), no near duplicates (full-resolution pixel comparison: every pair differs in more than 0.1 % of pixels; the closest pair, ESS 03 vs 04, differs in 4564 px) | `Screenshots/VERIFY.txt` |
| Each screenshot was inspected visually: topology, active transmission, failure state and graph content are all visible | `Screenshots/INDEX.md` |
| `setup.sh` was run in this container (idempotent: apt packages, matplotlib, NAM Tk fix) | `Logs/setup.log` |

## 2. Not natively supported by NS-2.35: modelled and labelled

| Topic | What NS-2.35 offers | What was done |
|---|---|---|
| **CDMA** | No CDMA MAC/PHY. `new Mac/Cdma` returns "invalid command name". | The model is labelled **CDMA-inspired**. Each user has a dedicated code-channel link (chip rate / SF). An AIR node stands for the shared medium and feeds the BS. An `ErrorModel` per code channel uses the MAI PER formula. Chip-level spreading and despreading are shown mathematically in `walsh_cdma_demo.py`, not inside ns-2. The orthogonality-loss factor α = 0.30 and Eb/N0 = 15 dB are **assumed** parameters, not measured. Power control is ideal. There is no fading, soft handover or rake receiver. 802.11 is **not** used for CDMA. |
| **GSM** | No GSM stack. The native `Mac/Tdma` (static slots, preamble, max 8 radios) is available. | The model is labelled **GSM-inspired** and uses the native `Mac/Tdma`. The carrier rate is scaled to 2 Mb/s with 600 B slots so that one slot carries one 512 B IP packet. Real GSM uses 270.833 kb/s with 156.25-bit bursts. Not modelled: uplink/downlink frequency pairs, frequency hopping, control channels (BCCH/RACH), handover, power control. |
| **ESS association** | The optional ns-2.35 802.11 infrastructure mode (`$mac ap`, `ScanType`, beacons) exists but is fragile. | It was **tested and rejected**. In wired-cum-wireless mode, BSS1's ARP never resolved (0 packets delivered), and reordering the node creation crashed `Simulator::populate_hier_classifiers` with a segmentation fault. The standard ns-2 **base-station** model was used instead: APs are base-station nodes with `-wiredRouting ON`, each STA is bound to its AP with `base-station`, and hierarchical addressing gives one domain per BSS. 802.11 DCF data transmission is real. Beacons, probing and authentication/association frames are **not** simulated. DSDV runs inside each BSS (STA ↔ AP only). Its routing packets are excluded from all metrics. |
| Separate BSS channels | A `Channel` object | Two `Channel` objects stand for non-overlapping RF channels (for example, channels 1 and 6), so AP1 and AP2 do not interfere. |

## 3. Known limitations and caveats

1. **Link-down losses are not traced as `d` events.** When ns-2 `rtmodel` takes a link down (CDMA AIR–BS, ESS AP1–DS), the dropped packets are not written as drop lines. Likewise, GSM packets sent out of range fall below RXThresh at the BTS and are silently discarded. The analyser therefore computes lost packets as sent − received (unique IDs), not from drop lines. The per-reason drop table in the metrics files lists only the traced drops.
2. **ARP drops:** a few first packets per flow are dropped at the IFQ while ARP resolves: GSM `users` 7, ESS `users` 1. This is normal ns-2 behaviour, and these packets count as losses.
3. **Throughput window:** duration runs from the first transmission to the last reception (about 17 s), not the nominal 20 s.
4. **CDMA high-traffic delay (about 830 ms)** is queueing delay on the 240 kb/s code channels. The 409.6 kb/s offered per user exceeds the channel rate, so with a queue of 50 packets the queues stay full.

## 4. NAM-specific issues found and fixed (they affect only the display, not the results)

| Issue | Fix |
|---|---|
| NAM 1.15 aborted at start with only "nam: ". gdb showed the cause: tclcl replaces `source` with a one-argument proc, while Tk 8.6.14 calls `source -encoding utf-8`. | `setup.sh` creates a private copy of the Tk library with `-encoding utf-8` removed, and a byte-patched copy of `libtclcl.so.1`. NAM uses them through `TK_LIBRARY`/`LD_LIBRARY_PATH` (`run_nam.sh`, `tools/shot_lib.sh`). No system files are modified. |
| NAM evaluates annotations as Tcl, so `;` or brackets in an annotation crash it | Annotations contain no `;` or brackets |
| Wired nodes in wireless NAM traces had no size and were drawn as dots | `Node dump-namconfig` is overridden to add `-z` (CDMA, ESS) |
| ESS: NAM lays out wired links (including DS–AP) by drawing length, not coordinates, so the APs appeared at 35 m instead of 77 m | `SimpleLink dump-namconfig` is overridden to write `-h 41`, a value calibrated so that NAM shows the server, DS switch and APs at their true coordinates |
| NAM shows node movement only while *playing* through a movement record, not after a `-j` jump | The GSM failure screenshot starts at 7.9 s and plays to about 11.5 s, so MS2 is shown outside coverage |
| CDMA: with a 26.7 ms transmission time on a 1 ms link, packets were drawn as huge polygons | Realistic WCDMA parameters are used instead (3.84 Mcps, 20 ms TTI, 10 ms BS processing) |

## 5. Not tested
- A physical display and window manager other than Xvfb/openbox. The screenshots are genuine X11 captures of the real applications on a virtual frame buffer.
- `setup.sh` on distributions other than Ubuntu 24.04, or on non-x86_64 machines (the libtclcl path is `/lib/x86_64-linux-gnu`).
- Random seeds other than 12345. No confidence intervals over multiple seeds were computed; every value is a single deterministic run.
- Scenarios beyond those listed, such as more than 6 transmitters for CDMA or ESS. GSM is limited to 7 MSs by `Mac/Tdma`.
