#!/usr/bin/env python3
"""
walsh_cdma_demo.py - mathematical CDMA spreading / despreading demonstration
(companion of the CDMA-inspired NS-2 model, cdma.tcl).

  * Walsh-Hadamard codes, SF = 16 (Sylvester construction), W0 = pilot
  * each user i: data bits b_i[k] in {0,1} -> BPSK symbols d = 2b-1
  * spreading   : chips_i = d_i[k] * W_i            (16 chips per bit)
  * shared medium: r = sum_i chips_i + AWGN         (signals add up in the air)
  * despreading : z_i[k] = <r_k , W_i> / SF ;  b_hat = (z > 0)
  Cases: (A) 3 users, (B) 6 users, (C) code collision (MS3 uses W1 like MS1)
  Also prints the analytic MAI packet-error model used by cdma.tcl.
Outputs: CDMA/results/cdma_spreading_demo.txt, Graphs/cdma_spreading_despreading.png,
         Graphs/cdma_mai_per_vs_users.png   (300 DPI)
"""
import math, os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SF, NBITS, SEED = 16, 6, 12345
EBN0_DB, ALPHA, PKT_BITS = 15.0, 0.30, 512 * 8          # same as cdma.tcl
rng = np.random.default_rng(SEED)
out = []
log = lambda s="": (print(s), out.append(s))


def hadamard(n):
    H = np.array([[1]])
    while H.shape[0] < n:
        H = np.block([[H, H], [H, -H]])
    return H


def code_str(c):
    return "".join("+" if x > 0 else "-" for x in c)


def run_case(title, codes_idx, noise_sigma, bits=None):
    W = hadamard(SF)
    n = len(codes_idx)
    if bits is None:
        bits = rng.integers(0, 2, size=(n, NBITS))
    sym = 2 * bits - 1
    tx = np.array([np.repeat(sym[i], SF) * np.tile(W[codes_idx[i]], NBITS) for i in range(n)])
    noise = rng.normal(0, noise_sigma, SF * NBITS)
    r = tx.sum(axis=0) + noise                              # shared medium
    z = np.array([[r[k * SF:(k + 1) * SF] @ W[codes_idx[i]] / SF for k in range(NBITS)]
                  for i in range(n)])
    bhat = (z > 0).astype(int)
    log(f"--- {title} ---")
    for i in range(n):
        err = int((bhat[i] != bits[i]).sum())
        log(f" MS{i+1} code W{codes_idx[i]} {code_str(W[codes_idx[i]])}  sent {''.join(map(str, bits[i]))}"
            f"  despread z = [{' '.join(f'{v:+.2f}' for v in z[i])}]  recovered "
            f"{''.join(map(str, bhat[i]))}  bit errors {err}/{NBITS}")
    log(f" composite chips (first 2 bits): {' '.join(f'{v:+.1f}' for v in r[:2*SF])}")
    return W, bits, tx, r, z, bhat


log("CDMA SPREADING / DESPREADING DEMONSTRATION (Walsh-Hadamard, SF=16)")
log("=" * 66)
W = hadamard(SF)
for i in range(SF):
    log(f" W{i} {code_str(W[i])}" + ("   (pilot)" if i == 0 else ""))
G = W @ W.T
log(" Cross-correlation W*W^T (16 on diagonal, 0 elsewhere -> orthogonal): "
    + ("OK" if np.array_equal(G, SF * np.eye(SF)) else "FAIL"))
sigma = math.sqrt(SF / (2 * 10 ** (EBN0_DB / 10)))       # chip-level AWGN for Eb/N0
log(f" AWGN: Eb/N0 = {EBN0_DB} dB -> chip noise sigma = {sigma:.3f}")
log()
A = run_case("Case A: 3 users, orthogonal codes W1..W3 (normal)", [1, 2, 3], sigma)
log()
B = run_case("Case B: 6 users, orthogonal codes W1..W6 (increased users)", [1, 2, 3, 4, 5, 6], sigma)
log()
C = run_case("Case C: FAILURE - code collision, MS3 re-assigned W1 (same as MS1)", [1, 2, 1], sigma,
             bits=A[1])
log(" -> MS1 and MS3 add coherently on W1: z = (d1+d3); when d1 != d3 the result is 0 -> undecidable,")
log("    so the base station cannot separate them (NS-2 model: PER = 1 for MS1 & MS3, 8-12 s).")
log()
log("Analytic MAI model used by cdma.tcl (non-orthogonality factor alpha = 0.30):")
log("   SINR = 1/(alpha*(N-1)/SF + 1/(Eb/N0));  BER = Q(sqrt(2 SINR));  PER = 1-(1-BER)^4096")
Ns = np.arange(1, 16)
pers = []
for N in Ns:
    sinr = 1.0 / (ALPHA * (N - 1) / SF + 10 ** (-EBN0_DB / 10))
    ber = 0.5 * math.erfc(math.sqrt(sinr))
    per = 1 - (1 - ber) ** PKT_BITS
    pers.append(per)
    log(f"   N={N}: SINR={10*math.log10(sinr):6.2f} dB  BER={ber:.3e}  PER={per:.4f}")

