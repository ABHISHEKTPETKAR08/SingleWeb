#!/usr/bin/env python3
"""
analyze.py - FA-2 performance analysis driver.

For every mission/scenario trace it
  1. runs the reusable AWK analyser (trace_analyzer.awk) and stores its report
     in <MISSION>/results/<mission>_<scenario>_metrics.txt,
  2. re-computes the same metrics with an INDEPENDENT Python parser and checks
     that both implementations agree (cross-validation),
  3. builds a 0.5 s throughput time-series (for failure/recovery graphs),
  4. exports Analysis/results_all.csv, results_all.txt, timeseries.csv,
     crosscheck.txt and per-mission results CSVs.
Only measured values from the NS-2 traces are used.
"""
import csv, os, re, subprocess, sys
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
AWK = os.path.join(ROOT, "Analysis", "trace_analyzer.awk")
MISSIONS = ["CDMA", "GSM", "ESS"]
SCENARIOS = ["normal", "users", "traffic", "stress", "failure"]
SCEN_INFO = {  # scenario -> (transmitters, CBR interval s, description)
    "normal": (3, 0.05, "baseline: 3 tx, 0.05 s"),
    "users": (6, 0.05, "increased users: 6 tx, 0.05 s"),
    "traffic": (3, 0.01, "high traffic: 3 tx, 0.01 s"),
    "stress": (6, 0.01, "6 tx + high traffic 0.01 s"),
    "failure": (3, 0.05, "failure event, 3 tx, 0.05 s"),
}
BIN = 0.5


def nam_maps(nam):
    """address->node-id map and node-id->label map from NAM node records."""
    a2id, labels = {}, {}
    with open(nam) as f:
        for line in f:
            if not line.startswith("n "):
                continue
            m_id = re.search(r"-s (\S+)", line)
            if not m_id:
                continue
            nid = m_id.group(1)
            m_a = re.search(r"-a (\S+)", line)
            if line.startswith("n -t *"):
                a2id[m_a.group(1) if m_a else nid] = nid
            m_l = re.search(r'-l "([^"]*)"', line) or re.search(r"-l (\S+)", line)
            if m_l and nid not in labels and m_l.group(1):
                labels[nid] = m_l.group(1)
    return a2id, labels


def py_metrics(tr, a2id):
    """Independent re-implementation of the AWK rules (cross-check)."""
    def node_of(addr):
        parts = addr.split(".")
        if len(parts) <= 1:
            return addr
        a = ".".join(parts[:-1])
        return a2id.get(a, a)

    tx, sz, rx = {}, {}, {}
    dup = 0
    with open(tr) as f:
        for line in f:
            p = line.split()
            if len(p) < 8:
                continue
            if re.fullmatch(r"_\d+_", p[2]):                      # wireless
                if p[6] != "cbr" or p[3] != "AGT":
                    continue
                uid, t = p[5], float(p[1])
                if p[0] == "s" and uid not in tx:
                    tx[uid], sz[uid] = t, int(p[7])
                elif p[0] == "r" and uid in tx:
                    if uid in rx:
                        dup += 1
                    else:
                        rx[uid] = t
            elif p[0] in "+-rd" and len(p) >= 12 and p[4] == "cbr":  # wired
                uid, t = p[11], float(p[1])
                if uid not in tx and p[2] == node_of(p[8]):
                    tx[uid], sz[uid] = t, int(p[5])
                elif p[0] == "r" and uid in tx and p[3] == node_of(p[9]):
                    if uid in rx:
                        dup += 1
                    else:
                        rx[uid] = t
    sent, recv = len(tx), len(rx)
    first_tx = min(tx.values()) if tx else 0.0
    last_rx = max(rx.values()) if rx else 0.0
    dur = last_rx - first_tx if recv else 0.0
    rbytes = sum(sz[u] for u in rx)
    out = dict(sent=sent, recv=recv, lost=sent - recv,
               pdr=100.0 * recv / sent if sent else 0.0,
               loss=100.0 * (sent - recv) / sent if sent else 0.0,
               thr=rbytes * 8 / dur / 1000.0 if dur > 0 else 0.0,
               delay=1000.0 * sum(rx[u] - tx[u] for u in rx) / recv if recv else 0.0,
               dur=dur, dup=dup)
    # time series of received throughput (kb/s per BIN) and delay
    nb = int(20.0 / BIN)
    tb, db, dn = [0.0] * nb, [0.0] * nb, [0] * nb
    for u, t in rx.items():
        k = min(int(t / BIN), nb - 1)
        tb[k] += sz[u] * 8 / BIN / 1000.0
        db[k] += (t - tx[u]) * 1000.0
        dn[k] += 1
    series = [(round((k + 0.5) * BIN, 3), round(tb[k], 3),
               round(db[k] / dn[k], 3) if dn[k] else "") for k in range(nb)]
    return out, series


