# =============================================================================
#  FA-2 Mission 1 : CDMA-INSPIRED uplink model in NS-2.35
#  -----------------------------------------------------------------------------
#  NS-2.35 has NO native CDMA MAC/PHY (verified: "new Mac/Cdma" -> invalid
#  command).  This script therefore implements a clearly labelled
#  CDMA-INSPIRED model.  It does NOT use IEEE 802.11.
#
#  Model (uplink, N mobile stations -> 1 base station):
#    MS_i --(code channel i)--> AIR --(composite chip stream)--> BS
#    * Every MS gets its own orthogonal Walsh-Hadamard code W_i (SF = 16).
#      All MSs transmit SIMULTANEOUSLY (no slots, no carrier sense):
#      code division, not time/frequency division.
#    * Code channel rate  = chip rate / SF = 3.84 Mcps / 16 = 240 kb/s
#      (WCDMA chip rate); code-channel latency 20 ms = one 20 ms TTI
#      (radio frame / interleaving period).
#    * AIR node = shared radio medium (chip-level summation of all users).
#      AIR->BS rate = chip rate (3.84 Mb/s), i.e. the composite signal,
#      10 ms despreading + decoding latency at the BS.
#    * BS = receiving base station (despreads each code, hosts the sinks).
#    * Multiple-access interference (MAI): Walsh codes are perfectly
#      orthogonal only when chip-synchronous; residual non-orthogonality
#      (factor ALPHA) turns every extra user into interference.
#      SINR = 1 / ( ALPHA*(N-1)/SF + 1/(Eb/N0) ),  BER = Q(sqrt(2*SINR)),
#      PER  = 1-(1-BER)^(bits/packet)  -> applied as an NS-2 ErrorModel
#      on every code channel.
#  Scenarios (argv 0):
#    normal  : 3 users, CBR interval 0.05 s
#    users   : 6 users, CBR interval 0.05 s       (increased users)
#    traffic : 3 users, CBR interval 0.01 s       (high traffic)
#    stress  : 6 users, CBR interval 0.01 s       (users + traffic)
#    failure : 3 users, 0.05 s, + CODE COLLISION (MS3 re-assigned W1,
#              8-12 s) + BASE-STATION LINK OUTAGE (AIR-BS down 14-16 s)
#  Usage : ns cdma.tcl <scenario>     (run from the CDMA directory)
# =============================================================================

set scen [expr {$argc > 0 ? [lindex $argv 0] : "normal"}]

# ---------------- default configuration --------------------------------------
set val(stop)     20.0      ;# simulation end (s)
set val(tstart)   1.0       ;# traffic start (s)
set val(tstop)    18.0      ;# traffic stop  (s) -> 2 s drain time
set val(pkt)      512       ;# CBR packet size (bytes)
set val(qlen)     50        ;# queue limit (packets)
set val(sf)       16        ;# spreading factor = Walsh code length
set val(chip)     3.84e6    ;# chip rate (chips/s), WCDMA value
set val(tti)      20ms      ;# code-channel latency = one 20 ms TTI
set val(bsdly)    10ms      ;# despreading + decoding latency at the BS
set val(alpha)    0.30      ;# orthogonality-loss factor (MAI model)
set val(ebn0dB)   15.0      ;# Eb/N0 of thermal noise (dB)
set val(seed)     12345     ;# fixed random seed

switch -- $scen {
    normal  { set val(n) 3; set val(iv) 0.05; set val(fail) 0 }
    users   { set val(n) 6; set val(iv) 0.05; set val(fail) 0 }
    traffic { set val(n) 3; set val(iv) 0.01; set val(fail) 0 }
    stress  { set val(n) 6; set val(iv) 0.01; set val(fail) 0 }
    failure { set val(n) 3; set val(iv) 0.05; set val(fail) 1 }
    default { puts "unknown scenario $scen"; exit 1 }
}
if {$val(n) >= $val(sf)} { puts "ERROR: only [expr $val(sf)-1] user codes available (W0 = pilot)"; exit 1 }

global defaultRNG
$defaultRNG seed $val(seed)
ns-random $val(seed)

# ---------------- Walsh-Hadamard codes (Sylvester construction) --------------
proc hadamard {n} {
    set H {{1}}
    while {[llength $H] < $n} {
        set new {}
        foreach r $H { set neg {}; foreach c $r { lappend neg [expr {-$c}] }
                       lappend new [concat $r $r] }
        foreach r $H { set neg {}; foreach c $r { lappend neg [expr {-$c}] }
                       lappend new [concat $r $neg] }
        set H $new
    }
    return $H
}
proc dot {a b} { set s 0; foreach x $a y $b { incr s [expr {$x*$y}] }; return $s }
proc fmtcode {c} { set s ""; foreach x $c { append s [expr {$x>0 ? "+" : "-"}] }; return $s }

