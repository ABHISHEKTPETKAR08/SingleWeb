# Performance metrics: definitions and analyser rules

The analyser is `04_Performance_Analysis/trace_analyzer.awk`:

```bash
awk -v nam=<file.nam> -v label=<name> -f trace_analyzer.awk <file.tr>
```
`04_Performance_Analysis/analyze.py` runs it for all 15 scenarios and re-implements the same rules independently in Python. All 15 scenarios match (`04_Performance_Analysis/crosscheck.txt`).

## Counting rules
- Only application data packets are counted (`cbr`). Routing (DSDV `message`), ARP and MAC control frames (RTS, CTS, ACK) are excluded.
- Each packet is identified by its unique packet ID (`uid`). Duplicate receptions of the same uid are counted separately and ignored; there were 0 in every scenario. MAC retransmissions keep the same uid, so they are never double-counted.
- **Wireless traces (GSM, ESS: old ns-2 wireless format)**
  - *sent*: the first `s` event at the AGT layer for a uid.
  - *received*: the first `r` event at the AGT layer for that uid.
- **Wired trace (CDMA-inspired model)**
  - *sent*: the first event of a uid at its source node. This also counts packets that the error model or a full queue dropped before they were enqueued.
  - *received*: the `r` event at the destination node.
- Node names come from the NAM file (`n -t * ... -l label`). Hierarchical integer addresses in ESS are decoded as:
  - domain = a / 4194304
  - cluster = (a / 2048) mod 2048
  - node = a mod 2048

  For example, 4194306 = 1.0.2 (B1-STA2) and 8388610 = 2.0.2 (B2-STA2).

## Formulas (as specified in the assessment)
| Metric | Formula |
|---|---|
| Packets lost | Lost = Sent − Received (unique uids). This includes losses ns-2 does not trace as `d`, such as link down or out of range. |
| Packet delivery ratio | PDR (%) = Received / Sent × 100 |
| Packet loss ratio | Loss (%) = Lost / Sent × 100 |
| Throughput | Throughput (kbps) = Received bytes × 8 / (Duration × 1000). Received bytes = Received × 512 (CBR payload). Duration = time of last reception − time of first transmission. |
| Average end-to-end delay | Delay (ms) = (1/Received) × Σ (t_receive(uid) − t_send(uid)) × 1000 |
| Offered load per flow | 512 × 8 / interval: 81.92 kb/s at 0.05 s, 409.6 kb/s at 0.01 s |

## Model capacity formulas used to interpret the results
| Mission | Capacity |
|---|---|
| CDMA-inspired | Code-channel rate = chip rate / SF = 3.84 Mcps / 16 = 240 kb/s per user. Per-packet delay with no queueing = 4096/240000 + 0.020 + 4096/3.84e6 + 0.010 s = 48.133 ms. |
| CDMA MAI | SINR = 1/(α(N−1)/SF + 1/(Eb/N0)); BER = ½·erfc(√SINR); PER = 1 − (1 − BER)^4096; α = 0.30, Eb/N0 = 15 dB |
| GSM-inspired (Mac/Tdma) | Slot = 600 × 8 / 2 Mb/s = 2.4 ms. Frame = (1 + 1 + N) slots. Per-MS capacity = 1/frame packets/s. Aggregate = N × 4096 / frame bit/s. |
| ESS (802.11) | Per-BSS DCF capacity is below 2 Mb/s because of the RTS/CTS/ACK exchange at 1 Mb/s basic rate, DIFS/SIFS and back-off. The wired DS hop takes 1 ms + 532 × 8 / 10 Mb/s = 1.426 ms. |
