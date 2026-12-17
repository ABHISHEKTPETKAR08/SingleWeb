# Mission 3: ESS wireless LAN. Aim and theory

> **Model status:** this is a **native NS-2.35 implementation** of IEEE 802.11. It uses `Mac/802_11` (DCF) in the standard wired-cum-wireless model with hierarchical addressing and base-station (AP) nodes. It is an **infrastructure ESS, not an ad hoc network**: every packet leaving a BSS is relayed by that BSS's AP onto the wired distribution system (DS).
>
> One simplification applies. The optional ns-2.35 802.11 infrastructure-mode signalling (beacons, probe and association frames) did not work in wired-cum-wireless mode, so station-to-AP association is configured statically with the ns-2 `base-station` command. Data transfer uses real 802.11 DCF with RTS/CTS/DATA/ACK.

## Aim
Build an Extended Service Set: two BSSs, each with its own access point and several stations, joined by a wired distribution system to a destination server. Show:
- intra-ESS communication (uplink to the server);
- inter-BSS communication (a station in BSS1 to a station in BSS2 through the DS).

Then measure performance for normal operation, more users, higher traffic and a DS link failure.

## Theory used
- **IEEE 802.11 architecture:**
  - a BSS is one AP plus its associated stations;
  - an ESS is several BSSs joined by a distribution system, appearing as one LAN to higher layers;
  - the DS forwards frames between APs, and to wired hosts through a portal or switch.
- **DCF (CSMA/CA):**
  - a station senses the medium, waits DIFS plus a random back-off, then sends;
  - with RTS/CTS (ns-2 default `RTSThreshold_ 0`, so used for every unicast frame) the exchange is RTS → CTS → DATA → ACK;
  - control frames go at the 1 Mb/s basic rate and data at 2 Mb/s.

  Medium-access overhead means the usable throughput of one 2 Mb/s BSS is well below 2 Mb/s.
- **Two RF channels:** BSS1 and BSS2 use separate `Channel` objects, representing non-overlapping channels such as 1 and 6. The two APs, 109 m apart, therefore do not contend with each other.
- **Wired-cum-wireless in ns-2:**
  - hierarchical addresses domain.cluster.node: domain 0 is the wired DS and server, domains 1 and 2 are BSS1 and BSS2;
  - APs are base-station nodes (`-wiredRouting ON`) that route between the wireless domain and the wired network;
  - DSDV runs inside each BSS (STA ↔ AP), and its route-update packets are excluded from all metrics.

## How the theory maps onto NS-2 objects (`03_ESS/ess.tcl`)
| Concept | NS-2.35 object | Address |
|---|---|---|
| Destination server | wired node SRV (red square) | 0.0.0 |
| DS switch | wired node DSW (hexagon) | 0.0.1 |
| AP1 / AP2 | base-station nodes (wired + wireless) | 1.0.0 / 2.0.0 |
| BSS1 stations B1-STAj | wireless nodes registered with `base-station` AP1 | 1.0.j |
| BSS2 stations B2-STAj | wireless nodes registered with AP2 | 2.0.j |
| DS links | SRV–DSW, DSW–AP1, DSW–AP2: 10 Mb/s, 1 ms, DropTail 50 | |
| DS failure | `rtmodel-at` 8 s down / 12 s up on DSW–AP1 | |
