# Mission 1: CDMA-inspired model. Network configuration (actual values in `01_CDMA/cdma.tcl`)

| Parameter | Value |
|---|---|
| Simulator | NS-2.35 (`ns2 2.35+dfsg-5build2`), NAM 1.15 |
| Model type | CDMA-inspired, a wired abstraction (no native CDMA in NS-2.35) |
| Nodes | node 0 = AIR (shared medium, purple hexagon); node 1 = BS (red square); nodes 2…N+1 = MS1…MSN |
| Users N | 3 (normal, traffic, failure) or 6 (users, stress) |
| Walsh codes | SF = 16; MSi uses Wi (i = 1…6); W0 is the pilot |
| Code channel MSi→AIR | 240 000 b/s (3.84e6 / 16), 20 ms delay, DropTail, queue limit 50 |
| AIR→BS link | 3.84 Mb/s, 10 ms delay, DropTail, queue limit 50 |
| MAI error model | ErrorModel per code channel, `unit pkt`, uniform RV, PER from SINR (α = 0.30, Eb/N0 = 15 dB) |
| PER used | N = 3: 0.0002 (SINR 11.60 dB, BER 3.75e-8); N = 6: 0.1246 (SINR 9.02 dB, BER 3.25e-5) |
| Transport / application | UDP agent at each MS, Null sink at the BS; CBR 512 B, `random_ 0` |
| CBR interval | 0.05 s = 81.92 kb/s per user (normal); 0.01 s = 409.6 kb/s per user (high traffic) |
| Traffic window | start 1.0 s + 0.003·(i−1) s (staggered), stop 18.0 s, simulation end 20.0 s (2 s drain) |
| Random seed | 12345 (`$defaultRNG seed`, `ns-random`) |
| Traces | `cdma_<scenario>.tr` (ns-2 wired trace) and `cdma_<scenario>.nam` |

## Scenarios
| Scenario | Users | Interval | Modification |
|---|---|---|---|
| normal | 3 | 0.05 s | baseline |
| users | 6 | 0.05 s | increased users (more MAI) |
| traffic | 3 | 0.01 s | high traffic (5× load) |
| stress | 6 | 0.01 s | users + traffic |
| failure | 3 | 0.05 s | 8–12 s code collision (MS3 gets W1, the same as MS1): MS1 and MS3 channels drop every packet; 14–16 s AIR–BS link down (BS outage) |

The topology appears in `01_CDMA/Topology.png`, which shows the live NAM view next to the Tcl code that builds it.
