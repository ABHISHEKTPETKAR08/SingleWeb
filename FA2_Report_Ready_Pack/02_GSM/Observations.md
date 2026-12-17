# Mission 2: GSM-inspired model (native Mac/Tdma). Measured results and observations

Measured from the NS-2.35 traces (`02_GSM/Results.csv`, `02_GSM/Measured_Output/`):

| Mission | Scenario | Tx | CBR interval (s) | Offered (kb/s) | Sent | Received | Lost | PDR (%) | Loss (%) | Throughput (kbps) | Avg delay (ms) |
|---|---|---|---|---|---|---|---|---|---|---|---|
| GSM | normal | 3 | 0.05 | 245.76 | 1020 | 1020 | 0 | 100.00 | 0.00 | 246.11 | 16.246 |
| GSM | users | 6 | 0.05 | 491.52 | 2040 | 2033 | 7 | 99.66 | 0.34 | 490.11 | 22.876 |
| GSM | traffic | 3 | 0.01 | 1228.8 | 5100 | 4384 | 716 | 85.96 | 14.04 | 1020.98 | 539.354 |
| GSM | stress | 6 | 0.01 | 2457.6 | 10198 | 5564 | 4634 | 54.56 | 45.44 | 1269.63 | 908.887 |
| GSM | failure | 3 | 0.05 | 245.76 | 1020 | 891 | 129 | 87.35 | 12.65 | 214.98 | 16.360 |


## Observations
1. **Measured TDMA structure** (`02_GSM/Measured_Output/gsm_normal_slots.txt`, `02_GSM/Measured_Output/gsm_stress_slots.txt`):
   - The slot is 2.400 ms (600 B × 8 / 2 Mb/s).
   - With 3 MSs the frame is 12.000 ms = 5 slots (preamble + BTS + 3 MS). With 6 MSs it is 19.200 ms = 8 slots.
   - MS1, MS2 and MS3 always transmit in slots TS0, TS1 and TS2 (340 of 340 transmissions each). In the stress run MS1 to MS6 use TS0 to TS5 (924–931 transmissions each, 100 % in their own slot).
   - The figure is `02_GSM/Graphs/gsm_tdma_slot_allocation.png`.
2. **Normal: PDR 100 %, delay 16.2 ms.** The 20 pkt/s offered per MS is below the 83.3 frames/s capacity.
   - Delay comes from waiting for the MS's own slot plus 2.26 ms of transmission (564 B MAC frame at 2 Mb/s).
   - Per-flow delay differs with slot position: MS1 14.1 ms, MS2 15.6 ms, MS3 19.0 ms.
3. **Increased users (6 MS): PDR 99.66 %, delay 22.9 ms.** The frame grows to 19.2 ms, so each MS waits longer for its slot. The 7 losses are ARP-resolution drops at start-up, not capacity losses (the trace shows `IFQ ARP`).
4. **High traffic (3 MS, 100 pkt/s each):** each MS can send only 83.33 pkt/s, one per 12 ms frame.
   - Throughput saturates at 1021 kb/s (theory: 3 × 83.33 × 4096 bit = 1024 kb/s).
   - The excess fills the 50-packet queue (706 IFQ overflow drops, 10 ARP drops) and the delay rises to 539 ms.
5. **Stress (6 MS, 100 pkt/s each):** the capacity is 52.08 pkt/s per MS, so PDR falls to 54.56 %.
   - Throughput is 1270 kb/s (theory: 6 × 52.08 × 4096 bit = 1280 kb/s) and delay 909 ms.
   - Every MS gets an equal share (54.4–54.8 % PDR each). This shows the fairness of static TDMA: resources are shared equally, not by contention.
6. **Failure (MS2 leaves coverage): PDR 87.35 %.** MS2 delivered 211 of 340 packets (62.06 %), while MS1 and MS3 stayed at 100 %. The other users are unaffected, because their slots stay reserved.
   - From the mobility record (start (370.10, 425.00), 150 m/s towards (980, 980)), MS2 crosses the 250 m coverage edge at about 10.63 s.
   - On the return leg (from (980, 980) at 14 s towards (425, 630)) it re-enters at about 17.08 s.
   - About 6.45 s × 20 pkt/s ≈ 129 packets are expected to be lost, exactly the measured 129 (see `04_Performance_Analysis/Sample_Calculations.md`).
7. **Blocking (8 MS):** Mac/Tdma refuses 9 radios for 8 slots ("Too many nodes taking part in the simulations, aborting...", exit 255). This is the TDMA equivalent of GSM call blocking when no time slot is free (`02_GSM/Screenshots/GSM_08_Terminal_Failure_Slot_Exhaustion.png`).

Recommended figures:
- `02_GSM/Topology.png`
- `02_GSM/Screenshots/GSM_04_NAM_Active_Transmission.png`
- `02_GSM/Screenshots/GSM_05_NAM_Increased_Users_6MS.png`
- `02_GSM/Screenshots/GSM_07_NAM_Failure_Out_of_Coverage.png`
- `02_GSM/Screenshots/GSM_13_Timeslot_Allocation_Figure.png`
- `02_GSM/Graphs/graph_gsm_scenarios.png`
