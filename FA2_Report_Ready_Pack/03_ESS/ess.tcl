# =============================================================================
#  FA-2 Mission 3 : IEEE 802.11 ESS (Extended Service Set) in NS-2.35
#  -----------------------------------------------------------------------------
#  Infrastructure WLAN built with the standard ns-2 WIRED-CUM-WIRELESS model:
#    * hierarchical addressing: domain 0 = wired DS + server,
#                               domain 1 = BSS1, domain 2 = BSS2
#    * AP1 / AP2 are ns-2 BASE-STATION nodes (-wiredRouting ON): each STA is
#      registered to its AP with "base-station", so every packet leaving a
#      BSS is relayed by the AP onto the wired DISTRIBUTION SYSTEM (DS).
#      This is NOT an ad hoc network: STAs never route through each other.
#    * IEEE 802.11 DCF MAC (Mac/802_11, 2 Mb/s data, 1 Mb/s basic rate),
#      TwoRayGround, OmniAntenna.  BSS1 and BSS2 use two separate channel
#      objects (= non-overlapping RF channels, e.g. ch 1 / ch 6), so the
#      two APs (109 m apart) do not interfere.
#    * DS = AP1 --- DS-switch --- AP2, DS-switch --- destination SERVER
#      (10 Mb/s Ethernet links, 1 ms per hop).  DSDV runs only inside each BSS (STA<->AP).
#  Traffic: UDP/CBR uplinks to the SERVER and INTER-BSS flows
#           (STA in BSS1 -> AP1 -> DS -> AP2 -> STA in BSS2 and reverse).
#  Scenarios (argv 0):
#    normal  : 3 transmitters, CBR 0.05 s   (3 STA per BSS)
#    users   : 6 transmitters, CBR 0.05 s   (4 STA per BSS)
#    traffic : 3 transmitters, CBR 0.01 s
#    stress  : 6 transmitters, CBR 0.01 s
#    failure : 3 transmitters, 0.05 s, DS link AP1--DS-switch DOWN 8-12 s
#  Usage : ns ess.tcl <scenario>       (run from the ESS directory)
#  Note  : ns-2.35's optional 802.11 infrastructure mode ($mac ap ...,
#          beacons/association) was tested and failed to deliver BSS1 data
#          in wired-cum-wireless (see VALIDATION.md), so it is not used.
# =============================================================================

set scen [expr {$argc > 0 ? [lindex $argv 0] : "normal"}]

set val(chan)   Channel/WirelessChannel
set val(prop)   Propagation/TwoRayGround
set val(netif)  Phy/WirelessPhy
set val(mac)    Mac/802_11
set val(ifq)    Queue/DropTail/PriQueue
set val(ll)     LL
set val(ant)    Antenna/OmniAntenna
set val(ifqlen) 50
set val(rp)     DSDV
set val(x)      1000
set val(y)      1000
set val(stop)   20.0
set val(tstart) 1.0
set val(tstop)  18.0
set val(pkt)    512
set val(seed)   12345

switch -- $scen {
    normal  { set val(ntx) 3; set val(sta) 3; set val(iv) 0.05; set val(fail) 0 }
    users   { set val(ntx) 6; set val(sta) 4; set val(iv) 0.05; set val(fail) 0 }
    traffic { set val(ntx) 3; set val(sta) 3; set val(iv) 0.01; set val(fail) 0 }
    stress  { set val(ntx) 6; set val(sta) 4; set val(iv) 0.01; set val(fail) 0 }
    failure { set val(ntx) 3; set val(sta) 3; set val(iv) 0.05; set val(fail) 1 }
    default { puts "unknown scenario $scen"; exit 1 }
}

global defaultRNG
$defaultRNG seed $val(seed)
ns-random $val(seed)

Mac/802_11 set dataRate_  2Mb
Mac/802_11 set basicRate_ 1Mb

