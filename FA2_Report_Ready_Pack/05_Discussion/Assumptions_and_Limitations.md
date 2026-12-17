# Assumptions and limitations

## Native support vs modelled behaviour
| Mission | Native in NS-2.35? | What is real ns-2 behaviour | What is modelled or assumed |
|---|---|---|---|
| CDMA | **No** (`Mac/Cdma` does not exist) | Links, queues, UDP/CBR, ErrorModel, rtmodel, tracing | **CDMA-inspired**: code channels are links at chip rate / SF. MAI is a packet error rate from the SINR formula. Chip-level spreading and despreading appear only in `01_CDMA/walsh_cdma_demo.py`. α = 0.30 and Eb/N0 = 15 dB are assumed. Not modelled: power control (ideal), fading, near-far effect, soft handover, RAKE receiver, downlink. |
| GSM | **No** GSM stack; **yes** `Mac/Tdma` | TDMA frame, slot allocation, one packet per slot, 8-radio limit, wireless PHY and propagation, mobility | **GSM-inspired**: a 2 Mb/s carrier with 600-byte slots, so one slot carries one IP packet. Real GSM: 270.833 kb/s, 156.25-bit bursts, 4.615 ms frame. Not modelled: FDD uplink/downlink pairs, frequency hopping, control channels (BCCH, RACH, SDCCH), handover, power control, speech codecs. Traffic is uplink only. |
| ESS | **Yes**: Mac/802_11, wired-cum-wireless, hierarchical addressing | 802.11 DCF with RTS/CTS/ACK, base-station forwarding, wired DS, DSDV inside each BSS | Static association with `base-station`: no beacons, probing or authentication. ns-2.35 infrastructure mode was tested and failed (no BSS1 delivery, or a segfault). The two BSS channels are separate `Channel` objects. |

## General assumptions
- Single deterministic run per scenario (seed 12345). No confidence intervals: results describe these runs, not a statistical average.
- Constant bit rate, 512-byte UDP payload, no transport-layer retransmission.
- TwoRayGround propagation, omni antennas and default WirelessPhy thresholds (about 250 m range) for the wireless models; no fading or shadowing.
- Throughput is computed over the measured interval from first transmission to last reception (about 17 s), not the nominal 20 s.

## Tool limitations met (and handled)
- NAM 1.15 did not start with Tk 8.6.14 (a tclcl `source` override). It runs through a private patched Tk copy (`06_Execution_Scripts/setup.sh`, `06_Execution_Scripts/run_nam.sh`); system files are not modified.
- NAM shows node movement only while playing, and lays out wired links by drawing length. The ESS drawing was calibrated with `-h 41` so that it matches the real coordinates.
- ns-2 does not trace link-down and out-of-range losses as drops, so losses come from unique IDs (sent − received).
- Screenshots were captured on a virtual X display (Xvfb, 1920 × 1080). They are genuine windows of the real applications, but not on a physical monitor.

Full details are in `VALIDATION.md`.
