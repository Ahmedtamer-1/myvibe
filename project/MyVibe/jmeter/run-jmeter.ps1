<#
  Run a MyVibe JMeter test against the local copy or the Hostinger site.

    .\run-jmeter.ps1 -Target local     -Test load      # 100 users, 5 min
    .\run-jmeter.ps1 -Target hostinger -Test light     # 25 users, 3 min
    .\run-jmeter.ps1 -Target local     -Test stress    # 125/250/500/750/1000 users, one report per step
    .\run-jmeter.ps1 -Target local     -Test smoke     # 5 users, 30 s - quick check that the plan works

  Calls JMeter's jar directly, so it works from paths containing "&" (D:\Work\v&v).
  Output: results\<target>-<test>-<timestamp>\...\html-report\index.html
#>
param(
    [ValidateSet("local", "hostinger")][string]$Target = "local",
    [ValidateSet("smoke", "light", "load", "stress")][string]$Test = "load",
    [string]$JMeterHome = (Resolve-Path "$PSScriptRoot\..\..\..\tools\apache-jmeter-5.6.3").Path
)
Set-Location $PSScriptRoot
$jar   = "$JMeterHome\bin\ApacheJMeter.jar"
$tprop = "target-$Target.properties"
$stamp = Get-Date -Format yyyyMMdd-HHmmss
$root  = "results\$Target-$Test-$stamp"

if ($Target -eq "hostinger" -and $Test -eq "stress") {
    Write-Warning "Stress on shared hosting will trigger Hostinger's firewall and may breach its terms. Use -Target local."
    if ((Read-Host "Type YES to continue anyway") -ne "YES") { exit 1 }
}

function Invoke-Run([string]$out, [string[]]$extra) {
    New-Item -ItemType Directory -Force $out | Out-Null
    & java -Xms1g -Xmx4g -jar $jar -n -t MyVibe_Load_Stress.jmx -q $tprop @extra `
        "-Jerrors_file=$out\errors.xml" -l "$out\results.jtl" -j "$out\jmeter.log" -e -o "$out\html-report"
    Write-Host "Report: $out\html-report\index.html"
}

switch ($Test) {
    "smoke"  { Invoke-Run $root @("-q", "light.properties", "-Jthreads=1", "-Jrampup=5", "-Jduration=30") }
    "light"  { Invoke-Run $root @("-q", "light.properties") }
    "load"   { Invoke-Run $root @("-q", "load.properties") }
    "stress" { foreach ($u in 25, 50, 100, 150, 200) {
                   Write-Host "=== Stress step: $u users per scenario ($($u*5) total) ==="
                   Invoke-Run "$root\users-$($u*5)" @("-q", "stress.properties", "-Jthreads=$u") } }
}
