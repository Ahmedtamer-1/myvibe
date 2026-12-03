# Light load test of https://demowebshop.tricentis.com (public practice shop).
# Default: 10 users, 30 s ramp-up, 2 minutes, 2-4 s think time. Keep it light: the site is shared.
param([int]$Threads = 10, [int]$Duration = 120, [string]$JMeterHome = "$PSScriptRoot\..\..\tools\apache-jmeter-5.6.3")
Set-Location $PSScriptRoot
$out = "results\load-" + (Get-Date -Format yyyyMMdd-HHmmss)
New-Item -ItemType Directory -Force $out | Out-Null
& java -jar "$JMeterHome\bin\ApacheJMeter.jar" -n -t DemoWebShop_Load.jmx "-Jthreads=$Threads" "-Jduration=$Duration" `
    -l "$out\results.jtl" -j "$out\jmeter.log" -e -o "$out\html-report"
Write-Host "Report: $out\html-report\index.html"
