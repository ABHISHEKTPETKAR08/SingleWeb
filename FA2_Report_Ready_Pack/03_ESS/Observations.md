# Mission 3: IEEE 802.11 ESS. Measured results and observations

Measured from the NS-2.35 traces (`03_ESS/Results.csv`, `03_ESS/Measured_Output/`):

| Mission | Scenario | Tx | CBR interval (s) | Offered (kb/s) | Sent | Received | Lost | PDR (%) | Loss (%) | Throughput (kbps) | Avg delay (ms) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| ESS | normal | 3 | 0.05 | 245.76 | 1020 | 1020 | 0 | 100.00 | 0.00 | 246.25 | 7.562 |
| ESS | users | 6 | 0.05 | 491.52 | 2040 | 2039 | 1 | 99.95 | 0.05 | 492.07 | 8.998 |
| ESS | traffic | 3 | 0.01 | 1228.8 | 5100 | 5100 | 0 | 100.00 | 0.00 | 1228.40 | 8.617 |
| ESS | stress | 6 | 0.01 | 2457.6 | 10198 | 7233 | 2965 | 70.93 | 29.07 | 1656.68 | 758.645 |
| ESS | failure | 3 | 0.05 | 245.76 | 1020 | 860 | 160 | 84.31 | 15.69 | 207.63 | 7.466 |


## Observations
1. **Normal: PDR 100 %, average delay 7.56 ms.**
   - Uplinks to the server: B1-STA1 6.37 ms, B2-STA1 6.39 ms. Each is one 802.11 hop (RTS/CTS/DATA/ACK plus DIFS and back-off) followed by two 10 Mb/s, 1 ms wired hops.
   - The inter-BSS flow B1-STA2 → B2-STA2 takes 9.92 ms, because it crosses two wireless hops (STA → AP1 and AP2 → STA) plus the DS.
   - Inter-BSS packet uid 250 was followed hop by hop: B1-STA2 → AP1 → DS-switch → AP2 → B2-STA2, 9.656 ms end to end (`03_ESS/Measured_Output/ess_normal_interbss_path.txt`).
2. **Increased users (4 STAs per BSS, 6 flows): PDR 99.95 %, delay 9.0 ms.** More stations contend for each BSS's channel, so back-off and deferral raise delay, especially for inter-BSS flows: B1-STA2 → B2-STA2 14.89 ms and B2-STA3 → B1-STA4 10.26 ms. The single loss is an ARP start-up drop.
3. **High traffic (3 flows at 409.6 kb/s): PDR 100 %, throughput 1228 kb/s, delay 8.6 ms.**
   - Each BSS carries two 409.6 kb/s streams, 819 kb/s of air time:
     - BSS1: two uplinks;
     - BSS2: one uplink plus AP2's downlink to B2-STA2.
   - DCF serves this without queue build-up.
4. **Stress (6 flows at 409.6 kb/s): PDR 70.93 %, delay 759 ms.** Each BSS now carries four 409.6 kb/s streams (three uplinks plus one AP downlink, about 1.64 Mb/s). That exceeds what 2 Mb/s DCF with RTS/CTS, ACK, DIFS and back-off can deliver, so the interface queues overflow (2957 IFQ drops). Throughput saturates at 1657 kb/s for the whole ESS (both BSSs together).
5. **Failure (DS link AP1–DS-switch down 8–12 s): PDR 84.31 %.**
   - Both flows from BSS1 lost exactly 80 packets, 4 s × 20 pkt/s: B1-STA1 → SERVER and the inter-BSS B1-STA2 → B2-STA2 each reached 76.47 %.
   - BSS2's uplink was unaffected (100 %). This shows that the DS failure isolates only the BSS behind the failed link.
   - Delivery resumed when the link came back up at 12 s (`04_Performance_Analysis/Comparative_Graphs/graph_failure_timeseries.png`).
   - ns-2 does not write `d` lines for link-down losses, so losses are computed as sent − received.
6. The ESS has the lowest delay of the three missions: a 2 Mb/s single hop plus a fast wired DS. CDMA has a 20 ms TTI, and TDMA waits for a slot.

Recommended figures:
- `03_ESS/Topology.png`
- `03_ESS/Screenshots/ESS_04_NAM_Active_Transmission.png`
- `03_ESS/Screenshots/ESS_12_Inter_BSS_NAM.png`
- `03_ESS/Screenshots/ESS_11_Inter_BSS_Path_Terminal.png`
- `03_ESS/Screenshots/ESS_07_NAM_Failure_DS_Link_Down.png`
- `03_ESS/Graphs/graph_ess_scenarios.png`