def main():
    rows, ts_rows, xcheck, report = [], [], [], []
    for M in MISSIONS:
        m = M.lower()
        mrows = []
        for s in SCENARIOS:
            tr = os.path.join(ROOT, M, "traces", f"{m}_{s}.tr")
            nam = os.path.join(ROOT, M, "traces", f"{m}_{s}.nam")
            if not os.path.exists(tr):
                print(f"missing {tr}", file=sys.stderr)
                continue
            label = f"{m}_{s}"
            txt = subprocess.run(["awk", "-v", f"nam={nam}", "-v", f"label={label}",
                                  "-f", AWK, tr], capture_output=True, text=True,
                                 check=True).stdout
            a2id, labels = nam_maps(nam)
            # add human-readable node names (from NAM labels) to per-flow lines
            def repl(mo):
                a, b = mo.group(1), mo.group(2)
                name = f"{labels.get(a, 'n' + a)} -> {labels.get(b, 'n' + b)}"
                return f"   n{a}->n{b:<6} {name:<44}:{mo.group(3)}"
            txt_named = re.sub(r"^\s+n(\d+)->n(\d+)\s+:(.*)$", repl, txt, flags=re.M)
            with open(os.path.join(ROOT, M, "results", f"{label}_metrics.txt"), "w") as f:
                f.write(txt_named)
            report.append(txt_named)
            c = [l for l in txt.splitlines() if l.startswith("CSV,")][0].split(",")
            awk = dict(sent=int(c[2]), recv=int(c[3]), lost=int(c[4]), pdr=float(c[5]),
                       loss=float(c[6]), thr=float(c[7]), delay=float(c[8]),
                       dur=float(c[9]), dup=int(c[10]))
            py, series = py_metrics(tr, a2id)
            ok = all(awk[k] == py[k] for k in ("sent", "recv", "lost", "dup")) and \
                all(abs(awk[k] - round(py[k], 3)) < 0.011 for k in ("pdr", "loss", "thr", "delay"))
            xcheck.append(f"{label:<16} AWK sent/recv={awk['sent']}/{awk['recv']} "
                          f"thr={awk['thr']:.2f} dly={awk['delay']:.3f} | PY sent/recv="
                          f"{py['sent']}/{py['recv']} thr={py['thr']:.2f} dly={py['delay']:.3f}"
                          f" -> {'MATCH' if ok else 'MISMATCH'}")
            ntx, iv, desc = SCEN_INFO[s]
            row = dict(mission=M, scenario=s, description=desc, transmitters=ntx,
                       cbr_interval_s=iv, offered_kbps=round(ntx * 512 * 8 / iv / 1000, 2),
                       sent=awk["sent"], received=awk["recv"], lost=awk["lost"],
                       pdr_pct=awk["pdr"], loss_pct=awk["loss"], throughput_kbps=awk["thr"],
                       avg_delay_ms=awk["delay"], duration_s=awk["dur"],
                       duplicates=awk["dup"], awk_python_match="yes" if ok else "NO")
            rows.append(row); mrows.append(row)
            for t, thr, dly in series:
                ts_rows.append(dict(mission=M, scenario=s, t_mid_s=t,
                                    throughput_kbps=thr, avg_delay_ms=dly))
        with open(os.path.join(ROOT, M, "results", f"{M.lower()}_results.csv"), "w", newline="") as f:
            w = csv.DictWriter(f, fieldnames=list(mrows[0].keys())); w.writeheader(); w.writerows(mrows)

    A = os.path.join(ROOT, "Analysis")
    with open(os.path.join(A, "results_all.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    with open(os.path.join(A, "timeseries.csv"), "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=list(ts_rows[0].keys())); w.writeheader(); w.writerows(ts_rows)
    with open(os.path.join(A, "crosscheck.txt"), "w") as f:
        f.write("AWK analyser vs independent Python parser\n" + "\n".join(xcheck) + "\n")
    hdr = (f"{'Mission':<6} {'Scenario':<8} {'Tx':>3} {'Int(s)':>6} {'Sent':>6} {'Recv':>6} "
           f"{'Lost':>6} {'PDR%':>7} {'Loss%':>7} {'Thr(kbps)':>10} {'Delay(ms)':>10}")
    table = [hdr, "-" * len(hdr)]
    for r in rows:
        table.append(f"{r['mission']:<6} {r['scenario']:<8} {r['transmitters']:>3} "
                     f"{r['cbr_interval_s']:>6} {r['sent']:>6} {r['received']:>6} {r['lost']:>6} "
                     f"{r['pdr_pct']:>7.2f} {r['loss_pct']:>7.2f} {r['throughput_kbps']:>10.2f} "
                     f"{r['avg_delay_ms']:>10.3f}")
    with open(os.path.join(A, "results_all.txt"), "w") as f:
        f.write("FA-2 Network Performance Quest - measured results (NS-2.35 traces)\n")
        f.write("PDR=recv/sent*100  Loss=lost/sent*100  Throughput=recv bytes*8/(T_last_rx-T_first_tx)/1000\n\n")
        f.write("\n".join(table) + "\n\n")
        f.write("\n".join(report))
    print("\n".join(table))
    print()
    print("\n".join(xcheck))
    if any(r["awk_python_match"] != "yes" for r in rows):
        sys.exit("cross-check mismatch")


if __name__ == "__main__":
    main()
