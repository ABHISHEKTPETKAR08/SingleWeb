#!/usr/bin/env bash
# run_nam.sh <file.nam> [nam options] - start NAM with the Tk 8.6.14 fix (see setup.sh)
exec env LD_LIBRARY_PATH=/opt/tk_nam_fix/lib TK_LIBRARY=/opt/tk_nam_fix/tk8.6 nam "$@"
