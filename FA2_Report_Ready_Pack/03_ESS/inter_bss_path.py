#!/usr/bin/env python3
"""
inter_bss_path.py - follow ONE inter-BSS packet (B1-STA2 -> B2-STA2) through the
ESS trace by its unique packet id and print every raw trace line it produced:
  STA (BSS1) --802.11--> AP1 --wired DS--> DS-SWITCH --wired DS--> AP2 --802.11--> STA (BSS2)
Usage: python3 inter_bss_path.py [scenario] [time]   (default: normal 5.0)
Output: ESS/results/ess_<scen>_interbss_path.txt
"""
import os, re, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
scen = sys.argv[1] if len(sys.argv) > 1 else "normal"
t_after = float(sys.argv[2]) if len(sys.argv) > 2 else 5.0
tr = os.path.join(ROOT, "ESS", "traces", f"ess_{scen}.tr")
nam = os.path.join(ROOT, "ESS", "traces", f"ess_{scen}.nam")
names = {}
for line in open(nam):
    m = re.match(r'n -t \S+ -s (\d+) -S DLABEL -l "([^"]*)"', line)
    if m and m.group(1) not in names:
        names[m.group(1)] = m.group(2)
# inter-BSS flow 3 source is B1-STA2 (address 1.0.2 = 4194306)
uid = None
lines = open(tr).read().splitlines()
for l in lines:
    p = l.split()
    if p[0] == "s" and p[3] == "AGT" and p[6] == "cbr" and float(p[1]) >= t_after \
            and p[13].startswith("[4194306:"):
        uid = p[5]; break
out = [f"Inter-BSS packet uid={uid} (scenario {scen}) - every raw trace line with this uid:",
       "-" * 100]
hops = []
for l in lines:
    p = l.split()
    if re.fullmatch(r"_\d+_", p[2]):
        if p[5] == uid and p[6] == "cbr":
            n = p[2].strip("_")
            desc = f"{p[3]} layer at {names.get(n, 'node ' + n)}"
            out.append(f"{l[:118]:<120} <- {desc}")
            hops.append(float(p[1]))
    elif len(p) >= 12 and p[11] == uid and p[4] == "cbr":
        desc = f"wired DS: {names.get(p[2], p[2])} -> {names.get(p[3], p[3])}"
        out.append(f"{l:<120} <- {desc}")
        hops.append(float(p[1]))
out.append("-" * 100)
if hops:
    out.append(f"End-to-end: {hops[0]:.6f} s -> {hops[-1]:.6f} s = {1000*(hops[-1]-hops[0]):.3f} ms "
               f"(STA -> AP1 -> DS-SWITCH -> AP2 -> STA)")
os.makedirs(os.path.join(ROOT, "ESS", "results"), exist_ok=True)
open(os.path.join(ROOT, "ESS", "results", f"ess_{scen}_interbss_path.txt"), "w").write("\n".join(out) + "\n")
print("\n".join(out))
