#!/usr/bin/env bash
# =============================================================================
#  setup.sh - install NS-2.35, NAM, AWK, Python/Matplotlib and the X11 tools
#  used for genuine screenshots (Ubuntu 22.04/24.04, run as root or via sudo).
# =============================================================================
set -euo pipefail
SUDO=""; [ "$(id -u)" -ne 0 ] && SUDO="sudo"
export DEBIAN_FRONTEND=noninteractive
$SUDO apt-get update -qq
$SUDO apt-get install -y -qq ns2 nam tcl8.6 gawk python3 python3-pip bc zip \
     xvfb openbox xterm x11-apps x11-utils x11-xserver-utils xdotool imagemagick \
     fonts-dejavu xfonts-base xfonts-75dpi xfonts-100dpi
python3 -c "import matplotlib, numpy" 2>/dev/null || \
    python3 -m pip install --quiet matplotlib numpy || \
    $SUDO apt-get install -y -qq python3-matplotlib python3-numpy

# --- NAM 1.15 + Tk 8.6.14 compatibility fix -----------------------------------
# tclcl (used by nam) replaces Tcl's `source` by a 1-argument proc, but Tk 8.6.14
# library scripts call `source -encoding utf-8 file` -> nam aborts with "nam: ".
# Fix WITHOUT touching system files: a private copy of the Tk library and of
# libtclcl with the "-encoding utf-8" option blanked out (same byte length),
# used only by nam through TK_LIBRARY / LD_LIBRARY_PATH (see run_nam.sh).
FIX=/opt/tk_nam_fix
$SUDO mkdir -p $FIX/lib
$SUDO rm -rf $FIX/tk8.6 && $SUDO cp -r /usr/share/tcltk/tk8.6 $FIX/
$SUDO grep -rl "source -encoding utf-8" $FIX/tk8.6 | xargs -r $SUDO sed -i 's/source -encoding utf-8 /source /g'
$SUDO python3 - <<'PY'
src = '/lib/x86_64-linux-gnu/libtclcl.so.1'
b = open(src, 'rb').read()
old = b'source -encoding utf-8 '
open('/opt/tk_nam_fix/lib/libtclcl.so.1', 'wb').write(b.replace(old, b'source' + b' ' * (len(old) - 6)))
PY
echo "ns version : $(echo 'puts [ns-version]; exit' > /tmp/v.tcl && ns /tmp/v.tcl)"
echo "nam        : $(dpkg-query -W -f='${Version}' nam)"
echo "awk        : $(awk --version | head -1)"
echo "python     : $(python3 --version), matplotlib $(python3 -c 'import matplotlib; print(matplotlib.__version__)')"
echo "setup complete"
