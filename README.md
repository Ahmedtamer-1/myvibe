# MyVibe – Verification & Validation

Start with **SUMMARY.html** (one page, every result) or the full report in **0-Report/**.
The report PDF and a zip of all results are also on the [v1.0 release](https://github.com/Ahmedtamer-1/myvibe/releases/tag/v1.0).

## Run every test yourself – one command

You need **Windows**, **Docker Desktop** (installed and running) and **Git**. Everything else
(Java 21, Maven, JMeter, the browser driver) is downloaded automatically into `tools\` the first time.

```powershell
git clone https://github.com/Ahmedtamer-1/myvibe.git
cd myvibe
powershell -ExecutionPolicy Bypass -File .\run-tests.ps1
```

What it does:
1. Downloads anything missing (Apache downloads are SHA-512 checked).
2. Starts the MyVibe website + MariaDB in Docker on http://localhost:8080 with a fresh demo database.
3. Runs the 25 Selenium tests in a headless browser (Chrome, or Edge if Chrome isn't installed).
4. Runs the JMeter load test (100 users, 5 min) on the local site and a light load test (10 users, 2 min) on the public Demo Web Shop.
5. Prints a PASS/FAIL summary with links to every HTML report (saved in `test-results\<time>\`), then stops Docker.

| Option | Effect |
|---|---|
| `-Quick` | Selenium + 30 s JMeter smoke test only (~5 min) |
| `-Stress` | also the stress test, 125 → 1,000 users (+15 min, very heavy on your PC) |
| `-Only selenium` / `jmeter` / `demoshop` | run one part |
| `-Headed` | show the browser while Selenium runs |
| `-KeepSite` | leave the website running afterwards on http://localhost:8080 (login `test@myvibe.local`, password in `project\MyVibe\selenium-tests\src\test\resources\config.properties`) |

The website can also be started on its own: `docker compose -f project\MyVibe\docker-compose.yml up -d --build`.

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
| `project/DemoWebShop-jmeter/` | Demo Web Shop plan and run script |
| `project/scripts/` | Scripts that rebuild the graphs and the report (below) |
| `tools/` | Downloaded by `run-tests.ps1` (JMeter 5.6.3, Maven 3.9.16, JDK if needed) – not in git |
| `test-results/` | Output of `run-tests.ps1` – not in git |
| `_archive/` | Original report, a duplicate Selenium report, an old properties backup |
| `MyVibe-Test-Reports.zip` | Everything in 0–6 + SUMMARY.html – on the GitHub release, not in git |

## Running JMeter (local or Hostinger)

```powershell
cd project\MyVibe\jmeter
.\run-jmeter.ps1 -Target local     -Test load     # 100 users, 5 min
.\run-jmeter.ps1 -Target hostinger -Test light    # 25 users, 3 min (allowlist your IP in Hostinger first)
.\run-jmeter.ps1 -Target local     -Test stress   # 125 -> 1000 users, one report per step
.\run-jmeter.ps1 -Target local     -Test smoke    # quick 30 s check
```
Targets live in `target-local.properties` and `target-hostinger.properties`.
The local target needs the website running on `localhost:8080` (`run-tests.ps1 -KeepSite` or the docker compose command above).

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
