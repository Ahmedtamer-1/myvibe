@echo off
REM Stress test: 25, 50, 100, 150, 200 users per scenario, one HTML report per step.
cd /d "%~dp0"
if "%JMETER%"=="" set JMETER=jmeter.bat
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set STAMP=%%i
for %%U in (25 50 100 150 200) do (
  echo === Stress step: %%U users per scenario ===
  mkdir "results\stress-%STAMP%\users-%%U"
  call "%JMETER%" -n -t MyVibe_Load_Stress.jmx -q target.properties -q stress.properties -Jthreads=%%U -l "results\stress-%STAMP%\users-%%U\results.jtl" -j "results\stress-%STAMP%\users-%%U\jmeter.log" -e -o "results\stress-%STAMP%\users-%%U\html-report"
)
echo Reports are in results\stress-%STAMP%\