set ns [new Simulator]
# NAM: ns-2.35 writes wired-node records without a size (-z); in a wireless
# NAM trace such nodes are drawn as tiny dots.  Same as the library proc
# but with an explicit size (metres) added.
Node instproc dump-namconfig {} {
    $self instvar attr_ id_ address_ X_ Y_ Z_
    set ns [Simulator instance]
    # base stations are wireless nodes: their NAM record (with size) is
    # written by initial_node_pos, a second record would duplicate them
    if {[string match "*MobileNode*" [$self info class]]} { return }
    foreach {k d} {SHAPE circle COLOR black LCOLOR black} { if {![info exists attr_($k)]} { set attr_($k) $d } }
    set rec [list n -t * -a $address_ -s $id_ -S UP -v $attr_(SHAPE) -c $attr_(COLOR) -i $attr_(LCOLOR)]
    if {[info exists X_] && [info exists Y_]} { lappend rec -x $X_ -y $Y_ -Z 0 }
    $ns puts-nam-config [concat $rec -z 22]
}
# NAM lays out wired links (also those to base stations) by their drawing
# length, not by node coordinates.  The library proc writes no length (-h),
# which draws AP-DSW as ~35 m instead of the real 77 m.  Same proc with an
# explicit length: -h 41 was calibrated so that NAM shows SERVER, DS-SWITCH
# and both APs at their true coordinates (77 m spacing, see VALIDATION.md).
set val(namlinklen) 41
SimpleLink instproc dump-namconfig {} {
    $self instvar link_ attr_ fromNode_ toNode_
    global val
    if {![info exists attr_(COLOR)]} { set attr_(COLOR) black }
    set ns [Simulator instance]
    set rec [list l -t * -s [$fromNode_ id] -d [$toNode_ id] -S UP -r [$link_ set bandwidth_] \
                 -D [$link_ set delay_] -c $attr_(COLOR) -h $val(namlinklen)]
    if {[info exists attr_(ORIENTATION)]} { lappend rec -o $attr_(ORIENTATION) }
    $ns puts-nam-config [join $rec " "]
}
# ---------------- hierarchical addressing ---------------------------------------
$ns node-config -addressType hierarchical
AddrParams set domain_num_ 3                       ;# wired, BSS1, BSS2
AddrParams set cluster_num_ {1 1 1}
AddrParams set nodes_num_ [list 2 [expr {$val(sta)+1}] [expr {$val(sta)+1}]]

file mkdir traces
set tf [open traces/ess_$scen.tr w];  $ns trace-all $tf
set nf [open traces/ess_$scen.nam w]; $ns namtrace-all-wireless $nf $val(x) $val(y)
set topo [new Topography]; $topo load_flatgrid $val(x) $val(y)
create-god [expr {2 + 2*$val(sta)}]                 ;# wireless nodes only

puts "============================================================"
puts " IEEE 802.11 ESS (2 BSS + wired DS) | scenario = $scen"
puts "============================================================"
puts " Domain 0 (wired DS): 0.0.0 SERVER, 0.0.1 DS-SWITCH"
puts " Domain 1 (BSS1)    : 1.0.0 AP1 + $val(sta) STA    Domain 2 (BSS2): 2.0.0 AP2 + $val(sta) STA"
puts [format " %d transmitters, CBR %d B every %.3f s (%.2f kb/s each), 802.11 data 2 Mb/s" $val(ntx) $val(pkt) $val(iv) [expr $val(pkt)*8/$val(iv)/1e3]]

# ---------------- wired distribution system ---------------------------------------
set SRV [$ns node 0.0.0]; $SRV set X_ 500.0; $SRV set Y_ 620.0; $SRV set Z_ 0.0
set DSW [$ns node 0.0.1]; $DSW set X_ 500.0; $DSW set Y_ 543.0; $DSW set Z_ 0.0
$SRV color red;   $SRV shape square
$DSW color black; $DSW shape hexagon

# ---------------- access points (base stations) and stations ---------------------------
set chan(1) [new $val(chan)]                      ;# RF channel of BSS1
set chan(2) [new $val(chan)]                      ;# RF channel of BSS2
# AP positions: 77 m from the DS-switch at 225/315 deg (the NAM link length
# above is calibrated to this spacing, so the drawing matches the geometry)
set apX(1) 445.6; set apX(2) 554.4; set apY 488.6
set PI 3.14159265
proc wcfg {b wr} {                                  ;# wireless node-config for BSS b
    global ns val chan topo
    $ns node-config -adhocRouting $val(rp) -llType $val(ll) -macType $val(mac) \
        -ifqType $val(ifq) -ifqLen $val(ifqlen) -antType $val(ant) \
        -propType $val(prop) -phyType $val(netif) -channel $chan($b) \
        -topoInstance $topo -wiredRouting $wr \
        -agentTrace ON -routerTrace OFF -macTrace ON -movementTrace OFF
}
# (ns-2.35 hierarchical routing needs all base stations created before the STAs)
for {set b 1} {$b <= 2} {incr b} {
    wcfg $b ON
    set AP($b) [$ns node $b.0.0]; $AP($b) random-motion 0
    $AP($b) set X_ $apX($b); $AP($b) set Y_ $apY; $AP($b) set Z_ 0.0
    $AP($b) color blue
}
for {set b 1} {$b <= 2} {incr b} {
    wcfg $b OFF
    for {set j 1} {$j <= $val(sta)} {incr j} {
        set STA($b,$j) [$ns node $b.0.$j]; $STA($b,$j) random-motion 0
        # STA association: register with the AP of its own BSS
        $STA($b,$j) base-station [AddrParams addr2id [$AP($b) node-addr]]
        # STAs 60 m from their AP: BSS1 on the lower-left, BSS2 on the lower-right
        set a [expr {$PI*(($b == 1 ? 1.0 : 1.5) + 0.5*($j-0.5)/$val(sta))}]
        $STA($b,$j) set X_ [expr {$apX($b) + 60.0*cos($a)}]
        $STA($b,$j) set Y_ [expr {$apY + 60.0*sin($a)}]
        $STA($b,$j) set Z_ 0.0
        $STA($b,$j) color [expr {$b == 1 ? "darkgreen" : "magenta"}]
    }
}
# DS: switched Ethernet backbone, 10 Mb/s, 1 ms per hop
$ns duplex-link $SRV $DSW  10Mb 1ms DropTail
$ns duplex-link $DSW $AP(1) 10Mb 1ms DropTail
$ns duplex-link $DSW $AP(2) 10Mb 1ms DropTail
foreach {a b} [list $SRV $DSW $DSW $AP(1) $DSW $AP(2)] { $ns queue-limit $a $b 50; $ns queue-limit $b $a 50 }
$ns duplex-link-op $SRV $DSW orient 270deg
$ns duplex-link-op $DSW $AP(1) orient 225deg
$ns duplex-link-op $DSW $AP(2) orient 315deg

