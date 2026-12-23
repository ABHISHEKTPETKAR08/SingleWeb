#!/usr/bin/env python3
"""
tdma_slot_analysis.py - measured TDMA time-slot allocation of the GSM-inspired
model, extracted from the NS-2 MAC-layer trace (old wireless format).

Every MAC-layer "s" event of a radio happens at the start of that radio's
slot.  From the trace we measure:
  * slot duration      = most frequent gap between consecutive MAC transmissions
  * frame period       = smallest k*slot for which every radio always
                         transmits at the same position inside the frame
  * slot index         = ((t - t_ref) mod frame) / slot   for every node
Output: GSM/results/gsm_<scen>_slots.txt and Graphs/gsm_tdma_slot_allocation.png
Usage : python3 tdma_slot_analysis.py [scenario ...]   (default: normal stress)
"""
import os, sys
from collections import defaultdict, Counter
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
scens = sys.argv[1:] or ["normal", "stress"]
COL = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2"]


def analyse(scen):
    tr = os.path.join(ROOT, "GSM", "traces", f"gsm_{scen}.tr")
    tx = defaultdict(list)                    # node -> MAC send times (cbr data)
    allt = []
    with open(tr) as f:
        for line in f:
            p = line.split()
            if len(p) > 7 and p[0] == "s" and p[3] == "MAC":
                n, t = int(p[2].strip("_")), float(p[1])
                allt.append(t)
                if p[6] == "cbr":
                    tx[n].append(t)
    allt.sort()
    gaps = [round(b - a, 6) for a, b in zip(allt, allt[1:]) if b - a > 1e-6]
    slot = Counter(gaps).most_common(1)[0][0]
    tref = min(allt)
    # frame = smallest k*slot for which every radio always transmits in the
    # same slot position (TDMA periodicity), tested for k = 2..9
    # and every radio owns a DIFFERENT slot (no two radios share a position)
    frame, nslots = None, None
    for k in range(2, 10):
        fr = k * slot
        dom = [Counter(round(((t - tref) % fr) / slot) % k for t in ts).most_common(1)[0]
               for ts in tx.values()]
        ok = all(c >= 0.95 * len(ts) for (pos, c), ts in zip(dom, tx.values())) \
            and len({pos for pos, c in dom}) == len(dom)
        if ok:
            frame, nslots = fr, k
            break
    alloc = {n: Counter(round(((t - tref) % frame) / slot) % nslots for t in ts)
             for n, ts in tx.items()}
    lines = [f"TDMA slot allocation measured from {os.path.basename(tr)} (MAC 's' events)",
             f"  slot duration  : {slot*1e3:.3f} ms",
             f"  frame period   : {frame*1e3:.3f} ms  = {nslots} slots",
             f"  frames per s   : {1/frame:.2f}  -> max {1/frame:.2f} packets/s per radio",
             f"  {'node':<10}{'role':<8}{'slot index (count of MAC tx)':<34}{'MAC data tx':>12}"]
    for n in sorted(alloc):
        role = "BTS" if n == 0 else f"MS{n}"
        sl = ", ".join(f"TS{k}:{c}" for k, c in sorted(alloc[n].items()))
        lines.append(f"  _{n}_{'':<7}{role:<8}{sl:<34}{len(tx[n]):>12}")
    used = sorted({max(a, key=a.get) for a in alloc.values()})
    lines.append(f"  slots carrying MS data: {used}; remaining slot(s) of the {nslots}-slot frame = "
                 f"preamble/BTS (BTS sends no data on the uplink-only scenario)")
    os.makedirs(os.path.join(ROOT, "GSM", "results"), exist_ok=True)
    with open(os.path.join(ROOT, "GSM", "results", f"gsm_{scen}_slots.txt"), "w") as f:
        f.write("\n".join(lines) + "\n")
    print("\n".join(lines)); print()
    return tx, slot, frame, nslots, tref


res = {s: analyse(s) for s in scens}
fig, axes = plt.subplots(len(res), 1, figsize=(12, 2.6 * len(res) + 1))
axes = [axes] if len(res) == 1 else axes
for ax, (scen, (tx, slot, frame, nslots, tref)) in zip(axes, res.items()):
    t0 = 5.0                                    # show 4 frames from t = 5 s
    t1 = t0 + 4 * frame
    nodes = sorted(tx)
    for i, n in enumerate(nodes):
        bars = [(t, slot * 0.92) for t in tx[n] if t0 <= t < t1]
        ax.broken_barh(bars, (i - 0.35, 0.7), color=COL[i % len(COL)])
        for t, w in bars:                       # measured slot index on each burst
            ts = round(((t - tref) % frame) / slot) % nslots
            ax.text(t + w / 2, i, f"TS{ts}", ha="center", va="center", fontsize=7, color="white")
    # frame boundaries, phase-aligned to the measured start of TS0
    fb = tref + np.ceil((t0 - tref) / frame) * frame
    while fb <= t1:
        ax.axvline(fb, color="#666666", lw=0.8, ls="--")
        fb += frame
    ax.set_yticks(range(len(nodes)), [f"MS{n}" for n in nodes])
    ax.set_xlim(t0, t1)
    ax.set_xlabel("simulation time (s)  - dashed lines = measured frame period")
    ax.set_title(f"GSM-inspired TDMA ({scen}: {len(nodes)} MS): slot {slot*1e3:.1f} ms, frame "
                 f"{frame*1e3:.1f} ms = {nslots} slots - each MS transmits only in its own slot",
                 loc="left", fontsize=10)
    for s in ("top", "right"):
        ax.spines[s].set_visible(False)
fig.tight_layout()
fig.savefig(os.path.join(ROOT, "Graphs", "gsm_tdma_slot_allocation.png"), dpi=300)
print("Graphs/gsm_tdma_slot_allocation.png written")
