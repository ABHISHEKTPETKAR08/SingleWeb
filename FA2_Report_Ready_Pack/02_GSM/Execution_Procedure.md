# Mission 2: GSM-inspired model. Execution procedure

These commands are run from the complete project directory `FA2_Network_Performance/` (FA2_Complete_Project.zip).

```bash
cd GSM
ns gsm.tcl normal        # also: users | traffic | stress | failure
ns gsm.tcl blocking; echo "exit status = $?"   # expected: 255 (slot exhaustion)
cd ..
python3 GSM/tdma_slot_analysis.py normal stress   # measured slot/frame allocation + figure
awk -v nam=GSM/traces/gsm_failure.nam -v label=gsm_failure \
    -f Analysis/trace_analyzer.awk GSM/traces/gsm_failure.tr
./run_nam.sh GSM/traces/gsm_failure.nam
```

Steps:
1. Write `gsm.tcl` with the wireless node configuration, the Mac/Tdma parameters, the BTS and MS placement, the UDP/CBR uplinks and the failure movement.
2. Run it. The terminal prints the expected slot, frame and per-MS capacity (`02_GSM/Screenshots/GSM_02_Terminal_Execution.png`).
3. View the run in NAM. Radio-wave circles show each MS transmitting in its slot.
   - NAM 1.15 draws node movement only while *playing* through the movement record.
   - The failure screenshot was therefore taken by playing from 7.9 s.
4. Measure the slot allocation from the MAC trace (`02_GSM/Screenshots/GSM_12_Timeslot_Allocation_Terminal.png`).
5. Analyse the trace with `04_Performance_Analysis/trace_analyzer.awk` and plot the results.

Logs: `07_Logs/gsm_normal.log`, `07_Logs/gsm_users.log`, `07_Logs/gsm_traffic.log`, `07_Logs/gsm_stress.log`, `07_Logs/gsm_failure.log`, `07_Logs/gsm_blocking.log`, `07_Logs/gsm_slot_analysis.log`.
