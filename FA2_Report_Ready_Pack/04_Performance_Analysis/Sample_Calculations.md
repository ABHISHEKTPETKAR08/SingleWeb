# Worked performance calculations (actual trace data)

Every number here comes from the NS-2.35 trace files or the analyser output. The raw lines are copied verbatim from the traces; see `01_CDMA/Trace_Excerpts.txt`, `02_GSM/Trace_Excerpts.txt` and `03_ESS/Trace_Excerpts.txt`.

## 1. Per-packet delay: CDMA-inspired model, packet uid 0 (MS1 → BS), `FA2_Network_Performance/CDMA/traces/cdma_normal.tr`
```
+ 1 2 0 cbr 512 ------- 1 2.0 1.0 0 0          MS1 (node 2) enqueues on code channel W1
r 1.037067 2 0 cbr 512 ------- 1 2.0 1.0 0 0   AIR (node 0) receives
r 1.048133 0 1 cbr 512 ------- 1 2.0 1.0 0 0   BS (node 1) receives
```
- End-to-end delay = 1.048133 − 1.000000 = 0.048133 s = **48.133 ms**.
- Theory:
  - MS1 → AIR = 4096 bit / 240 000 b/s + 20 ms = 17.067 + 20 = 37.067 ms. This matches 1.037067 − 1.0.
  - AIR → BS = 4096 / 3 840 000 + 10 ms = 1.067 + 10 = 11.067 ms. This matches 1.048133 − 1.037067.
- With no queueing every packet takes the same time, so the average delay of the normal and users scenarios is exactly 48.133 ms.

## 2. Per-packet delay: GSM-inspired TDMA, packet uid 0 (MS1 → BTS), `FA2_Network_Performance/GSM/traces/gsm_normal.tr`
```
s 1.000000000 _1_ AGT  --- 0 cbr 512 ...   CBR packet created at MS1
s 1.036800000 _1_ MAC  --- 0 cbr 564 ...   MAC sends it at the start of MS1's slot
r 1.039056500 _0_ MAC  --- 0 cbr 512 ...   BTS MAC receives
r 1.039081500 _0_ AGT  --- 0 cbr 512 ...   BTS agent receives
```
- Waiting for the slot: 1.0368 − 1.0 = 36.8 ms. This is the first packet; later packets wait at most one frame (12 ms).
- Transmission: 1.0390565 − 1.0368 = 2.2565 ms ≈ 564 B × 8 / 2 Mb/s = 2.256 ms.
- End-to-end delay = 1.0390815 − 1.0 = **39.08 ms**. The average over all 1020 packets is 16.246 ms.

