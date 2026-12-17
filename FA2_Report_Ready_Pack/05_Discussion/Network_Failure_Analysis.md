# Network modification and failure analysis

The failure and modification events were scheduled inside the Tcl scripts and observed in NAM, the traces and the analyser output. Throughput over time is in `04_Performance_Analysis/Comparative_Graphs/graph_failure_timeseries.png` (0.5 s bins, from `04_Performance_Analysis/timeseries.csv`).

| Mission | Event (time) | How it was injected | Observed effect (measured) | Evidence |
|---|---|---|---|---|
| CDMA-inspired | Code collision, 8–12 s | MS3 re-assigned W1, the same code as MS1: error-model rate 1.0 on both channels | MS1 and MS3 lose every packet in the window (80 + 79 traced `d` drops). MS2 is unaffected during the collision. | `01_CDMA/Screenshots/CDMA_07_NAM_Failure_Code_Collision.png`, `01_CDMA/Trace_Excerpts.txt` |
| CDMA-inspired | BS outage, 14–16 s | `rtmodel-at` down/up on the AIR–BS link | All users lose about 2 s of traffic, about 40 packets each. The scenario totals PDR 72.45 % (MS1 65.00 %, MS2 87.94 %, MS3 64.41 %). | `01_CDMA/Screenshots/CDMA_08_NAM_Failure_BS_Link_Outage.png` |
| GSM-inspired | Radio-link failure, 8–14 s | MS2 `setdest` towards (980, 980) at 150 m/s, back at 14 s | Out of coverage from 10.63 to 17.08 s (calculated). MS2: 211/340 received (129 lost, exactly as predicted); MS1 and MS3 100 %. Scenario PDR 87.35 %. | `02_GSM/Screenshots/GSM_07_NAM_Failure_Out_of_Coverage.png`, `04_Performance_Analysis/Sample_Calculations.md` |
| GSM-inspired | Slot exhaustion (blocking run) | 8 MS + BTS = 9 radios, more than the 8 slots | Mac/Tdma aborts: "Too many nodes taking part in the simulations, aborting...", exit 255. No user is admitted. | `02_GSM/Screenshots/GSM_08_Terminal_Failure_Slot_Exhaustion.png`, `07_Logs/gsm_blocking.log` |
| ESS (802.11) | DS link down, 8–12 s | `rtmodel-at` on DS-switch–AP1 | BSS1 is isolated: B1-STA1 → SERVER and the inter-BSS B1-STA2 → B2-STA2 each lose 80 packets (76.47 %). BSS2 → SERVER stays at 100 %. Scenario PDR 84.31 %. | `03_ESS/Screenshots/ESS_07_NAM_Failure_DS_Link_Down.png` |
| All | More users (3 → 6) | scenario `users` | CDMA: MAI loss of 11.23 %. GSM: longer frame and delay. ESS: more contention and delay. | the `*_05_*` screenshots, `04_Performance_Analysis/Comparative_Graphs/graph_node_count_effect.png` |
| All | High traffic (0.05 → 0.01 s) | scenarios `traffic` and `stress` | Saturation at the channel or slot capacity, queue overflow, delay of hundreds of ms | the `*_06_*` screenshots, `04_Performance_Analysis/Comparative_Graphs/graph_traffic_load_effect.png` |

## Interpretation
- **Failures are localised in all three architectures.**
  - In CDMA, a code collision hits only the two users sharing the code.
  - In TDMA, a lost MS does not disturb the other slots.
  - In the ESS, a DS-link failure isolates only the BSS behind that link.
- **Shared-element failures hit everyone.** The CDMA AIR–BS outage affects all users. In the ESS, a failure of the DS switch or the server link would likewise affect all users; that case was not simulated.
- **Recovery is immediate when the cause is removed**, as the time series shows:
  - CDMA: the link comes back at 16 s and the code collision ends at 12 s;
  - GSM: MS2 re-enters coverage at about 17.08 s;
  - ESS: the link comes back at 12 s.

  There is no session re-establishment, because UDP/CBR has no connection state.
- **Tracing caveat:** ns-2 writes no `d` lines for packets lost to a link going down or to a receiver out of range. Losses were therefore always computed as sent − received using unique packet IDs.
