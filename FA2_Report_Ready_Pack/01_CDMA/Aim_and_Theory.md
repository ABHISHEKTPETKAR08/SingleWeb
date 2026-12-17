# Mission 1: CDMA. Aim and theory

> **Model status:** this is a **CDMA-inspired model**, not a native implementation. NS-2.35 has no CDMA MAC or PHY: `new Mac/Cdma` fails with "invalid command name". The model is built from standard ns-2 links, an error model and UDP/CBR agents. IEEE 802.11 is **not** used.

## Aim
Simulate several mobile stations (MS) transmitting at the same time over one shared medium to a receiving base station (BS), separated by orthogonal Walsh-Hadamard codes. Then measure how delivery, throughput and delay change under:
- normal operation;
- more users;
- higher traffic;
- communication failure.

## Theory used
- **Code division:** all users share the same carrier at the same time. User *i* multiplies each data bit (±1) by its spreading code W_i, a row of the 16×16 Walsh-Hadamard matrix built by the Sylvester construction H_{2n} = [[H_n, H_n], [H_n, −H_n]]. The spreading factor (SF) is the code length, 16. W0 (all ones) is reserved as the pilot, and users get W1…W15.
- **Orthogonality:** W_i·W_j = 16 if i = j and 0 otherwise. On the shared medium the chip streams add up. The BS recovers user *i*'s bit as z = (Σ_k b_k·W_k)·W_i / SF = b_i, so the other users cancel exactly.
- **Despreading failure (code collision):** if two users share a code (W_i = W_j), their contributions add in the same correlator. The result z = b_i + b_j can be 0 or ±2, so neither user's data can be recovered.
- **Multiple-access interference (MAI):** real channels are not perfectly chip-synchronous, so codes lose some orthogonality. The model uses the standard Gaussian approximation:
  - SINR = 1 / ( α·(N−1)/SF + 1/(Eb/N0) )
  - BER = Q(√(2·SINR)) = ½·erfc(√SINR) (BPSK)
  - PER = 1 − (1 − BER)^4096 for a 512-byte packet

  The parameters are α = 0.30 (orthogonality-loss factor, **assumed**) and Eb/N0 = 15 dB (**assumed**). Each extra user adds interference, which is why capacity is "soft" in CDMA.
- **Rates (WCDMA-like):**
  - chip rate 3.84 Mcps;
  - code-channel rate = 3.84 Mcps / 16 = 240 kb/s;
  - 20 ms TTI (interleaving period) as the code-channel latency;
  - 10 ms despreading and decoding latency at the BS.

## How the theory maps onto NS-2 objects
| Concept | NS-2.35 object in `01_CDMA/cdma.tcl` |
|---|---|
| Mobile station i with code W_i | node `MS(i)`, UDP agent + CBR source, NAM label "MSi (code Wi)" |
| Code channel i (240 kb/s, 20 ms TTI) | duplex link MS(i)–AIR, DropTail, queue 50 |
| Shared medium (sum of chips) | node `AIR` ("AIR: chip sum") |
| Composite signal to the BS (3.84 Mb/s, 10 ms) | duplex link AIR–BS |
| Receiving base station / despreader | node `BS` with one Null sink per user |
| MAI | `ErrorModel` (unit pkt, uniform RV) on each code channel, rate = PER(N) |
| Code collision | error-model rate set to 1.0 on MS1 and MS3 from 8 to 12 s |
| BS outage | `rtmodel-at` 14 s down / 16 s up on the AIR–BS link |

The chip-level maths is not simulated inside ns-2. It is shown numerically by `01_CDMA/walsh_cdma_demo.py`:
- output: `01_CDMA/Measured_Output/cdma_spreading_demo.txt`
- figures: `01_CDMA/Graphs/cdma_spreading_despreading.png` and `01_CDMA/Graphs/cdma_mai_per_vs_users.png`
