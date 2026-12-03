# MyVibe – Verification & Validation

Start with **SUMMARY.html** (one page, every result) or the full report in **0-Report/**.

| Folder | What's in it |
|---|---|
| `0-Report/` | `MyVibe_VV_Final_Report.docx` + `.pdf` (updated report) and `screenshots/` (every graph and report screenshot used in it) |
| `1-Selenium-Hosted/` | Selenium HTML report – live Hostinger site, 25/25 passed |
| `2-Selenium-Local/` | Selenium HTML report, TestNG HTML + XML – local copy, 25/25 passed |
| `3-JMeter-Load-Hosted/` | JMeter dashboard – 100 users on Hostinger (failed: DB errors, then firewall block) |
| `4-JMeter-Load-Local/` | JMeter dashboard – 100 users on localhost:8080 (passed, p95 87 ms) |
| `5-JMeter-Stress-Local/` | JMeter dashboards – stress steps 125 / 250 / 500 / 750 / 1000 users |
| `6-JMeter-DemoWebShop/` | JMeter plan + dashboard – demowebshop.tricentis.com, 10 users (passed) |
| `logs/` | Console logs of the Selenium runs |
| `project/MyVibe/` | Source: `website/`, `selenium-tests/`, `jmeter/`, `docs/` |
| `project/DemoWebShop-jmeter/` | Demo Web Shop plan, run script and all raw runs |
| `project/scripts/` | Scripts that rebuild the graphs and the report (below) |
| `tools/` | Apache JMeter 5.6.3 and Maven 3.9.16 |
| `_archive/` | Original report, a duplicate Selenium report, an old properties backup |
| `MyVibe-Test-Reports.zip` | Everything in 0–6 + SUMMARY.html, ready to submit |

## Running JMeter (local or Hostinger)

```powershell
cd project\MyVibe\jmeter
.\run-jmeter.ps1 -Target local     -Test load     # 100 users, 5 min
.\run-jmeter.ps1 -Target hostinger -Test light    # 25 users, 3 min (allowlist your IP in Hostinger first)
.\run-jmeter.ps1 -Target local     -Test stress   # 125 -> 1000 users, one report per step
.\run-jmeter.ps1 -Target local     -Test smoke    # quick 30 s check
```
Targets live in `target-local.properties` and `target-hostinger.properties`.
The local target needs the nginx + PHP + MariaDB stack running on `localhost:8080`.

Demo Web Shop: `project\DemoWebShop-jmeter\run-light-load.ps1 -Threads 10 -Duration 120`

## Rebuilding the graphs and the report

```powershell
python project\scripts\capture_graphs.py .        # screenshots of every JMeter / Selenium report (uses Edge)
python project\scripts\make_charts.py             # summary charts
python project\scripts\update_report.py           # builds 0-Report\MyVibe_VV_Final_Report.docx from _archive\
.\project\scripts\finalize_report.ps1             # contents page numbers + PDF (needs Word)
```
Needs: `pip install python-docx matplotlib playwright pymupdf`.

Raw JMeter results (`project/MyVibe/jmeter/results/`, ~3 GB, mostly the stress-test `.jtl` files) are kept
untouched; the HTML dashboards in 3–5 were generated from them.
