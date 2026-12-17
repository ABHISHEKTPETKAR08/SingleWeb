# Conclusions (evidence-based)

1. All three missions were simulated in NS-2.35 with five scenarios each, and all 15 runs completed. A reusable AWK analyser and an independent Python check agree on every metric.
2. **CDMA-inspired model:** orthogonal Walsh codes let users transmit simultaneously. The spreading demo recovers every bit for 3 and 6 users.
   - Capacity is **interference-limited (soft)**: 6 users raise the packet loss from 0 % to 11.23 %, close to the analytic 12.46 %, at constant delay.
   - A code collision makes the two affected users undecodable while the others are unaffected.
   - Throughput saturates at N × 240 kb/s under overload.
3. **GSM-inspired TDMA (native Mac/Tdma):** slot allocation was measured from the trace: 2.4 ms slots, 5- and 8-slot frames, one fixed slot per MS.
   - Capacity is **hard and fair**: saturated throughput equals the slot capacity (1021 of 1024 and 1270 of 1280 kb/s), and every MS gets an equal share.
   - A ninth radio is blocked.
   - A radio-link failure costs exactly the packets sent while out of coverage (129 predicted, 129 measured).
4. **IEEE 802.11 ESS:** a true infrastructure ESS with two BSSs, two APs and a wired DS. It delivered 100 % at normal and high single-BSS load with the lowest delays (about 6.4 ms uplink, about 9.9 ms inter-BSS).
   - Under stress, CSMA/CA contention and MAC overhead saturate each BSS (PDR 70.9 %, delay 0.76 s).
   - A DS-link failure isolated exactly one BSS (80 packets lost per affected flow).
5. Across missions, the access method decides how performance degrades:
   - interference (CDMA);
   - fixed slot share and blocking (TDMA);
   - contention (CSMA/CA).

   Under overload all three show queue-overflow loss and delays of hundreds of milliseconds.
6. These conclusions describe the models as configured (see `05_Discussion/Assumptions_and_Limitations.md`). In particular, the CDMA and GSM results come from inspired models rather than complete protocol implementations.
