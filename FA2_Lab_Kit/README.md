# FA-2 Lab Kit: run the three missions on Kali Linux or Windows

Use this folder to run the CDMA, GSM and ESS missions with **NS-2.35 + NAM** on your
own machine. The mission code is byte-identical to `../FA2_Network_Performance`.

| Mission | NS-2 script | Model (as built) |
|---|---|---|
| 1 CDMA | `CDMA/cdma.tcl` | **CDMA-inspired**: ns-2.35 has no CDMA MAC. One 240 kb/s code channel per mobile (3.84 Mchip/s / SF 16) into a shared 3.84 Mb/s air node and base station, with an error model per code channel set from the Walsh/MAI formula. |
| 2 GSM | `GSM/gsm.tcl` | **GSM-inspired**: uses the native NS-2 `Mac/Tdma` (one time slot per radio, max 8). This is not the full GSM protocol stack. |
| 3 ESS | `ESS/ess.tcl` | Native IEEE 802.11 (`Mac/802_11`). Two BSS (two APs) joined by a wired distribution system, with a server and hierarchical addressing (wired-cum-wireless). |

## 1. Install (once)

**Kali Linux / Debian / Ubuntu** (in a terminal, from this folder):
```bash
bash install_ns2.sh
```
This installs `ns2`, `nam`, `gawk`, `python3-matplotlib` and `python3-numpy` with apt. It also
prepares a NAM fix in `~/.nam_tk_fix`, needed with Tk 8.6.14 or later. System files are
not changed.

**Windows 10/11**: NS-2 does not run natively, so use WSL2 (Ubuntu):
1. In PowerShell as administrator, run `wsl --install -d Ubuntu-24.04`, reboot, then create the Linux user.
2. Double-click or run `run_windows.bat install` from this folder. It runs `install_ns2.sh` inside WSL.
3. NAM windows appear on their own on Windows 11 (WSLg). On Windows 10, start an X server such as VcXsrv
   and run `export DISPLAY=$(ip route | awk '/default/{print $3}'):0` inside WSL.
   Tip: copying the folder into the Linux home (`cp -r /mnt/c/.../FA2_Lab_Kit ~/`) makes runs faster.

## 2. Run

```bash
bash run.sh all                    # all 3 missions x 5 scenarios (a few seconds), with analysis
bash run.sh cdma normal --nam      # one scenario, then open it in NAM
bash run.sh gsm failure --nam
bash run.sh ess failure --nam
bash run.sh gsm blocking           # 9 radios > 8 TDMA slots: NS-2 aborts on purpose
bash run.sh extras                 # Walsh spreading demo, TDMA slot map, inter-BSS path (+ graphs)
```
On Windows, use the same commands as `run_windows.bat all` or `run_windows.bat ess failure --nam`.

Or run NS-2 by hand. Always run from inside the mission folder:
```bash
cd CDMA && ns cdma.tcl normal && cd ..
bash nam.sh CDMA/traces/cdma_normal.nam
gawk -v nam=CDMA/traces/cdma_normal.nam -f Analysis/trace_analyzer.awk CDMA/traces/cdma_normal.tr
```

| Scenario | Transmitters | CBR interval (512 B packets) | Extra |
|---|---|---|---|
| `normal`  | 3 | 0.05 s | baseline |
| `users`   | 6 | 0.05 s | more users |
| `traffic` | 3 | 0.01 s | 5x the traffic |
| `stress`  | 6 | 0.01 s | users and traffic together |
| `failure` | 3 | 0.05 s | CDMA: code collision 8-12 s, air-to-BS link down 14-16 s. GSM: MS2 leaves coverage from 8 s (out of range 10.63-17.08 s). ESS: link from the distribution switch to AP1 down 8-12 s |

All scenarios run for 20 s with traffic from 1 s to 18 s. They use TwoRayGround, OmniAntenna, a
1000 x 1000 m area, queues of 50 packets and the fixed seed 12345, so every run gives the same numbers.

## 3. Output

- `<MISSION>/traces/<mission>_<scenario>.tr` and `.nam`: NS-2 trace and NAM animation
- `results/<mission>_<scenario>.txt`: PDR, loss, throughput (received bytes x 8 / duration / 1000, in kbps),
  average delay and per-flow figures, all from unique packet IDs
- `logs/`: NS-2 console output. `Graphs/`: figures from `run.sh extras`
- `run.sh` compares every result with `expected_results.csv`. That file holds the reference run made with
  ns2 2.35+dfsg-5 (Ubuntu 24.04), and the same results were obtained with 2.35+dfsg-9, the build Kali uses.
  `15/15 identical` means your installation reproduces the submitted results.

## 4. Troubleshooting

| Problem | Fix |
|---|---|
| `ns: command not found` | Run `bash install_ns2.sh` again. On Kali, first run `sudo apt update`. |
| `Unable to locate package ns2` | Your distribution has no package. Use Ubuntu 24.04 (VM or WSL2), where the kit was tested. |
| NAM prints only `nam:` and exits | Start NAM with `bash nam.sh file.nam`, not plain `nam`. |
| NAM: `couldn't connect to display` | WSL on Windows 10 needs an X server (step 1.3). Over SSH, use `ssh -X`. |
| `$'\r': command not found` | The files got Windows line endings. Run `sed -i 's/\r$//' *.sh */*.tcl Analysis/*.awk`. |
