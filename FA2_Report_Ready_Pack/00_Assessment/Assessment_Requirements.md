# Assessment requirements (verbatim brief)

Computer Networks FA-2: The Network Performance Quest (50 marks). The brief below is reproduced verbatim as it was given for the implementation work. The 'Rules' section governed the automated build (for example, it excluded writing the report at that stage).

Marking rubric (from the brief): Topology and NS-2 scripts 10 marks; Traffic generation 10 marks; NAM, packet observation and network modification/failure 15 marks; Trace analysis and performance calculations supporting report/viva 15 marks (total 50).

---

Act as an NS-2 simulation expert. Autonomously implement, execute, debug and validate my Computer Networks FA-2: The Network Performance Quest (50 marks).
Rules

* Do not ask questions, configurations or confirmations. Decide independently.
* Minimize token usage and explanations; prioritize tool execution and generated files.
* Install NS-2.35, NAM, AWK, Python, Matplotlib and required dependencies.
* Use Xvfb/X11 for genuine GUI screenshots if headless.
* Execute actual simulations, not just generate code.
* Never fabricate screenshots, traces or results.
* Generate concise, commented, reproducible source code.
* No report, PDF, DOCX, PPT or viva preparation.

Mission 1: CDMA

* Multiple transmitters, shared medium and receiving base station.
* Orthogonal Walsh-Hadamard spreading codes, signal combination and despreading.
* UDP/CBR traffic, packet transmission, TR and NAM files.
* Use native CDMA support if available; otherwise implement a clearly labelled CDMA-inspired model with a mathematical spreading/despreading demonstration. Do not misrepresent IEEE 802.11 as CDMA.
* Demonstrate normal operation, increased users, high traffic and communication failure.

Mission 2: GSM

* Multiple mobile stations and receiving base station.
* Use Mac/Tdma where supported, demonstrating time-slot allocation, MAC behaviour and resource sharing.
* UDP/CBR traffic, TR and NAM files.
* Clearly label the model as GSM-inspired if native GSM is unavailable.
* Demonstrate normal operation, increased users, high traffic and communication failure.

Mission 3: ESS Wireless LAN

* Two BSS networks, two access points, multiple wireless stations, wired distribution system and destination server.
* IEEE 802.11 MAC, hierarchical addressing and wired-cum-wireless topology where supported.
* UDP/CBR traffic and inter-BSS packet transmission.
* Generate TR and NAM files.
* Demonstrate normal operation, increased users, high traffic and distribution-system link failure.
* Do not misrepresent an ad hoc network as ESS.

Default Configuration
Use or independently adjust:

* Simulation: 20 seconds
* Transmitters: 3 baseline, 6 increased
* Packet size: 512 bytes
* CBR interval: 0.05s normal, 0.01s high load
* Area: 1000 × 1000m
* Queue: 50 packets
* TwoRayGround, OmniAntenna
* Fixed random seed
* Allow packet drain time

Performance Analysis
Create a reusable AWK/Python trace analyzer. Calculate for every scenario:

* Packets sent, received and lost
* PDR (%) = received/sent × 100
* Loss (%) = lost/sent × 100
* Throughput (kbps) = received bytes × 8/(measurement duration × 1000)
* Average end-to-end delay (ms)

Match unique application-layer packet IDs and timestamps. Avoid counting routing packets, duplicates and retransmissions.
Export actual results as TXT and CSV. Generate 300 DPI PNG graphs comparing all metrics across missions, traffic loads, node counts and failure scenarios.
Mandatory Screenshots
For EACH mission, capture genuine, readable screenshots of:

1. Network topology.
2. Successful terminal execution.
3. NAM initial configuration.
4. NAM active packet transmission.
5. Increased nodes or traffic.
6. Network modification/failure.
7. Raw trace-file contents.
8. Performance calculation output.
9. Performance comparison graphs.

Additionally capture CDMA spreading/despreading, GSM time-slot allocation and ESS inter-BSS communication.
Use actual NAM and terminal windows, preferably 1920×1080. Verify screenshots are not blank or duplicated.
If GUI execution is impossible, document the blocker, provide separately labelled trace-driven visualizations and a screenshot-capture script. Never create fake NAM screenshots.
Deliverables
Organize files into:
FA2_Network_Performance/

* CDMA/
* GSM/
* ESS/
* Analysis/
* Screenshots/
* Graphs/
* Logs/
* setup.sh
* run_all.sh
* capture_screenshots.sh
* README.md
* VALIDATION.md

Each mission must contain commented TCL code, supporting scripts, TR/NAM files, screenshots and measured results.
Provide:

* Complete project ZIP.
* Separate report-ready screenshots ZIP.
* Comparative results CSV.
* High-resolution graphs.
* Execution logs and reproduction commands.
* Screenshot index with concise descriptions.
* VALIDATION.md identifying tested, untested and unsupported components.

Assessment Coverage

* Topology and NS-2 scripts: 10 marks.
* Traffic generation: 10 marks.
* NAM, packet observation and network modification/failure: 15 marks.
* Trace analysis and performance calculations supporting report/viva: 15 marks.

Start executing immediately. Fix errors autonomously and validate outputs. Do not spend tokens repeating requirements, explaining plans or printing entire source files in chat. Write files directly to the filesystem and provide downloadable artifacts.
Prioritize working simulations, genuine screenshots and measured results above everything else.