os.makedirs(os.path.join(ROOT, "CDMA", "results"), exist_ok=True)
with open(os.path.join(ROOT, "CDMA", "results", "cdma_spreading_demo.txt"), "w") as f:
    f.write("\n".join(out) + "\n")

# ---------------------------------------------------------------- figures
C1, C2, C3, INK, MUTED = "#257de0", "#f47230", "#00b894", "#191919", "#666666"
plt.rcParams.update({"font.size": 10, "axes.edgecolor": MUTED, "axes.labelcolor": INK,
                     "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False,
                     "axes.spines.right": False})
Wm, bits, tx, r, z, bhat = A
nchip = 3 * SF
t = np.arange(nchip + 1)
fig, ax = plt.subplots(6, 1, figsize=(12, 11), sharex=False)
cols = [C1, C2, C3]
for i in range(3):
    ax[i].step(t, np.append(tx[i][:nchip], tx[i][nchip - 1]), where="post", color=cols[i], lw=2)
    ax[i].set_ylim(-1.6, 1.6); ax[i].set_yticks([-1, 1])
    ax[i].set_ylabel(f"MS{i+1}\nW{i+1}", rotation=0, labelpad=25, va="center")
    for k in range(3):
        ax[i].text(k * SF + SF / 2, 1.25, f"bit {bits[i][k]}", ha="center", color=INK, fontsize=9)
        ax[i].axvline(k * SF, color=MUTED, lw=0.6, ls=":")
ax[0].set_title("CDMA spreading: each MS multiplies its BPSK bit by its 16-chip Walsh code "
                "(first 3 bits shown)", loc="left", color=INK)
ax[3].step(t, np.append(r[:nchip], r[nchip - 1]), where="post", color=INK, lw=2)
ax[3].set_ylabel("shared\nmedium\nsum+noise", rotation=0, labelpad=30, va="center")
for k in range(3):
    ax[3].axvline(k * SF, color=MUTED, lw=0.6, ls=":")
ax[3].set_xlabel("chip index")
x = np.arange(NBITS)
wbar = 0.26
for i in range(3):
    ax[4].bar(x + (i - 1) * wbar, z[i], width=wbar - 0.03, color=cols[i], label=f"MS{i+1} (W{i+1})")
ax[4].axhline(0, color=MUTED, lw=0.8)
ax[4].set_ylabel("despread\noutput z\n(case A)", rotation=0, labelpad=30, va="center")
ax[4].set_ylim(-1.7, 2.3); ax[4].set_xticks(x, [f"bit {k}" for k in x]); ax[4].legend(ncol=3, frameon=False, fontsize=9, loc="upper right")
ax[4].set_title("Despreading <r, Wi>/SF recovers every user's bits exactly (decision: z > 0 -> 1)",
                loc="left", color=INK)
zc = C[4]
for i in range(3):
    ax[5].bar(x + (i - 1) * wbar, zc[i], width=wbar - 0.03, color=cols[i],
              label=f"MS{i+1} ({'W1' if i != 1 else 'W2'})")
ax[5].axhline(0, color=MUTED, lw=0.8)
ax[5].set_ylabel("despread\noutput z\n(collision)", rotation=0, labelpad=30, va="center")
ax[5].set_ylim(-2.6, 3.6); ax[5].set_xticks(x, [f"bit {k}" for k in x]); ax[5].legend(ncol=3, frameon=False, fontsize=9, loc="upper right")
ax[5].set_title("Failure - code collision: MS3 also uses W1, so MS1/MS3 outputs merge (0 or +-2): "
                "bits lost; MS2 unaffected", loc="left", color=INK)
fig.tight_layout()
fig.savefig(os.path.join(ROOT, "Graphs", "cdma_spreading_despreading.png"), dpi=300)
plt.close(fig)

fig, ax = plt.subplots(figsize=(8, 4.5))
ax.plot(Ns, np.array(pers) * 100, color=C1, lw=2, marker="o", ms=8)
for N, p in zip(Ns, pers):
    if N in (3, 6):
        ax.annotate(f"N={N}: {p*100:.2f}%", (N, p * 100), textcoords="offset points",
                    xytext=(-60, 10), color=INK)
ax.set_xlabel("active users N (SF = 16, alpha = 0.30, Eb/N0 = 15 dB)")
ax.set_ylabel("packet error rate (%)")
ax.set_title("CDMA-inspired model: multiple-access interference vs. number of users",
             loc="left", color=INK)
ax.grid(axis="y", color="#e5e5e5")
fig.tight_layout()
fig.savefig(os.path.join(ROOT, "Graphs", "cdma_mai_per_vs_users.png"), dpi=300)
print("figures written to Graphs/")
