#!/usr/bin/awk -f
# =============================================================================
#  trace_analyzer.awk  --  reusable NS-2 trace analyser (FA-2)
#  Handles: wired trace format, old wireless trace format and mixed
#           wired-cum-wireless traces (hierarchical addresses).
#  Usage :  awk -v nam=<file.nam> -v label=<name> -f trace_analyzer.awk <file.tr>
#           (nam is optional; it supplies the address -> node-id map that is
#            needed to recognise delivery at a WIRED destination with
#            hierarchical addresses, e.g. 0.0.0 -> node 0)
#  Method:
#   * only application packets of type "cbr" are counted (routing/ARP/MAC
#     control packets such as DSDV "message", ARP, RTS/CTS/ACK are ignored)
#   * every packet is identified by its ns-2 UNIQUE PACKET ID (uid), which is
#     preserved end-to-end, across MAC retransmissions and wired hops
#   * SENT     : first AGT "s" event of the uid (wireless source) or first
#                event ("+", or "d" if dropped on entry) at the source node
#   * RECEIVED : first AGT "r" event of the uid (wireless destination) or
#                first "r" event whose to-node is the destination node (wired)
#                -> duplicate receptions are counted once (reported apart)
#   * PDR = received/sent*100, Loss = (sent-received)/sent*100
#   * Throughput = received application bytes*8 / (T_last_rx - T_first_tx)/1000
#   * Delay = mean(t_rx - t_tx) over received packets (ms)
# =============================================================================
function node_of(addr,   a, n) {          # "1.0.1.0" (addr.port) -> node id
    n = split(addr, a, ".")
    if (n <= 1) return addr
    sub(/\.[0-9]+$/, "", addr)              # strip port
    if (addr in a2id) return a2id[addr]
    return addr                             # flat addressing: node == address
}
function hier_of(a) {                       # ns-2 hierarchical int address -> node id
    a = a + 0
    if (a < 2048) return a
    h = int(a / 4194304) "." (int(a / 2048) % 2048) "." (a % 2048)
    return (h in a2id) ? a2id[h] : h
}
BEGIN {
    if (nam != "") {                        # address -> node id map from NAM
        while ((getline line < nam) > 0) {
            if (line !~ /^n -t \*/) continue
            na = split(line, f, " "); ad = ""; id = ""
            for (k = 1; k < na; k++) { if (f[k] == "-a") ad = f[k+1]; if (f[k] == "-s") id = f[k+1] }
            if (id != "") { if (ad == "") ad = id; a2id[ad] = id }
        }
        close(nam)
    }
    sent = recv = dup = bytes = dsum = 0; first_tx = -1; last_rx = 0
}
# ---------------- old wireless format:  ev t _n_ LAYER rsn uid type size ... ------
$3 ~ /^_[0-9]+_$/ {
    if ($7 != "cbr") next
    ev = $1; t = $2 + 0; uid = $6; nd = substr($3, 2, length($3) - 2)
    if (ev == "s" && $4 == "AGT" && !(uid in tx)) {
        tx[uid] = t; sz[uid] = $8; sent++
        dst = $15; sub(/:.*/, "", dst)
        fl[uid] = "n" nd "->n" hier_of(dst)
        if (first_tx < 0 || t < first_tx) first_tx = t
    } else if (ev == "r" && $4 == "AGT" && (uid in tx)) {
        if (uid in rx) { dup++; next }
        rx[uid] = t
    } else if (ev == "D") {
        drops[$4 "/" $5]++
    }
    next
}
# ---------------- wired format:  ev t from to type size flags fid src dst seq uid ---
$1 ~ /^[-+rd]$/ && $5 == "cbr" {
    ev = $1; t = $2 + 0; from = $3; to = $4; uid = $12
    # first appearance at the source node (+ enqueue, or d if dropped on entry)
    if (!(uid in tx) && from == node_of($9)) {
        tx[uid] = t; sz[uid] = $6; sent++
        fl[uid] = "n" from "->n" node_of($10)
        if (first_tx < 0 || t < first_tx) first_tx = t
    } else if (ev == "r" && (uid in tx) && to == node_of($10)) {
        if (uid in rx) { dup++; next }
        rx[uid] = t
    }
    if (ev == "d") drops["link " from "-" to]++
    next
}
END {
    for (u in rx) {
        recv++; bytes += sz[u]; d = rx[u] - tx[u]; dsum += d
        if (rx[u] > last_rx) last_rx = rx[u]
        fr[fl[u]]++; fd[fl[u]] += d
    }
    for (u in tx) fs[fl[u]]++
    lost = sent - recv
    dur  = (recv > 0) ? last_rx - first_tx : 0
    pdr  = (sent > 0) ? 100.0 * recv / sent : 0
    loss = (sent > 0) ? 100.0 * lost / sent : 0
    thr  = (dur > 0)  ? bytes * 8 / dur / 1000.0 : 0
    dly  = (recv > 0) ? 1000.0 * dsum / recv : 0
    printf "==================== %s ====================\n", label
    printf "Packets sent              : %d\n", sent
    printf "Packets received          : %d\n", recv
    printf "Packets lost              : %d\n", lost
    printf "Duplicate receptions      : %d (ignored)\n", dup
    printf "Packet delivery ratio     : %.2f %%\n", pdr
    printf "Packet loss ratio         : %.2f %%\n", loss
    printf "Received payload bytes    : %d\n", bytes
    printf "Measurement duration      : %.4f s (first tx %.4f -> last rx %.4f)\n", dur, first_tx, last_rx
    printf "Throughput                : %.2f kbps\n", thr
    printf "Average end-to-end delay  : %.3f ms\n", dly
    printf "Per-flow (src->dst : sent recv PDR%% delay_ms)\n"
    for (k in fs) printf "   %-14s : %6d %6d %7.2f %9.3f\n", k, fs[k], fr[k], 100.0*fr[k]/fs[k], (fr[k] > 0 ? 1000.0*fd[k]/fr[k] : 0)
    printf "Drop events (cbr) by layer/reason or link:\n"
    nd = 0; for (k in drops) { printf "   %-14s : %d\n", k, drops[k]; nd++ }
    if (nd == 0) printf "   none\n"
    printf "CSV,%s,%d,%d,%d,%.2f,%.2f,%.2f,%.3f,%.4f,%d\n", label, sent, recv, lost, pdr, loss, thr, dly, dur, dup
}
