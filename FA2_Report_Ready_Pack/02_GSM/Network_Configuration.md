# Mission 2: GSM-inspired model. Network configuration (actual values in `02_GSM/gsm.tcl`)

| Parameter | Value |
|---|---|
| Simulator | NS-2.35, NAM 1.15 |
| Model type | GSM-inspired, on the **native** `Mac/Tdma` |
| Area | 1000 × 1000 m (flat grid), GOD with N+1 nodes |
| Nodes | node 0 = BTS at (500, 500); nodes 1…N = MS on a 150 m ring, angle 2π(i−1)/N + π/2 |
| MS count N | 3 (normal, traffic, failure), 6 (users, stress), 8 (blocking run only) |
| Channel / propagation / antenna | Channel/WirelessChannel, Propagation/TwoRayGround, Antenna/OmniAntenna |
| PHY / LL / IFQ | Phy/WirelessPhy (default thresholds, ≈250 m range), LL, Queue/DropTail/PriQueue, ifqLen 50 |
| MAC | Mac/Tdma: `slot_packet_len_` 600 B, `max_node_num_` 8, `bandwidth_` 2.0 Mb/s |
| Routing | DumbAgent (single hop) |
| Slot / frame (measured) | slot 2.4 ms; frame 5 slots = 12 ms (3 MS), 8 slots = 19.2 ms (6 MS) |
| Per-MS capacity | 83.33 pkt/s = 341.3 kb/s (3 MS); 52.08 pkt/s = 213.3 kb/s (6 MS), for 512 B packets |
| Traffic | UDP → Null at the BTS; CBR 512 B, interval 0.05 s (81.92 kb/s) or 0.01 s (409.6 kb/s) per MS; uplink only |
| Timing | CBR start 1.0 s + 0.003·(i−1), stop 18.0 s, end 20.0 s |
| Seed | 12345 |
| Traces | old-format wireless trace (`agentTrace`, `routerTrace`, `macTrace` ON) and NAM |

## Scenarios
| Scenario | MS | Interval | Modification |
|---|---|---|---|
| normal | 3 | 0.05 s | baseline |
| users | 6 | 0.05 s | increased users (8-slot frame) |
| traffic | 3 | 0.01 s | high traffic |
| stress | 6 | 0.01 s | users + traffic |
| failure | 3 | 0.05 s | MS2 drives out of coverage at 8 s (150 m/s towards (980, 980)) and returns at 14 s; NAM colours it orange |
| blocking | 8 | 0.05 s | 9 radios > 8 slots: refused by Mac/Tdma (exit status 255); no trace produced |

The topology appears in `02_GSM/Topology.png`.
