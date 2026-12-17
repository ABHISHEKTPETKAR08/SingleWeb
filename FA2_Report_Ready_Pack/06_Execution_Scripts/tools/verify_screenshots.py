#!/usr/bin/env python3
"""verify_screenshots.py - check every screenshot:
  * size 1920x1080
  * not blank (mean per-channel pixel standard deviation >= 8, >= 8 colours)
  * no exact duplicate (MD5 of the PNG file)
  * no near-duplicate: full-resolution pixel comparison against every other
    screenshot; a pair is flagged when fewer than 0.1 % of the pixels
    (2074 px) differ by more than 16 grey levels.
Prints a table plus, for each screenshot, its closest other screenshot and the
number of differing pixels.  Exit status 1 if anything is flagged."""
import glob, hashlib, os, sys
import numpy as np
from PIL import Image, ImageStat

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
files = sorted(glob.glob(os.path.join(ROOT, "Screenshots", "*", "*.png")))
LIMIT = int(0.001 * 1920 * 1080)
rels, grey, info, md5 = [], [], [], {}
for f in files:
    im = Image.open(f).convert("RGB")
    rel = os.path.relpath(f, os.path.join(ROOT, "Screenshots"))
    sd = sum(ImageStat.Stat(im).stddev) / 3
    ncol = len(im.resize((480, 270)).getcolors(1 << 24) or [])
    h = hashlib.md5(open(f, "rb").read()).hexdigest()
    rels.append(rel)
    grey.append(np.asarray(im.convert("L"), dtype=np.int16))
    info.append((im.size, sd, ncol, h))

bad = 0
print(f"{'screenshot':<46}{'size':>11}{'stddev':>8}{'colours':>9}"
      f"{'closest other screenshot':>40}{'diff px':>10}  status")
for i, rel in enumerate(rels):
    size, sd, ncol, h = info[i]
    status = []
    if size != (1920, 1080):
        status.append("SIZE")
    if sd < 8 or ncol < 8:
        status.append("BLANK?")
    if h in md5:
        status.append(f"DUPLICATE of {md5[h]}")
    md5.setdefault(h, rel)
    best, bestn = "-", -1
    for j, other in enumerate(rels):
        if j == i or grey[j].shape != grey[i].shape:
            continue
        n = int(np.count_nonzero(np.abs(grey[i] - grey[j]) > 16))
        if bestn < 0 or n < bestn:
            best, bestn = other, n
    if 0 <= bestn < LIMIT:
        status.append(f"NEAR-DUP of {best}")
    bad += bool(status)
    print(f"{rel:<46}{size[0]:>5}x{size[1]:<5}{sd:>8.1f}{ncol:>9}{best:>40}{bestn:>10}  "
          f"{'OK' if not status else ', '.join(status)}")
print(f"\n{len(files)} screenshots checked, {bad} flagged "
      f"(near-duplicate threshold: < {LIMIT} differing pixels)")
sys.exit(1 if bad else 0)
