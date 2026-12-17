# Mission 1: CDMA-inspired model. Measured results and observations

Measured from the NS-2.35 traces (`01_CDMA/Results.csv`; per-scenario detail is in `01_CDMA/Measured_Output/`):

| Mission | Scenario | Tx | CBR interval (s) | Offered (kb/s) | Sent | Received | Lost | PDR (%) | Loss (%) | Throughput (kbps) | Avg delay (ms) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| CDMA | normal | 3 | 0.05 | 245.76 | 1020 | 1020 | 0 | 100.00 | 0.00 | 245.70 | 48.133 |
| CDMA | users | 6 | 0.05 | 491.52 | 2040 | 1811 | 229 | 88.77 | 11.23 | 436.01 | 48.133 |
| CDMA | traffic | 3 | 0.01 | 1228.8 | 5100 | 3135 | 1965 | 61.47 | 38.53 | 718.51 | 832.158 |
| CDMA | stress | 6 | 0.01 | 2457.6 | 10198 | 6268 | 3930 | 61.46 | 38.54 | 1436.31 | 818.840 |
| CDMA | failure | 3 | 0.05 | 245.76 | 1020 | 739 | 281 | 72.45 | 27.55 | 178.01 | 48.133 |


## Observations
1. **Normal (3 users): PDR 100 %.** The analytic PER for N = 3 is 0.0002, so no packet was lost in 1020. Every packet has exactly the same delay, 48.133 ms:
   - code channel: 4096 bit / 240 kb/s = 17.067 ms, plus the 20 ms TTI;
   - AIR→BS: 4096 bit / 3.84 Mb/s = 1.067 ms, plus 10 ms.

   There is no queueing because 81.92 kb/s per user is well below 240 kb/s.
2. **Increased users (6): PDR 88.77 %, loss 11.23 %.** Each extra user raises MAI. The analytic PER for N = 6 is 12.46 %, and the measured loss of 11.23 % (229/2040) matches it within random variation. Every drop is an error-model drop on a code channel, with 33–48 per user. Delay stays at 48.133 ms, because CDMA capacity is soft: users are not delayed, but each user's error rate rises. Throughput (436 kb/s) is below the 2 × 245.7 kb/s that would be expected without MAI.
3. **High traffic (3 users, 0.01 s): PDR 61.47 %.** Each user offers 409.6 kb/s, more than its 240 kb/s code channel. The 50-packet DropTail queues fill (655 overflow drops per channel) and throughput saturates at 718.5 kb/s ≈ 3 × 240 kb/s. The average delay rises to 832 ms, because a full 50-packet queue takes about 50 × 17.07 ms ≈ 853 ms to drain.
4. **Stress (6 users, 0.01 s): PDR 61.46 %, throughput 1436 kb/s ≈ 6 × 240 kb/s.** Each user has a dedicated code channel, so aggregate capacity grows with the number of codes.
   - The trace shows exactly 655 drops per code channel, the same as in the 3-user high-traffic case. Under saturation, loss is therefore set by the 240 kb/s channel capacity.
   - In ns-2, `lossmodel` inserts the error module between a link's queue and its transmitter. A packet corrupted by MAI is discarded before it occupies the channel, so it replaces a queue-overflow drop rather than adding to it.
5. **Failure: PDR 72.45 % (281 lost).**
   - Code collision (8–12 s): MS1 and MS3 lost 80 + 79 = 159 packets, about 4 s × 20 pkt/s each. MS2 is unaffected during the collision, which shows that a collision destroys only the two users sharing the code.
   - BS outage (14–16 s): about 40 more packets per user. Per-flow PDR: MS1 65.00 %, MS2 87.94 %, MS3 64.41 %.
   - Link-down losses are not written as `d` lines by ns-2, so losses are computed as sent − received (unique IDs).
6. The spreading demo (`01_CDMA/Measured_Output/cdma_spreading_demo.txt`) recovers all bits of every user for 3 and 6 orthogonal users. It produces bit errors only for the two colliding users (case C).

Recommended figures:
- `01_CDMA/Topology.png`
- `01_CDMA/Screenshots/CDMA_04_NAM_Active_Transmission.png`
- `01_CDMA/Screenshots/CDMA_05_NAM_Increased_Users_6MS.png`
- `01_CDMA/Screenshots/CDMA_07_NAM_Failure_Code_Collision.png`
- `01_CDMA/Screenshots/CDMA_08_NAM_Failure_BS_Link_Outage.png`
- `01_CDMA/Graphs/graph_cdma_scenarios.png`
- `01_CDMA/Graphs/cdma_spreading_despreading.png`