## 3. Per-packet delay: ESS inter-BSS packet uid 250 (B1-STA2 → B2-STA2), `FA2_Network_Performance/ESS/traces/ess_normal.tr`
| Hop | Trace events | Time |
|---|---|---|
| B1-STA2 AGT send → AP1 MAC receive | 5.006000000 → 5.009247600 | 3.248 ms (DCF access, RTS/CTS, DATA) |
| AP1 → DS-switch (wired) | + 5.009273 → r 5.010698 | 1.425 ms (= 1 ms + 532 × 8 / 10 Mb/s) |
| DS-switch → AP2 (wired) | + 5.010698 → r 5.012124 | 1.426 ms |
| AP2 MAC send → B2-STA2 AGT receive | 5.013175200 → 5.015656400 | 2.481 ms (after AP2's channel access) |
| **End to end** | 5.006000 → 5.015656 | **9.656 ms** |

The source and destination addresses in the trace are 4194306 = 1.0.2 (domain 1 = BSS1) and 8388610 = 2.0.2 (domain 2 = BSS2): hierarchical addressing.

## 4. Scenario-level metrics: CDMA normal (`01_CDMA/Measured_Output/cdma_normal_metrics.txt`)
- Sent = 1020 (3 flows × 340), Received = 1020, Lost = 0.
- PDR = 1020/1020 × 100 = **100.00 %**, Loss = 0/1020 × 100 = **0.00 %**.
- Received bytes = 1020 × 512 = 522 240 B. Duration = 18.0041 − 1.0000 = 17.0041 s.
- Throughput = 522 240 × 8 / (17.0041 × 1000) = **245.70 kbps**.

## 5. Scenario-level metrics: GSM failure, with a prediction from the mobility trace
- Trace: `M 8.00000 2 (370.10, 425.00, 0.00), (980.00, 980.00), 150.00` and `M 14.00000 2 (980.00, 980.00, 0.00), (425.00, 630.00), 150.00`.
- Leg 1 velocity = 150 m/s × unit vector = (110.94, 100.96) m/s.
  - The distance to the BTS at (500, 500) equals 250 m when |(−129.90 + 110.94t, −75.00 + 100.96t)| = 250.
  - This gives t = 2.630 s, so MS2 **leaves coverage at 10.630 s**.
- Leg 2 velocity = (−126.88, −80.01) m/s from (980, 980).
  - |(480 − 126.88t, 480 − 80.01t)| = 250 gives t = 3.080 s, so MS2 **re-enters at 17.080 s**.
- Out of coverage for 6.450 s × 20 pkt/s = **129.0 packets predicted**. The analyser measured MS2 at 340 sent and 211 received, so **129 lost**.
- Scenario totals: Sent 1020, Received 891, Lost 129:
  - PDR = 891/1020 × 100 = **87.35 %**;
  - Loss = 12.65 %;
  - Throughput = 891 × 512 × 8 / (16.9759 × 1000) = **214.98 kbps**.

## 6. Capacity checks against measured saturation throughput
| Case | Theory | Measured |
|---|---|---|
| CDMA traffic: 3 code channels | 3 × 240 = 720 kb/s | 718.51 kbps |
| CDMA stress: 6 code channels | 6 × 240 = 1440 kb/s | 1436.31 kbps |
| GSM traffic: 3 MS, 12 ms frame | 3 × (1/0.012) × 4096 = 1024 kb/s | 1020.98 kbps |
| GSM stress: 6 MS, 19.2 ms frame | 6 × (1/0.0192) × 4096 = 1280 kb/s | 1269.63 kbps |
| CDMA users: MAI PER, N = 6 | 12.46 % loss | 11.23 % loss (229/2040) |
| ESS failure: 2 BSS1 flows × 4 s × 20 pkt/s | 160 lost | 160 lost |

## 7. Recomputing throughput and PDR for all 15 scenarios from the measured counts
| Scenario | Received | Received bytes = recv x 512 | Duration (s) | bytes x 8 / (duration x 1000) | Reported (kbps) | PDR = recv/sent x 100 |
|---|---|---|---|---|---|---|
| CDMA normal | 1020 | 522240 | 17.0041 | 245.70 | 245.70 | 1020/1020 = 100.00 % |
| CDMA users | 1811 | 927232 | 17.0131 | 436.01 | 436.01 | 1811/2040 = 88.77 % |
| CDMA traffic | 3135 | 1605120 | 17.8717 | 718.51 | 718.51 | 3135/5100 = 61.47 % |
| CDMA stress | 6268 | 3209216 | 17.8747 | 1436.32 | 1436.31 | 6268/10198 = 61.46 % |
| CDMA failure | 739 | 378368 | 17.0041 | 178.01 | 178.01 | 739/1020 = 72.45 % |
| GSM normal | 1020 | 522240 | 16.9759 | 246.11 | 246.11 | 1020/1020 = 100.00 % |
| GSM users | 2033 | 1040896 | 16.9903 | 490.11 | 490.11 | 2033/2040 = 99.66 % |
| GSM traffic | 4384 | 2244608 | 17.5879 | 1020.98 | 1020.98 | 4384/5100 = 85.96 % |
| GSM stress | 5564 | 2848768 | 17.9503 | 1269.62 | 1269.63 | 5564/10198 = 54.56 % |
| GSM failure | 891 | 456192 | 16.9759 | 214.98 | 214.98 | 891/1020 = 87.35 % |
| ESS normal | 1020 | 522240 | 16.9661 | 246.25 | 246.25 | 1020/1020 = 100.00 % |
| ESS users | 2039 | 1043968 | 16.9728 | 492.07 | 492.07 | 2039/2040 = 99.95 % |
| ESS traffic | 5100 | 2611200 | 17.0056 | 1228.40 | 1228.40 | 5100/5100 = 100.00 % |
| ESS stress | 7233 | 3703296 | 17.883 | 1656.68 | 1656.68 | 7233/10198 = 70.93 % |
| ESS failure | 860 | 440320 | 16.9654 | 207.63 | 207.63 | 860/1020 = 84.31 % |

