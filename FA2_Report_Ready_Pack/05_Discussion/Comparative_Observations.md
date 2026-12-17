# Comparative observations across the three missions

All three missions use the same traffic (UDP/CBR, 512 B, 0.05 or 0.01 s, 3 or 6 transmitters, 1.0–18.0 s, seed 12345), so their results can be compared directly. The comparison is between **models**:
- a CDMA-inspired abstraction;
- a GSM-inspired TDMA cell on the native Mac/Tdma;
- a native IEEE 802.11 ESS.

They are not calibrated real networks.

| Mission | Scenario | Tx | CBR interval (s) | Offered (kb/s) | Sent | Received | Lost | PDR (%) | Loss (%) | Throughput (kbps) | Avg delay (ms) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| CDMA | normal | 3 | 0.05 | 245.76 | 1020 | 1020 | 0 | 100.00 | 0.00 | 245.70 | 48.133 |
| CDMA | users | 6 | 0.05 | 491.52 | 2040 | 1811 | 229 | 88.77 | 11.23 | 436.01 | 48.133 |
| CDMA | traffic | 3 | 0.01 | 1228.8 | 5100 | 3135 | 1965 | 61.47 | 38.53 | 718.51 | 832.158 |
| CDMA | stress | 6 | 0.01 | 2457.6 | 10198 | 6268 | 3930 | 61.46 | 38.54 | 1436.31 | 818.840 |
| CDMA | failure | 3 | 0.05 | 245.76 | 1020 | 739 | 281 | 72.45 | 27.55 | 178.01 | 48.133 |
| GSM | normal | 3 | 0.05 | 245.76 | 1020 | 1020 | 0 | 100.00 | 0.00 | 246.11 | 16.246 |
| GSM | users | 6 | 0.05 | 491.52 | 2040 | 2033 | 7 | 99.66 | 0.34 | 490.11 | 22.876 |
| GSM | traffic | 3 | 0.01 | 1228.8 | 5100 | 4384 | 716 | 85.96 | 14.04 | 1020.98 | 539.354 |
| GSM | stress | 6 | 0.01 | 2457.6 | 10198 | 5564 | 4634 | 54.56 | 45.44 | 1269.63 | 908.887 |
| GSM | failure | 3 | 0.05 | 245.76 | 1020 | 891 | 129 | 87.35 | 12.65 | 214.98 | 16.360 |
| ESS | normal | 3 | 0.05 | 245.76 | 1020 | 1020 | 0 | 100.00 | 0.00 | 246.25 | 7.562 |
| ESS | users | 6 | 0.05 | 491.52 | 2040 | 2039 | 1 | 99.95 | 0.05 | 492.07 | 8.998 |
| ESS | traffic | 3 | 0.01 | 1228.8 | 5100 | 5100 | 0 | 100.00 | 0.00 | 1228.40 | 8.617 |
| ESS | stress | 6 | 0.01 | 2457.6 | 10198 | 7233 | 2965 | 70.93 | 29.07 | 1656.68 | 758.645 |
| ESS | failure | 3 | 0.05 | 245.76 | 1020 | 860 | 160 | 84.31 | 15.69 | 207.63 | 7.466 |


Graphs:
- `04_Performance_Analysis/Comparative_Graphs/graph_dashboard_all_metrics.png`
- `04_Performance_Analysis/Comparative_Graphs/graph_pdr.png`
- `04_Performance_Analysis/Comparative_Graphs/graph_throughput.png`
- `04_Performance_Analysis/Comparative_Graphs/graph_delay.png`
- `04_Performance_Analysis/Comparative_Graphs/graph_node_count_effect.png`
- `04_Performance_Analysis/Comparative_Graphs/graph_traffic_load_effect.png`

## 1. Baseline (normal)
All three deliver 100 % of the 1020 packets at about 246 kbps. Delay separates them clearly:
- **ESS 7.6 ms:** one 802.11 hop plus a fast wired DS.
- **GSM 16.2 ms:** waiting for the MS's own TDMA slot.
- **CDMA 48.1 ms:** the fixed 20 ms TTI, the 240 kb/s code-channel serialisation and 10 ms BS processing.

## 2. Effect of more users (3 → 6 at 0.05 s)
| Mission | PDR | Delay | Mechanism |
|---|---|---|---|
| CDMA | 100 → 88.77 % | unchanged | **Soft capacity:** more simultaneous users raise multiple-access interference (PER 0.02 % → 12.46 %), so quality drops for everyone while delay stays the same. |
| GSM | 100 → 99.66 % | 16.2 → 22.9 ms | **Hard capacity:** a longer frame (5 → 8 slots) gives each MS a smaller share and longer waits. Losses are only start-up ARP drops. A 9th radio is refused outright (blocking). |
| ESS | 100 → 99.95 % | 7.6 → 9.0 ms | **Contention:** more stations share each BSS channel, so back-off and deferral increase. Loss is negligible at this load. |

## 3. Effect of higher traffic (0.05 → 0.01 s per flow, 409.6 kb/s)
- **CDMA:** each code channel (240 kb/s) is overloaded. Throughput is capped at N × 240 kb/s, the queues overflow (PDR about 61.5 %) and delay is about 0.82–0.83 s.
- **GSM:** each MS is limited to one packet per frame. Throughput saturates at the slot capacity: 1021 kb/s with 3 MS and 1270 kb/s with 6.
  - PDR is 86.0 % with 3 MS and 54.6 % with 6.
  - Delay is 0.54 s and 0.91 s.
- **ESS:** with 3 flows, each BSS carries about 0.82 Mb/s, which DCF serves at 100 % PDR and 8.6 ms.
  - With 6 flows each BSS carries about 1.64 Mb/s, beyond what 2 Mb/s DCF can deliver. The result is PDR 70.9 %, delay 0.76 s and the highest absolute throughput of all scenarios (1657 kbps).
- In every mission, loss under overload is interface-queue overflow. Delay is then dominated by the time to drain a full 50-packet queue.

## 4. Throughput ranking at the highest load (stress)
ESS (1656.7 kbps, two independent 2 Mb/s channels) > CDMA (1436.3 kbps, six 240 kb/s code channels) > GSM (1269.6 kbps, one 2 Mb/s carrier shared in time, minus preamble and BTS slots).

## 5. Resource-sharing behaviour
- **TDMA** is perfectly fair: every MS received 54.4–54.8 % PDR in stress.
- **CDMA** gives every user its own fixed-rate channel, so per-user results are equal too, but it is sensitive to the number of simultaneous users through MAI.
- **802.11 DCF** shares by contention. Per-flow PDR in ESS stress ranged from 68.1 % to 77.7 %, and delay varied strongly between flows (576–1163 ms). Inter-BSS flows suffer most because they need two wireless hops.
