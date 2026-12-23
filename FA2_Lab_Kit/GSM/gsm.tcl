# =============================================================================
#  FA-2 Mission 2 : GSM-INSPIRED TDMA cell in NS-2.35 (native Mac/Tdma)
#  -----------------------------------------------------------------------------
#  NS-2.35 has no native GSM stack.  This script is a clearly labelled
#  GSM-INSPIRED model built on the NATIVE ns-2 TDMA MAC (Mac/Tdma):
#    * one carrier shared in TIME: Mac/Tdma builds a frame of
#      1 preamble slot + 1 data slot per radio (BTS + each MS); at most
#      max_node_num_ = 8 radios per carrier (GSM: 8 time slots/carrier)
#    * every radio owns exactly one slot per frame and may transmit ONE
#      packet per frame, only inside its slot (centralised static slot
#      allocation: no contention, no collisions).  More users => longer
#      frame => smaller share of the carrier for each user.
#    * slot length fits one 512-byte CBR packet (slot_packet_len_ = 600 B)
#    * carrier rate scaled to 2 Mb/s (ns-2 Mac/Tdma default) so that a slot
#      carries a whole IP packet (real GSM: 270.833 kb/s, 156.25-bit bursts)
#  Topology : BTS at the cell centre of a 1000 m x 1000 m area, mobile
#             stations (MS) inside the 250 m coverage radius, uplink MS->BTS.
#  Radio    : TwoRayGround propagation, OmniAntenna, DumbAgent routing
#             (single-hop cell, so no routing-protocol packets in the air).
#  Scenarios (argv 0):
#    normal  : 3 MS, CBR interval 0.05 s
#    users   : 6 MS, CBR interval 0.05 s        (increased users)
#    traffic : 3 MS, CBR interval 0.01 s        (high traffic)
#    stress  : 6 MS, CBR interval 0.01 s        (users + traffic)
#    failure : 3 MS, 0.05 s, MS2 drives out of coverage at t=8 s
#              (radio-link failure) and returns at t=14 s
#    blocking: 8 MS + BTS = 9 radios > 8 slots -> slot exhaustion
#              (ns-2 Mac/Tdma aborts: GSM-style call blocking demo)
#  Usage : ns gsm.tcl <scenario>      (run from the GSM directory)
# =============================================================================

set scen [expr {$argc > 0 ? [lindex $argv 0] : "normal"}]

set val(chan)   Channel/WirelessChannel
set val(prop)   Propagation/TwoRayGround
set val(netif)  Phy/WirelessPhy
set val(mac)    Mac/Tdma
set val(ifq)    Queue/DropTail/PriQueue
set val(ll)     LL
set val(ant)    Antenna/OmniAntenna
set val(ifqlen) 50
set val(rp)     DumbAgent
set val(x)      1000
set val(y)      1000
set val(stop)   20.0
set val(tstart) 1.0
set val(tstop)  18.0
set val(pkt)    512
set val(seed)   12345
set val(slots)  8          ;# time slots per TDMA frame (GSM: 8)
set val(slotB)  600        ;# bytes per slot (one 512 B packet + headers)
set val(rate)   2.0e6      ;# carrier bit rate (b/s)

switch -- $scen {
    normal   { set val(n) 3; set val(iv) 0.05; set val(fail) 0 }
    users    { set val(n) 6; set val(iv) 0.05; set val(fail) 0 }
    traffic  { set val(n) 3; set val(iv) 0.01; set val(fail) 0 }
    stress   { set val(n) 6; set val(iv) 0.01; set val(fail) 0 }
    failure  { set val(n) 3; set val(iv) 0.05; set val(fail) 1 }
    blocking { set val(n) 8; set val(iv) 0.05; set val(fail) 0 }
    default  { puts "unknown scenario $scen"; exit 1 }
}

global defaultRNG
$defaultRNG seed $val(seed)
ns-random $val(seed)

# ---------------- TDMA MAC parameters ------------------------------------------
Mac/Tdma set slot_packet_len_ $val(slotB)
Mac/Tdma set max_node_num_    $val(slots)
Mac/Tdma set bandwidth_       $val(rate)
set slotT  [expr {$val(slotB)*8.0/$val(rate)}]
puts "============================================================"
puts " GSM-INSPIRED TDMA CELL (native ns-2 Mac/Tdma) | scenario = $scen"
puts "============================================================"
puts [format " Carrier rate %.3f Mb/s | max %d radios (slots) per carrier | slot = %d B = %.2f ms" [expr $val(rate)/1e6] $val(slots) $val(slotB) [expr $slotT*1e3]]
set fslots [expr {$val(n)+2}]
puts [format " Expected frame = preamble + BTS + %d MS = %d slots = %.1f ms -> max %.1f pkt/s per MS" $val(n) $fslots [expr $fslots*$slotT*1e3] [expr 1.0/($fslots*$slotT)]]
puts [format " Radios needing a slot: BTS + %d MS = %d (limit %d)" $val(n) [expr $val(n)+1] $val(slots)]
puts [format " Offered load per MS = %.2f kb/s (%d B every %.3f s = %.0f pkt/s)" [expr $val(pkt)*8/$val(iv)/1e3] $val(pkt) $val(iv) [expr 1.0/$val(iv)]]

