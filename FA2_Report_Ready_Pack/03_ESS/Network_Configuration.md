# Mission 3: IEEE 802.11 ESS. Network configuration (actual values in `03_ESS/ess.tcl`)

| Parameter | Value |
|---|---|
| Simulator | NS-2.35, NAM 1.15 |
| Model type | native IEEE 802.11 (Mac/802_11 DCF), wired-cum-wireless, hierarchical addressing |
| Area | 1000 × 1000 m; GOD with 2 + 2·(STAs per BSS) wireless nodes |
| Addressing | `AddrParams domain_num_ 3`, `cluster_num_ {1 1 1}`, `nodes_num_ {2, STA+1, STA+1}` |
| Node coordinates (m) | SERVER (500, 620); DS-SWITCH (500, 543); AP1 (445.6, 488.6); AP2 (554.4, 488.6); STAs 60 m from their AP (BSS1 lower left, BSS2 lower right) |
| STAs per BSS | 3 (normal, traffic, failure), 4 (users, stress) |
| Wireless stack | Channel/WirelessChannel (one per BSS), TwoRayGround, OmniAntenna, Phy/WirelessPhy, LL, PriQueue (ifqLen 50) |
| MAC | Mac/802_11: dataRate 2 Mb/s, basicRate 1 Mb/s, RTS/CTS for all unicast data (ns-2 default) |
| Routing inside a BSS | DSDV (routing packets excluded from metrics) |
| DS | duplex links SRV–DSW, DSW–AP1, DSW–AP2: 10 Mb/s, 1 ms, DropTail, queue limit 50 |
| Traffic | UDP/CBR 512 B; 0.05 s (81.92 kb/s) or 0.01 s (409.6 kb/s) per flow; start 1.0 s (staggered), stop 18.0 s, end 20.0 s |
| Seed | 12345 |
| Traces | mixed trace (wireless old format + wired lines; `agentTrace`, `macTrace` ON, `routerTrace` OFF) and NAM |

## Flows
| Flow | Type | Scenarios |
|---|---|---|
| B1-STA1 → SERVER | uplink via AP1 + DS | all |
| B2-STA1 → SERVER | uplink via AP2 + DS | all |
| B1-STA2 → B2-STA2 | **inter-BSS** (AP1 → DS switch → AP2) | all |
| B1-STA3 → SERVER | uplink | users, stress |
| B2-STA3 → B1-STA4 | **inter-BSS**, reverse direction | users, stress |
| B2-STA4 → SERVER | uplink | users, stress |

## Scenarios
| Scenario | Transmitters | Interval | Modification |
|---|---|---|---|
| normal | 3 | 0.05 s | baseline |
| users | 6 | 0.05 s | 4 STAs per BSS |
| traffic | 3 | 0.01 s | high traffic |
| stress | 6 | 0.01 s | users + traffic |
| failure | 3 | 0.05 s | DS link AP1–DS-switch down 8–12 s |

The topology appears in `03_ESS/Topology.png`. Its NAM drawing matches the coordinates above because the NAM wired-link length was calibrated with `-h 41` (see `VALIDATION.md`).
