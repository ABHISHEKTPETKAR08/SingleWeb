#!/usr/bin/env bash
# =============================================================================
#  install_ns2.sh - install NS-2.35, NAM, AWK and Python plotting libraries on
#  Kali Linux / Debian / Ubuntu / Windows WSL2 (Ubuntu), then prepare the NAM
#  Tk fix used by nam.sh.   Usage:  bash install_ns2.sh
# =============================================================================
set -euo pipefail
SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
export DEBIAN_FRONTEND=noninteractive
$SUDO apt-get update
$SUDO apt-get install -y ns2 nam tcl8.6 tk8.6 gawk python3 python3-matplotlib python3-numpy

# --- NAM 1.15 + Tk >= 8.6.14 fix ---------------------------------------------
# tclcl (inside nam) replaces Tcl's `source` by a 1-argument proc, but Tk 8.6.14+
# library scripts call `source -encoding utf-8 file` -> nam stops with "nam: ".
# Fix without touching system files: private copies of the Tk library and of
# libtclcl with "-encoding utf-8" blanked out (same length), used only by nam.sh.
# Harmless on systems that do not have the problem.
FIX="$HOME/.nam_tk_fix"; rm -rf "$FIX"; mkdir -p "$FIX/lib"
TK=$(ls -d /usr/share/tcltk/tk8.6 2>/dev/null || true)
[ -n "$TK" ] && cp -r "$TK" "$FIX/tk8.6" && \
    grep -rl "source -encoding utf-8" "$FIX/tk8.6" | xargs -r sed -i 's/source -encoding utf-8 /source /g'
LIB=$(ldd "$(command -v nam)" | awk '/libtclcl/ {print $3}')
[ -n "$LIB" ] && python3 - "$LIB" "$FIX/lib/$(basename "$LIB")" <<'PY'
import sys
b = open(sys.argv[1], 'rb').read(); old = b'source -encoding utf-8 '
open(sys.argv[2], 'wb').write(b.replace(old, b'source' + b' ' * (len(old) - 6)))
PY
echo 'puts "ns version: [ns-version]"; exit' > /tmp/nsv.tcl && ns /tmp/nsv.tcl
echo "nam package : $(dpkg-query -W -f='${Version}' nam)"
echo "install complete - now run:  bash run.sh all"