# ---------------- simulator / traces -------------------------------------------
set ns [new Simulator]
file mkdir traces
set tf [open traces/gsm_$scen.tr w];  $ns trace-all $tf
set nf [open traces/gsm_$scen.nam w]; $ns namtrace-all-wireless $nf $val(x) $val(y)
set topo [new Topography]; $topo load_flatgrid $val(x) $val(y)
create-god [expr {$val(n)+1}]

$ns node-config -adhocRouting $val(rp) -llType $val(ll) -macType $val(mac) \
    -ifqType $val(ifq) -ifqLen $val(ifqlen) -antType $val(ant) \
    -propType $val(prop) -phyType $val(netif) -channel [new $val(chan)] \
    -topoInstance $topo -agentTrace ON -routerTrace ON -macTrace ON -movementTrace OFF

# ---------------- nodes: node 0 = BTS, nodes 1..n = MS ----------------------------
set BTS [$ns node]; $BTS random-motion 0
$BTS set X_ 500.0; $BTS set Y_ 500.0; $BTS set Z_ 0.0
set PI 3.14159265
for {set i 1} {$i <= $val(n)} {incr i} {
    set MS($i) [$ns node]; $MS($i) random-motion 0
    set a [expr {2*$PI*($i-1)/$val(n) + $PI/2}]
    $MS($i) set X_ [expr {500.0 + 150.0*cos($a)}]
    $MS($i) set Y_ [expr {500.0 + 150.0*sin($a)}]
    $MS($i) set Z_ 0.0
}
# colours must be set before initial_node_pos (they are copied into the NAM node record)
$BTS color red
for {set i 1} {$i <= $val(n)} {incr i} { $MS($i) color blue }
$ns initial_node_pos $BTS 45
for {set i 1} {$i <= $val(n)} {incr i} { $ns initial_node_pos $MS($i) 35 }
$ns at 0.0 "$BTS label BTS(sink)"; $ns at 0.0 "$BTS color red"
for {set i 1} {$i <= $val(n)} {incr i} { $ns at 0.0 "$MS($i) label MS$i"; $ns at 0.0 "$MS($i) color blue" }

# ---------------- traffic: UDP/CBR uplink MS_i -> BTS ------------------------------
for {set i 1} {$i <= $val(n)} {incr i} {
    set udp($i) [new Agent/UDP]; $udp($i) set fid_ $i
    $ns attach-agent $MS($i) $udp($i)
    set sink($i) [new Agent/Null]; $ns attach-agent $BTS $sink($i)
    $ns connect $udp($i) $sink($i)
    set cbr($i) [new Application/Traffic/CBR]
    $cbr($i) set packetSize_ $val(pkt)
    $cbr($i) set interval_ $val(iv)
    $cbr($i) set random_ 0
    $cbr($i) attach-agent $udp($i)
    $ns at [expr {$val(tstart) + 0.003*($i-1)}] "$cbr($i) start"
    $ns at $val(tstop) "$cbr($i) stop"
}

$ns at 0.5 "$ns trace-annotate \"GSM-inspired TDMA: BTS + $val(n) MS, frame = preamble + [expr $val(n)+1] slots, one slot per radio\""
# ---------------- failure: radio-link failure by leaving coverage -------------------
if {$val(fail)} {
    $ns at 8.0  "$MS(2) setdest 980.0 980.0 150.0"
    $ns at 8.0  "$ns trace-annotate \"FAILURE t=8s: MS2 leaves BTS coverage (radio-link failure)\""
    $ns at 8.0  "$MS(2) color orange"
    $ns at 8.0  "puts \"t=8.0  FAILURE: MS2 moving out of coverage (setdest 980,980)\""
    $ns at 14.0 "$MS(2) setdest 425.0 630.0 150.0"
    $ns at 14.0 "$ns trace-annotate \"RECOVERY t=14s: MS2 returns into coverage\""
    $ns at 14.0 "puts \"t=14.0 RECOVERY: MS2 returning into coverage\""
    $ns at 16.5 "$MS(2) color blue"
}

proc finish {} {
    global ns tf nf scen
    $ns flush-trace; close $tf; close $nf
    puts "Simulation finished: traces/gsm_$scen.tr  traces/gsm_$scen.nam"
    exit 0
}
for {set i 0} {$i <= $val(n)} {incr i} {
    set nd [expr {$i == 0 ? $BTS : $MS($i)}]
    $ns at $val(stop) "$nd reset"
}
$ns at $val(stop) "finish"
puts "Running GSM-inspired TDMA simulation ($val(n) MS, interval $val(iv) s, $val(stop) s) ..."
$ns run
