@echo off
REM Load test: normal traffic. Needs JMeter 5.6+ (set JMETER=C:\apache-jmeter-5.6.3\bin\jmeter.bat)
cd /d "%~dp0"
if "%JMETER%"=="" set JMETER=jmeter.bat
for /f %%i in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmmss"') do set STAMP=%%i
set OUT=results\load-%STAMP%
mkdir "%OUT%"
call "%JMETER%" -n -t MyVibe_Load_Stress.jmx -q target.properties -q load.properties -l "%OUT%\results.jtl" -j "%OUT%\jmeter.log" -e -o "%OUT%\html-report" %*
echo Report: %OUT%\html-report\index.html