for {set b 1} {$b <= 2} {incr b} {
    $ns initial_node_pos $AP($b) 22
    for {set j 1} {$j <= $val(sta)} {incr j} { $ns initial_node_pos $STA($b,$j) 16 }
}
$ns at 0.0 "$SRV label \"SERVER\""; $ns at 0.0 "$DSW label \"DS-SWITCH\""
$ns at 0.0 "$SRV color red"
for {set b 1} {$b <= 2} {incr b} {
    $ns at 0.0 "$AP($b) label \"AP$b\""; $ns at 0.0 "$AP($b) color blue"
    for {set j 1} {$j <= $val(sta)} {incr j} {
        $ns at 0.0 "$STA($b,$j) label B${b}-STA$j"
        $ns at 0.0 "$STA($b,$j) color [expr {$b == 1 ? "darkgreen" : "magenta"}]"
    }
}

# ---------------- traffic -------------------------------------------------------------
# flow list : {src dst description}
set flows {}
lappend flows [list $STA(1,1) $SRV      "B1-STA1 -> SERVER"]
lappend flows [list $STA(2,1) $SRV      "B2-STA1 -> SERVER"]
lappend flows [list $STA(1,2) $STA(2,2) "B1-STA2 -> B2-STA2 (inter-BSS)"]
if {$val(ntx) == 6} {
    lappend flows [list $STA(1,3) $SRV      "B1-STA3 -> SERVER"]
    lappend flows [list $STA(2,3) $STA(1,4) "B2-STA3 -> B1-STA4 (inter-BSS)"]
    lappend flows [list $STA(2,4) $SRV      "B2-STA4 -> SERVER"]
}
set i 0
foreach f $flows {
    incr i
    lassign $f src dst desc
    set udp($i) [new Agent/UDP]; $udp($i) set fid_ $i
    $ns attach-agent $src $udp($i)
    set sink($i) [new Agent/Null]; $ns attach-agent $dst $sink($i)
    $ns connect $udp($i) $sink($i)
    set cbr($i) [new Application/Traffic/CBR]
    $cbr($i) set packetSize_ $val(pkt)
    $cbr($i) set interval_ $val(iv)
    $cbr($i) set random_ 0
    $cbr($i) attach-agent $udp($i)
    $ns at [expr {$val(tstart) + 0.003*($i-1)}] "$cbr($i) start"
    $ns at $val(tstop) "$cbr($i) stop"
    puts [format "  flow %d : %-32s  %s -> %s" $i $desc [$src node-addr] [$dst node-addr]]
}

$ns at 0.5 "$ns trace-annotate \"ESS: BSS1(AP1) + BSS2(AP2) joined by wired distribution system\""
$ns at $val(tstart) "$ns trace-annotate \"CBR starts: uplinks to SERVER + inter-BSS flows via DS\""
# ---------------- failure: distribution-system link down --------------------------------
if {$val(fail)} {
    $ns rtmodel-at 8.0  down $DSW $AP(1)
    $ns rtmodel-at 12.0 up   $DSW $AP(1)
    $ns at 8.0  "$ns trace-annotate \"FAILURE t=8s: DS link AP1--DS-SWITCH DOWN (BSS1 isolated)\"; puts \"t=8.0  FAILURE: DS link AP1--DS-switch down\""
    $ns at 12.0 "$ns trace-annotate \"RECOVERY t=12s: DS link AP1--DS-SWITCH UP\"; puts \"t=12.0 RECOVERY: DS link up\""
}

proc finish {} {
    global ns tf nf scen
    $ns flush-trace; close $tf; close $nf
    puts "Simulation finished: traces/ess_$scen.tr  traces/ess_$scen.nam"
    exit 0
}
$ns at $val(stop) "finish"
puts "Running ESS simulation ($val(ntx) transmitters, interval $val(iv) s, $val(stop) s) ..."
$ns run
