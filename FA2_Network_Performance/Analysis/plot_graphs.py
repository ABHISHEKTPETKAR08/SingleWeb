#!/usr/bin/env python3
"""
plot_graphs.py - 300 DPI comparison graphs from MEASURED results
(Analysis/results_all.csv and Analysis/timeseries.csv produced by analyze.py).
"""
import csv, os
from collections import defaultdict
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = os.path.join(ROOT, "Graphs")
MIS = ["CDMA", "GSM", "ESS"]
COL = {"CDMA": "#257de0", "GSM": "#f47230", "ESS": "#00b894"}       # validated slots 1-3
LBL = {"CDMA": "CDMA-inspired (Walsh codes)", "GSM": "GSM-inspired (Mac/Tdma)",
       "ESS": "802.11 ESS (2 BSS + DS)"}
SCN = ["normal", "users", "traffic", "stress", "failure"]
SCN_LBL = {"normal": "Normal\n3 tx, 0.05 s", "users": "More users\n6 tx, 0.05 s",
           "traffic": "High traffic\n3 tx, 0.01 s", "stress": "Users+traffic\n6 tx, 0.01 s",
           "failure": "Failure\n3 tx, 0.05 s"}
FAIL_WIN = {"CDMA": [(8, 12, "code collision"), (14, 16, "BS link down")],
            "GSM": [(8, 14, "MS2 drives out at 8 s, turns back at 14 s (150 m/s)")],
            "ESS": [(8, 12, "DS link down")]}
INK, MUTED, GRID = "#191919", "#666666", "#e5e5e5"
plt.rcParams.update({"font.size": 10, "axes.edgecolor": MUTED, "axes.labelcolor": INK,
                     "xtick.color": MUTED, "ytick.color": MUTED, "axes.spines.top": False,
                     "axes.spines.right": False, "axes.titlecolor": INK,
                     "legend.frameon": False})

R = defaultdict(dict)
for r in csv.DictReader(open(os.path.join(ROOT, "Analysis", "results_all.csv"))):
    R[r["mission"]][r["scenario"]] = r
TS = defaultdict(lambda: defaultdict(list))
for r in csv.DictReader(open(os.path.join(ROOT, "Analysis", "timeseries.csv"))):
    TS[r["mission"]][r["scenario"]].append((float(r["t_mid_s"]), float(r["throughput_kbps"])))
FOOT = "Source: measured from NS-2.35 trace files (AWK analyser, cross-checked in Python)."


def grouped(ax, key, ylabel, title, log=False, fmt="{:.1f}"):
    x = np.arange(len(SCN)); w = 0.26
    for i, m in enumerate(MIS):
        v = [float(R[m][s][key]) for s in SCN]
        b = ax.bar(x + (i - 1) * w, v, width=w, color=COL[m], label=LBL[m],
                   edgecolor="white", linewidth=1.5)
        for rect, val in zip(b, v):
            ax.text(rect.get_x() + rect.get_width() / 2, rect.get_height(),
                    fmt.format(val), ha="center", va="bottom", fontsize=7, color=INK)
    ax.set_xticks(x, [SCN_LBL[s] for s in SCN], fontsize=8.5)
    ax.set_ylabel(ylabel); ax.set_title(title, loc="left", fontsize=11)
    if log:
        ax.set_yscale("log")
    ax.grid(axis="y", color=GRID, lw=0.8); ax.set_axisbelow(True)


def save(fig, name):
    fig.text(0.01, 0.005, FOOT, fontsize=7, color=MUTED)
    fig.tight_layout(rect=(0, 0.02, 1, 1))
    fig.savefig(os.path.join(G, name), dpi=300)
    plt.close(fig)
    print("Graphs/" + name)


specs = [("pdr_pct", "PDR (%)", "Packet delivery ratio by scenario", "graph_pdr.png", False, "{:.1f}"),
         ("loss_pct", "Packet loss (%)", "Packet loss ratio by scenario", "graph_loss.png", False, "{:.1f}"),
         ("throughput_kbps", "Throughput (kbps)", "Received throughput by scenario",
          "graph_throughput.png", False, "{:.0f}"),
         ("avg_delay_ms", "Average end-to-end delay (ms, log scale)",
          "Average end-to-end delay by scenario", "graph_delay.png", True, "{:.1f}")]
for key, yl, title, fn, lg, fmt in specs:
    fig, ax = plt.subplots(figsize=(11, 5.5))
    grouped(ax, key, yl, title, lg, fmt)
    if key == "pdr_pct":
        ax.set_ylim(0, 112)
    ax.legend(ncol=3, loc="upper center", bbox_to_anchor=(0.5, -0.16))
    save(fig, fn)

# ---- dashboard 2x2 ---------------------------------------------------------------
fig, axs = plt.subplots(2, 2, figsize=(16, 10))
for ax, (key, yl, title, fn, lg, fmt) in zip(axs.flat, specs):
    grouped(ax, key, yl, title, lg, fmt)
