# Light load test: 25 users for 3 minutes, failed responses saved with their body to errors.xml.
# Works from paths that contain "&" (calls JMeter's jar directly instead of jmeter.bat).
param([string]$JMeterHome = "$PSScriptRoot\..\..\..\tools\apache-jmeter-5.6.3")
Set-Location $PSScriptRoot
$out = "results\light-" + (Get-Date -Format yyyyMMdd-HHmmss)
New-Item -ItemType Directory -Force $out | Out-Null
& java -Xms1g -Xmx2g -jar "$JMeterHome\bin\ApacheJMeter.jar" -n -t MyVibe_Load_Light.jmx `
    -q target.properties -q light.properties "-Jerrors_file=$out\errors.xml" `
    -l "$out\results.jtl" -j "$out\jmeter.log" -e -o "$out\html-report"
Write-Host "Report: $out\html-report\index.html"
Write-Host "Errors: $out\errors.xml"
