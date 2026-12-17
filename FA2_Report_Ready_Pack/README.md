# FA2 Report-Ready Pack (NS-2.35: CDMA-inspired, GSM-inspired, IEEE 802.11 ESS)

This is a self-contained evidence pack for writing the FA-2 report. Everything in it was produced by real NS-2.35 runs: source code, measured results, worked calculations, 43 genuine screenshots in original resolution and 14 graphs at 300 DPI. **Start with `REPORT_GENERATION_CONTEXT.md`.** All paths in the pack's documents are relative to this folder.

| Folder / file | Contents |
|---|---|
| `REPORT_GENERATION_CONTEXT.md` | Complete context for report generation: brief, rubric, implementation, parameters, commands, results, calculations, interpretation, limitations, report outline, references, figure plan with captions |
| `SCREENSHOT_INDEX.md` | Every screenshot with its scenario, mandatory-item number, description and suggested caption |
| `VALIDATION.md` | What was tested, what was not, and what NS-2.35 does not support |
| `00_Assessment/` | Verbatim brief (`Assessment_Requirements.md`) and evidence map (`Rubric_Coverage.md`) |
| `01_CDMA/` | **CDMA-inspired model**: theory, configuration, `cdma.tcl`, `walsh_cdma_demo.py` (spreading/despreading maths), procedure, `Results.csv`, observations, `Topology.png`, `Screenshots/`, `Graphs/`, `Measured_Output/`, `Trace_Excerpts.txt` |
| `02_GSM/` | **GSM-inspired model on native Mac/Tdma**: the same structure, plus `tdma_slot_analysis.py` and the measured slot files |
| `03_ESS/` | **Native IEEE 802.11 ESS** (2 BSS + wired DS): the same structure, plus `inter_bss_path.py` and the inter-BSS packet path |
| `04_Performance_Analysis/` | `trace_analyzer.awk` (the reusable analyser; the requested layout calls it performance.awk), `analyze.py`, `plot_graphs.py`, `Formulas.md`, `Sample_Calculations.md`, `results_all.csv`, `results_all.txt`, `crosscheck.txt`, `timeseries.csv`, `Comparative_Graphs/` (8), `Screenshots/` (5 comparison captures) |
| `05_Discussion/` | Comparative observations, failure analysis, assumptions and limitations, conclusions |
| `06_Execution_Scripts/` | `setup.sh`, `run_all.sh`, `capture_screenshots.sh`, `run_nam.sh`, `tools/` (copies, run from the complete project) |
| `07_Logs/` | Execution logs of every run, the NAM open check and the screenshot verification (`screenshot_VERIFY.txt`) |

## Naming adaptations
The requested layout named some files generically. The existing artifacts keep their real names:
- spreading_codes.py → `01_CDMA/walsh_cdma_demo.py`
- performance.awk → `04_Performance_Analysis/trace_analyzer.awk`
- `Topology.png` is the genuine NAM + code topology screenshot of each mission. It is stored only there, not again in `Screenshots/`.

Full `.tr` and `.nam` traces (about 100 MB) are not duplicated here. They are in `FA2_Complete_Project.zip`, and real excerpts are in each mission's `Trace_Excerpts.txt`.

No report, PDF, DOCX, PPT or viva material is included; this pack is the input for producing them.