axs[0, 0].set_ylim(0, 112)
h, l = axs[0, 0].get_legend_handles_labels()
fig.legend(h, l, ncol=3, loc="upper center", bbox_to_anchor=(0.5, 1.0), fontsize=11)
fig.text(0.01, 0.005, FOOT, fontsize=7, color=MUTED)
fig.tight_layout(rect=(0, 0.02, 1, 0.95))
fig.savefig(os.path.join(G, "graph_dashboard_all_metrics.png"), dpi=300); plt.close(fig)
print("Graphs/graph_dashboard_all_metrics.png")

# ---- node count effect: 3 vs 6 transmitters, two loads ------------------------------
fig, axs = plt.subplots(1, 3, figsize=(15, 4.8))
for ax, (key, yl) in zip(axs, [("pdr_pct", "PDR (%)"), ("throughput_kbps", "Throughput (kbps)"),
                                ("avg_delay_ms", "Avg delay (ms, log)")]):
    for m in MIS:
        for scen_pair, ls, tag in [(("normal", "users"), "-", "0.05 s"), (("traffic", "stress"), "--", "0.01 s")]:
            v = [float(R[m][s][key]) for s in scen_pair]
            ax.plot([3, 6], v, ls=ls, color=COL[m], lw=2, marker="o", ms=8,
                    label=f"{m} @ {tag}")
    ax.set_xticks([3, 6], ["3 transmitters", "6 transmitters"])
    ax.set_xlim(2.5, 6.5); ax.set_ylabel(yl)
    if key == "avg_delay_ms":
        ax.set_yscale("log")
    ax.grid(axis="y", color=GRID); ax.set_axisbelow(True)
axs[0].set_title("Effect of node count (solid: 0.05 s, dashed: 0.01 s)", loc="left", fontsize=11)
axs[1].legend(ncol=3, loc="upper center", bbox_to_anchor=(0.5, -0.12), fontsize=8.5)
save(fig, "graph_node_count_effect.png")

# ---- traffic load: offered vs delivered throughput -----------------------------------
fig, ax = plt.subplots(figsize=(9, 6))
lim = 0
for m in MIS:
    pts = sorted((float(R[m][s]["offered_kbps"]), float(R[m][s]["throughput_kbps"]), s)
                 for s in ("normal", "users", "traffic", "stress"))
    ax.plot([p[0] for p in pts], [p[1] for p in pts], color=COL[m], lw=2, marker="o", ms=8, label=LBL[m])
    ax.annotate(m, (pts[-1][0], pts[-1][1]), textcoords="offset points", xytext=(8, -3), color=INK)
    lim = max(lim, pts[-1][0])
ax.plot([0, lim], [0, lim], color=MUTED, lw=1, ls=":", label="ideal (delivered = offered)")
ax.set_xlabel("Offered load (kbps) = transmitters x 512 B x 8 / CBR interval")
ax.set_ylabel("Measured throughput (kbps)")
ax.set_title("Traffic load: offered vs. delivered throughput (saturation point per technology)",
             loc="left", fontsize=11)
ax.grid(color=GRID); ax.set_axisbelow(True); ax.legend(loc="upper left")
save(fig, "graph_traffic_load_effect.png")

# ---- failure: throughput time-series normal vs failure ---------------------------------
fig, axs = plt.subplots(3, 1, figsize=(12, 9), sharex=True)
for ax, m in zip(axs, MIS):
    for s, c, lw in [("normal", "#9c9c9c", 1.5), ("failure", COL[m], 2.2)]:
        t, v = zip(*TS[m][s])
        ax.plot(t, v, color=c, lw=lw, label=f"{s}")
    for a, b, txt in FAIL_WIN[m]:
        ax.axvspan(a, b, color="#ec4647", alpha=0.08)
        ax.text((a + b) / 2, ax.get_ylim()[1] * 0.92, txt, ha="center", color=INK, fontsize=8.5)
    ax.set_ylabel("kbps / 0.5 s bin")
    ax.set_title(f"{LBL[m]}: throughput, normal vs failure", loc="left", fontsize=10.5)
    ax.grid(axis="y", color=GRID); ax.legend(loc="lower left", ncol=2, fontsize=8.5)
axs[-1].set_xlabel("simulation time (s)")
save(fig, "graph_failure_timeseries.png")

# ---- per-mission scenario overview (4 metrics, one mission each) ------------------------
for m in MIS:
    fig, axs = plt.subplots(2, 2, figsize=(14, 8.5))
    for ax, (key, yl, title, fn, lg, fmt) in zip(axs.flat, specs):
        v = [float(R[m][s][key]) for s in SCN]
        b = ax.bar(range(len(SCN)), v, color=COL[m], edgecolor="white", linewidth=1.5)
        for rect, val in zip(b, v):
            ax.text(rect.get_x() + rect.get_width() / 2, rect.get_height(), fmt.format(val),
                    ha="center", va="bottom", fontsize=9, color=INK)
        ax.set_xticks(range(len(SCN)), [s for s in SCN], fontsize=10)
        ax.set_title(yl, loc="left", fontsize=10)
        if lg:
            ax.set_yscale("log")
        ax.grid(axis="y", color=GRID); ax.set_axisbelow(True)
    fig.suptitle(f"{LBL[m]} - measured performance per scenario", x=0.01, ha="left", color=INK)
    save(fig, f"graph_{m.lower()}_scenarios.png")
