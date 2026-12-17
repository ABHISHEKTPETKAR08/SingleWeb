# Mission 2: GSM. Aim and theory

> **Model status:** this is a **GSM-inspired model**. NS-2.35 has no GSM protocol stack. The model uses the **native** ns-2 TDMA MAC (`Mac/Tdma`), so slot allocation and MAC behaviour are real ns-2 code. The GSM-specific layers are not modelled: GSM framing (26/51-multiframes), control channels, frequency hopping and handover.

## Aim
Simulate several mobile stations (MS) sharing one radio carrier in time and transmitting to a base transceiver station (BTS). Show the time-slot allocation, the MAC behaviour and how resources are shared. Then measure performance under:
- normal operation;
- more users;
- higher traffic;
- communication failure.

## Theory used
- **TDMA:** one carrier is divided into frames, and each frame into slots. Each user owns one slot per frame, so there is no contention or collision. GSM has 8 time slots per 200 kHz carrier (577 µs burst, 4.615 ms frame).
- **ns-2 `Mac/Tdma`:**
  - **Frame:** 1 preamble slot plus one data slot per radio (BTS and each MS). At most `max_node_num_` radios are allowed; here that is 8, as in GSM.
  - **Static slots:** each radio's slot is allocated centrally. A radio may send one packet per frame, and only in its own slot.
  - **Slot length:** `slot_packet_len_` × 8 / bandwidth.
- **Consequences:**
  - More users make the frame longer, so each user gets a smaller share. Per-user capacity is 1/frame packets per second.
  - When the offered load exceeds that share, packets queue (delay grows) and the 50-packet interface queue overflows.
  - Every radio needs a slot, so a ninth radio cannot be admitted (blocking).
- **Scaling choice:** a slot must carry one whole 512-byte IP packet. The slot is therefore 600 bytes and the carrier is 2 Mb/s (the ns-2 default), giving a 2.4 ms slot. Real GSM uses 270.833 kb/s with 156.25-bit bursts.
- **Radio-link failure:** with the default ns-2 WirelessPhy settings and TwoRayGround propagation, the receive threshold gives a coverage radius of about 250 m. An MS beyond it is not heard by the BTS, and its packets are lost silently: no `D` line is written, because the BTS never receives the frame.

## How the theory maps onto NS-2 objects (`02_GSM/gsm.tcl`)
| Concept | NS-2.35 object |
|---|---|
| BTS | node 0 at (500, 500), Null sinks |
| MS i | wireless nodes 1…N on a 150 m ring around the BTS, UDP + CBR to the BTS |
| TDMA carrier | `Mac/Tdma`: `slot_packet_len_` 600, `max_node_num_` 8, `bandwidth_` 2 Mb/s |
| Single-hop cell | `DumbAgent` routing (no routing packets) |
| Radio | Phy/WirelessPhy, TwoRayGround, OmniAntenna, LL, PriQueue 50 |
| Radio-link failure | MS2 `setdest 980 980 150` at 8 s (leaves coverage), `setdest 425 630 150` at 14 s (returns) |
| Blocking | 8 MS + BTS = 9 radios > 8 slots: Mac/Tdma aborts ("Too many nodes ...") |

The time-slot allocation is measured, not assumed, by `02_GSM/tdma_slot_analysis.py` from the MAC `s` events in the trace. The results are in `02_GSM/Measured_Output/gsm_normal_slots.txt` and `02_GSM/Measured_Output/gsm_stress_slots.txt`.
