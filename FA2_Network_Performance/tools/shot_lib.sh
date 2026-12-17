#!/usr/bin/env bash
# =============================================================================
#  shot_lib.sh - helpers to capture GENUINE screenshots of real NAM, xterm and
#  image-viewer windows running on an X server (Xvfb :99, 1920x1080, openbox).
#  Sourced by capture_screenshots.sh.  Nothing is drawn synthetically: every
#  PNG is an `import -window root` grab of the live X display.
# =============================================================================
export DISPLAY=${DISPLAY_NUM:-:99}
# NAM 1.15 + Tk 8.6.14 fix (see setup.sh / VALIDATION.md): tclcl overrides
# `source` with a 1-argument proc, while Tk 8.6.14 calls `source -encoding`.
export NAMFIX=/opt/tk_nam_fix
NAMENV="env LD_LIBRARY_PATH=$NAMFIX/lib TK_LIBRARY=$NAMFIX/tk8.6"
XTFONT=${XTFONT:-"DejaVu Sans Mono"}

start_x() {
    if ! xdpyinfo >/dev/null 2>&1; then
        Xvfb "$DISPLAY" -screen 0 1920x1080x24 -nolisten tcp >/dev/null 2>&1 &
        sleep 2
    fi
    pgrep -x openbox >/dev/null || { openbox >/dev/null 2>&1 & sleep 1; }
    xsetroot -solid "#2b3a4a" 2>/dev/null || true
}

grab() {                       # grab <out.png>
    sleep "${SETTLE:-1}"
    import -window root "$1"
    echo "  captured $(basename "$1")"
}

# shot_term <out.png> <title> <font-size> <command...>
# Runs the command for real inside an xterm and captures the window.
shot_term() {
    local out=$1 title=$2 fs=$3; shift 3
    local cmd="$*"
    # the command is written to a script file so that quotes/parentheses in it
    # are never re-parsed; the script echoes the command line, then runs it
    local sc; sc=$(mktemp /tmp/shot_term.XXXXXX.sh)
    { echo "cd '$ROOT'"; printf 'cat <<'"'"'__CMD__'"'"'\n$ %s\n__CMD__\n' "$cmd"; echo "$cmd"; } > "$sc"
    xterm -geometry 1920x1080+0+0 -fa "$XTFONT" -fs "$fs" -bg "#101418" -fg "#e8e8e8" \
          -T "$title" -xrm 'XTerm*saveLines: 4000' -hold -e bash "$sc" &
    local pid=$!
    sleep "${TERMWAIT:-3}"
    local w; w=$(xdotool search --pid $pid 2>/dev/null | tail -1)
    [ -n "$w" ] && xdotool windowsize "$w" 1920 1050 windowmove "$w" 0 0 2>/dev/null
    grab "$out"
    kill $pid 2>/dev/null; wait $pid 2>/dev/null; rm -f "$sc"
}

# shot_nam <out.png> <file.nam> <time> [zoom_clicks] [play_ms]
# Opens the trace in the real NAM, jumps to <time>, optionally zooms in and
# plays the animation for <play_ms> ms, then captures the window.
shot_nam() {
    local out=$1 nam=$2 t=$3 zoom=${4:-0} play=${5:-0} ww=${NAMW:-1920}
    $NAMENV nam -r "${NAMRATE:-0.5ms}" -j "$t" "$nam" >/dev/null 2>&1 &
    local pid=$!
    local w="" c="" i
    for i in $(seq 1 40); do
        w=$(xdotool search --name "^nam: " 2>/dev/null | head -1)
        [ -n "$w" ] && break; sleep 0.25
    done
    sleep 1.5
    c=$(xdotool search --name "Nam Console" 2>/dev/null | head -1)
    [ -n "$c" ] && xdotool windowunmap "$c"
    xdotool windowsize "$w" "$ww" 1050 windowmove "$w" 0 0
    sleep 1.5
    [ -n "${SIDECMD:-}" ] && side_term "$ww"
    for ((i = 0; i < zoom; i++)); do xdotool mousemove 23 123 click 1; sleep 0.6; done
    if [ "$play" != "0" ]; then
        xdotool mousemove 1201 75 click 1                      # play
        sleep "$(echo "$play/1000" | bc -l)"
        xdotool mousemove 860 75 click 1                       # stop
    fi
    xdotool mousemove 1910 1070
    SETTLE=1.5 grab "$out"
    kill $pid ${SIDEPID:-} 2>/dev/null; wait $pid ${SIDEPID:-} 2>/dev/null; SIDEPID=""
}

# side_term <x>: xterm to the right of a narrowed NAM window running $SIDECMD
# (used for the topology shots: live NAM topology + the Tcl code that builds it)
side_term() {
    local x=$1 sc; sc=$(mktemp /tmp/side_term.XXXXXX.sh)
    { echo "cd '$ROOT'"; printf 'cat <<'"'"'__CMD__'"'"'\n$ %s\n__CMD__\n' "$SIDECMD"; echo "$SIDECMD"; } > "$sc"
    xterm -fa "$XTFONT" -fs "${SIDEFS:-10}" -bg "#101418" -fg "#e8e8e8" -T "topology code" -hold -e bash "$sc" &
    SIDEPID=$!
    sleep 2.5
    local w; w=$(xdotool search --pid $SIDEPID 2>/dev/null | tail -1)
    [ -n "$w" ] && xdotool windowsize "$w" $((1920 - x - 4)) 1050 windowmove "$w" $((x + 4)) 0 2>/dev/null
    sleep 0.5
}

# shot_img <out.png> <image.png> <title>   - real ImageMagick `display` window
shot_img() {
    local out=$1 img=$2 title=$3
    display -title "$title" -geometry +0+0 -resize 1900x1030 "$img" &
    local pid=$!
    sleep 3
    grab "$out"
    kill $pid 2>/dev/null; wait $pid 2>/dev/null
}
