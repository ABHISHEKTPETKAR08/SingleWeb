# Mission 1: CDMA-inspired model. Execution procedure

All commands were run on Ubuntu 24.04.5 with NS-2.35 and exited successfully (logs are in `07_Logs/`). They are run from the complete project directory `FA2_Network_Performance/`, which is included in FA2_Complete_Project.zip.

```bash
cd CDMA
ns cdma.tcl normal      # also: users | traffic | stress | failure
cd ..
python3 CDMA/walsh_cdma_demo.py          # spreading/despreading maths + MAI PER table
awk -v nam=CDMA/traces/cdma_normal.nam -v label=cdma_normal \
    -f Analysis/trace_analyzer.awk CDMA/traces/cdma_normal.tr
./run_nam.sh CDMA/traces/cdma_failure.nam   # NAM GUI (Tk fix wrapper)
```
`run_all.sh` runs all 15 scenarios, the demos, the analysis and the graphs in about 15 s. Its log is `07_Logs/run_all.log`.

Steps a student would describe in the report:
1. Write `cdma.tcl`. It defines the nodes and links, builds and checks the Walsh matrix, computes the PER, attaches the error models and starts the UDP/CBR traffic. It also schedules the failure events.
2. Run `ns cdma.tcl <scenario>`. The terminal prints the Walsh matrix, the orthogonality check and the SINR/BER/PER (see `01_CDMA/Screenshots/CDMA_02_Terminal_Execution.png`).
3. Open the `.nam` file in NAM and observe the start-up, the simultaneous transmissions and the failures.
4. Analyse the `.tr` file with `04_Performance_Analysis/trace_analyzer.awk` (`01_CDMA/Measured_Output/cdma_*_metrics.txt`).
5. Plot the results with `04_Performance_Analysis/plot_graphs.py`.

Run logs for each scenario: `07_Logs/cdma_normal.log`, `07_Logs/cdma_users.log`, `07_Logs/cdma_traffic.log`, `07_Logs/cdma_stress.log`, `07_Logs/cdma_failure.log`, `07_Logs/cdma_spreading_demo.log`.