set W [hadamard $val(sf)]
puts "============================================================"
puts " CDMA-INSPIRED NS-2 MODEL  |  scenario = $scen"
puts "============================================================"
puts " Walsh-Hadamard matrix (SF=$val(sf)); W0 reserved as pilot"
for {set i 0} {$i < $val(sf)} {incr i} { puts [format "   W%d  %s" $i [fmtcode [lindex $W $i]]] }
puts " Code assignment and orthogonality check  <Wi,Wj> (SF on diagonal, 0 elsewhere):"
set hdr "        "; for {set j 1} {$j <= $val(n)} {incr j} { append hdr [format "%5s" "MS$j"] }; puts $hdr
for {set i 1} {$i <= $val(n)} {incr i} {
    set row [format "   MS%-2d" $i]
    for {set j 1} {$j <= $val(n)} {incr j} { append row [format "%5d" [dot [lindex $W $i] [lindex $W $j]]] }
    puts "$row    -> code W$i"
}

# ---------------- MAI -> packet error rate -----------------------------------
proc erfc {x} {                       ;# Abramowitz & Stegun 7.1.26
    set t [expr {1.0/(1.0+0.3275911*$x)}]
    set y [expr {$t*(0.254829592+$t*(-0.284496736+$t*(1.421413741+$t*(-1.453152027+$t*1.061405429))))}]
    return [expr {$y*exp(-$x*$x)}]
}
proc per_for_users {N} {
    global val
    set ebn0 [expr {pow(10.0,$val(ebn0dB)/10.0)}]
    set sinr [expr {1.0/($val(alpha)*($N-1)/double($val(sf)) + 1.0/$ebn0)}]
    set ber  [expr {0.5*[erfc [expr {sqrt($sinr)}]]}]   ;# Q(sqrt(2 SINR)) = 0.5 erfc(sqrt(SINR))
    set per  [expr {1.0-pow(1.0-$ber, $val(pkt)*8)}]
    return [list $sinr $ber $per]
}
set codeRate [expr {$val(chip)/$val(sf)}]
lassign [per_for_users $val(n)] sinr ber per
puts [format " Chip rate %.2f Mcps, code-channel rate %.1f kb/s (TTI latency %s), composite %.2f Mb/s" [expr $val(chip)/1e6] [expr $codeRate/1e3] $val(tti) [expr $val(chip)/1e6]]
puts [format " Active users N=%d : SINR=%.2f (%.2f dB)  BER=%.3e  PER(512B)=%.4f" $val(n) $sinr [expr 10*log10($sinr)] $ber $per]
puts [format " Offered load per user = %.2f kb/s (CBR %d B every %.3f s)" [expr $val(pkt)*8/$val(iv)/1e3] $val(pkt) $val(iv)]

# ---------------- simulator, traces -------------------------------------------
set ns [new Simulator]
# NAM drawing size of wired nodes: ns-2.35 writes no "-z" for wired nodes and
# NAM's default size is too large/small for this layout.  This override of
# the library proc is identical except for the added "-z" size attribute.
set val(namsize) 1.0
Node instproc dump-namconfig {} {
    $self instvar attr_ id_ address_
    global val
    set ns [Simulator instance]
    foreach {k d} {SHAPE circle COLOR black LCOLOR black} { if {![info exists attr_($k)]} { set attr_($k) $d } }
    $ns puts-nam-config [list n -t * -a $address_ -s $id_ -S UP -v $attr_(SHAPE) \
        -c $attr_(COLOR) -i $attr_(LCOLOR) -z $val(namsize)]
}
$ns color 1 Blue; $ns color 2 Red; $ns color 3 DarkGreen
$ns color 4 Magenta; $ns color 5 Orange; $ns color 6 Brown
file mkdir traces
set tf [open traces/cdma_$scen.tr w];  $ns trace-all $tf
set nf [open traces/cdma_$scen.nam w]; $ns namtrace-all $nf

# ---------------- topology ----------------------------------------------------
set AIR [$ns node]; $AIR label "AIR: chip sum"; $AIR shape hexagon; $AIR color purple
set BS  [$ns node]; $BS  label "BS: despreader"; $BS shape square; $BS color red
$ns duplex-link $AIR $BS [expr {int($val(chip))}] $val(bsdly) DropTail
$ns queue-limit $AIR $BS $val(qlen)
$ns duplex-link-op $AIR $BS orient right
$ns duplex-link-op $AIR $BS color purple

