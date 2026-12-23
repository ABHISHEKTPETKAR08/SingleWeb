#!/usr/bin/env bash
# nam.sh <file.nam> - open a NAM animation (uses the Tk fix made by install_ns2.sh)
FIX="$HOME/.nam_tk_fix"
if [ -d "$FIX/tk8.6" ]; then
    exec env LD_LIBRARY_PATH="$FIX/lib${LD_LIBRARY_PATH:+:$LD_LIBRARY_PATH}" TK_LIBRARY="$FIX/tk8.6" nam "$@"
fi
exec nam "$@"
