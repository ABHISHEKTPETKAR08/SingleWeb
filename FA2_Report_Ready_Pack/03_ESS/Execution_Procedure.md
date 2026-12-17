# Mission 3: IEEE 802.11 ESS. Execution procedure

These commands are run from the complete project directory `FA2_Network_Performance/` (FA2_Complete_Project.zip).

```bash
cd ESS
ns ess.tcl normal        # also: users | traffic | stress | failure
cd ..
python3 ESS/inter_bss_path.py normal 5.0   # follow one inter-BSS packet hop by hop
awk -v nam=ESS/traces/ess_failure.nam -v label=ess_failure \
    -f Analysis/trace_analyzer.awk ESS/traces/ess_failure.tr
./run_nam.sh ESS/traces/ess_normal.nam
```

Steps:
1. Write `ess.tcl`:
   - hierarchical addressing;
   - wired server and DS switch;
   - two base-station APs created **before** the stations (otherwise NS-2.35 crashes in `populate_hier_classifiers`);
   - stations registered with `base-station`;
   - DS links, CBR flows and the DS failure.
2. Run it. The terminal shows the address domains and flows (`03_ESS/Screenshots/ESS_02_Terminal_Execution.png`).
3. View it in NAM: the 802.11 transmissions inside each BSS, packets on the wired DS, and the failed DS link drawn red.
4. Follow an inter-BSS packet with `03_ESS/inter_bss_path.py` (`03_ESS/Measured_Output/ess_normal_interbss_path.txt`).
5. Analyse the trace and plot the results.

Logs: `07_Logs/ess_normal.log`, `07_Logs/ess_users.log`, `07_Logs/ess_traffic.log`, `07_Logs/ess_stress.log`, `07_Logs/ess_failure.log`. The inter-BSS path run printed `03_ESS/Measured_Output/ess_normal_interbss_path.txt`, which is identical to its log.