# link orientation angles so MSs fan out on the left of the shared medium
set angles(3) {330 0 30}
set angles(6) {320 336 352 8 24 40}
for {set i 1} {$i <= $val(n)} {incr i} {
    set MS($i) [$ns node]
    $MS($i) label "MS$i (code W$i)"
    $MS($i) color [lindex {x Blue Red DarkGreen Magenta Orange Brown} $i]
    $ns duplex-link $MS($i) $AIR [expr {int($codeRate)}] $val(tti) DropTail
    $ns queue-limit $MS($i) $AIR $val(qlen)
    $ns duplex-link-op $MS($i) $AIR orient [lindex $angles($val(n)) [expr $i-1]]deg
    $ns duplex-link-op $MS($i) $AIR queuePos 0.5
    # --- MAI error model on code channel i (drops are traced as 'd') ---
    set em($i) [new ErrorModel]
    $em($i) unit pkt
    $em($i) set rate_ $per
    $em($i) ranvar [new RandomVariable/Uniform]
    $em($i) drop-target [new Agent/Null]
    $ns lossmodel $em($i) $MS($i) $AIR
}

# ---------------- traffic: UDP / CBR, MS_i -> BS --------------------------------
for {set i 1} {$i <= $val(n)} {incr i} {
    set udp($i) [new Agent/UDP]; $udp($i) set fid_ $i
    $ns attach-agent $MS($i) $udp($i)
    set sink($i) [new Agent/Null]; $ns attach-agent $BS $sink($i)
    $ns connect $udp($i) $sink($i)
    set cbr($i) [new Application/Traffic/CBR]
    $cbr($i) set packetSize_ $val(pkt)
    $cbr($i) set interval_ $val(iv)
    $cbr($i) set random_ 0
    $cbr($i) attach-agent $udp($i)
    $ns at [expr {$val(tstart) + 0.003*($i-1)}] "$cbr($i) start"
    $ns at $val(tstop) "$cbr($i) stop"
}

# ---------------- failure events ------------------------------------------------
proc setrate {i r} { global em; $em($i) set rate_ $r }
$ns at 0.5 "$ns trace-annotate \"CDMA-inspired: $val(n) MSs share one carrier with orthogonal Walsh codes (SF=$val(sf))\""
$ns at $val(tstart) "$ns trace-annotate \"All $val(n) MSs transmit simultaneously (code division)\""
if {$val(fail)} {
    # (a) code collision: MS3 is mistakenly given W1 -> MS1 and MS3 cannot be despread
    $ns at 8.0  "setrate 1 1.0; setrate 3 1.0; puts \"t=8.0  FAILURE: code collision MS3 <- W1 (same as MS1)\""
    $ns at 8.0  "$ns trace-annotate \"FAILURE t=8s: CODE COLLISION - MS3 assigned W1 (=MS1), MS1+MS3 undecodable\""
    $ns at 8.0  "$MS(3) label \"MS3 W1 COLLISION\"; $MS(1) label \"MS1 W1 COLLISION\""
    $ns at 12.0 "setrate 1 $per; setrate 3 $per; puts \"t=12.0 RECOVERY: MS3 re-assigned W3\""
    $ns at 12.0 "$ns trace-annotate \"RECOVERY t=12s: MS3 re-assigned W3 - orthogonality restored\""
    $ns at 12.0 "$MS(3) label \"MS3 (code W3)\"; $MS(1) label \"MS1 (code W1)\""
    # (b) base-station link outage (deep fade / BS failure)
    $ns rtmodel-at 14.0 down $AIR $BS
    $ns rtmodel-at 16.0 up   $AIR $BS
    $ns at 14.0 "$ns trace-annotate \"FAILURE t=14s: AIR-BS link DOWN (base-station outage)\"; puts \"t=14.0 FAILURE: base-station link down\""
    $ns at 16.0 "$ns trace-annotate \"RECOVERY t=16s: AIR-BS link UP\"; puts \"t=16.0 RECOVERY: base-station link up\""
}

proc finish {} {
    global ns tf nf scen
    $ns flush-trace; close $tf; close $nf
    puts "Simulation finished: traces/cdma_$scen.tr  traces/cdma_$scen.nam"
    exit 0
}
$ns at $val(stop) "finish"
puts "Running CDMA-inspired simulation ($val(n) users, interval $val(iv) s, $val(stop) s) ..."
$ns run
