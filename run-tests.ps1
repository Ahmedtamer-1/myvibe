<#
.SYNOPSIS
  One command: download what's missing, start MyVibe locally, run every test, print a summary.

.DESCRIPTION
  1. Checks Docker; downloads a portable JDK 21, Maven 3.9.16 and JMeter 5.6.3 into tools\ if missing
     (Apache downloads are checked against their SHA-512).
  2. Starts the website + MariaDB in Docker on http://localhost:8080 with a fresh demo database.
  3. Runs the 25 Selenium tests (headless browser).
  4. Runs the JMeter load test on the local site (100 users, 5 min) and the Demo Web Shop light load
     (10 users, 2 min, public site).  -Quick runs a 30 s JMeter smoke test instead and skips Demo Web Shop.
  5. Prints a pass/fail summary with links to every HTML report, then stops the containers.

.EXAMPLE
  .\run-tests.ps1                 # everything (~12 min after the first download)
  .\run-tests.ps1 -Quick          # Selenium + 30 s JMeter smoke (~5 min)
  .\run-tests.ps1 -Stress         # also the stress test, 125 -> 1,000 users (+15 min, heavy)
  .\run-tests.ps1 -Only selenium  # one part only: selenium | jmeter | demoshop
#>
[CmdletBinding()]
param(
    [switch]$Quick,
    [switch]$Stress,
    [ValidateSet("all", "selenium", "jmeter", "demoshop")][string]$Only = "all",
    [ValidateSet("auto", "chrome", "edge", "firefox")][string]$Browser = "auto",
    [switch]$Headed,          # show the browser window during Selenium tests
    [switch]$KeepSite,        # leave the Docker site running afterwards
    [string]$SiteUrl          # test a site that is already running instead of starting Docker, e.g. http://localhost:8080
)
$ErrorActionPreference = "Continue"   # native tools (docker, mvn) write progress to stderr
$ProgressPreference = "SilentlyContinue"   # makes Invoke-WebRequest much faster on Windows PowerShell
$Root   = $PSScriptRoot
$App    = Join-Path $Root "project\MyVibe"
$Tools  = Join-Path $Root "tools"
$Stamp  = Get-Date -Format yyyyMMdd-HHmmss
$Out    = Join-Path $Root "test-results\$Stamp"
$Base   = if ($SiteUrl) { $SiteUrl.TrimEnd("/") } else { "http://localhost:8080" }
$Results = [System.Collections.Generic.List[object]]::new()
New-Item -ItemType Directory -Force $Tools, $Out | Out-Null
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

function Step($t) { Write-Host ""; Write-Host "=== $t ===" -ForegroundColor Cyan }
function Info($t) { Write-Host "  $t" }
function Fail($t) { Write-Host "  $t" -ForegroundColor Red; exit 1 }
function Want($part) { $Only -eq "all" -or $Only -eq $part }
$needSite  = (Want selenium) -or (Want jmeter)
$useDocker = $needSite -and -not $SiteUrl

# ------------------------------------------------------------------ 1. prerequisites
Step "1/5  Checking and downloading dependencies"

function Get-Zip($url, $sha512Url, $dest) {
    $zip = Join-Path $Tools ([IO.Path]::GetFileName(($url -split '\?')[0]))
    if (-not $zip.EndsWith(".zip")) { $zip += ".zip" }
    Info "downloading $url"
    Invoke-WebRequest $url -OutFile $zip -UseBasicParsing -ErrorAction Stop
    if ($sha512Url) {
        $want = ((Invoke-WebRequest $sha512Url -UseBasicParsing -ErrorAction Stop).Content -split '\s+')[0].Trim().ToLower()
        $got  = (Get-FileHash $zip -Algorithm SHA512).Hash.ToLower()
        if ($want -ne $got) { Remove-Item $zip; Fail "checksum mismatch for $zip" }
        Info "checksum OK"
    }
    Expand-Archive $zip -DestinationPath $dest -Force -ErrorAction Stop
    Remove-Item $zip
}

# Docker (runs the website + database)
if ($useDocker) {
if (-not (Get-Command docker -ErrorAction SilentlyContinue)) {
    Fail "Docker is not installed. Install Docker Desktop (https://www.docker.com/products/docker-desktop/), start it, and run this again."
}
docker info *> $null
if ($LASTEXITCODE -ne 0) {
    $dd = "$env:ProgramFiles\Docker\Docker\Docker Desktop.exe"
    if (Test-Path $dd) { Info "starting Docker Desktop..."; Start-Process $dd }
    for ($i = 0; $i -lt 60 -and $LASTEXITCODE -ne 0; $i++) { Start-Sleep 3; docker info *> $null }
    if ($LASTEXITCODE -ne 0) { Fail "Docker is not running. Start Docker Desktop and run this again." }
}
Info "Docker: OK"
}

# Java 17+ (Maven, Selenium tests, JMeter)
function Get-JavaMajor($exe) {
    try { $v = (& $exe -version 2>&1 | Select-Object -First 1).ToString() } catch { return 0 }
    if ($v -match '"(\d+)(\.(\d+))?') { $m = [int]$Matches[1]; if ($m -eq 1) { $m = [int]$Matches[3] }; return $m }
    return 0
}
$java = (Get-Command java -ErrorAction SilentlyContinue).Source
if (-not $java -or (Get-JavaMajor $java) -lt 17) {
    $jdk = Get-ChildItem $Tools -Directory -Filter "jdk-*" -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $jdk) {
        Info "Java 17+ not found - downloading a portable JDK 21 (Eclipse Temurin) into tools\"
        Get-Zip "https://api.adoptium.net/v3/binary/latest/21/ga/windows/x64/jdk/hotspot/normal/eclipse" $null $Tools
        $jdk = Get-ChildItem $Tools -Directory -Filter "jdk-*" | Select-Object -First 1
    }
    $env:JAVA_HOME = $jdk.FullName
    $env:Path = "$($jdk.FullName)\bin;$env:Path"
    $java = "$($jdk.FullName)\bin\java.exe"
}
Info "Java: $(Get-JavaMajor $java) ($java)"

# Maven 3.9.16
$MavenHome = Join-Path $Tools "apache-maven-3.9.16"
if ((Want selenium) -and -not (Test-Path "$MavenHome\bin\mvn.cmd")) {
    $u = "https://archive.apache.org/dist/maven/maven-3/3.9.16/binaries/apache-maven-3.9.16-bin.zip"
    Get-Zip $u "$u.sha512" $Tools
}
if (Want selenium) { Info "Maven: $MavenHome" }

# JMeter 5.6.3
$JMeterHome = Join-Path $Tools "apache-jmeter-5.6.3"
if (((Want jmeter) -or (Want demoshop)) -and -not (Test-Path "$JMeterHome\bin\ApacheJMeter.jar")) {
    $u = "https://archive.apache.org/dist/jmeter/binaries/apache-jmeter-5.6.3.zip"
    Get-Zip $u "$u.sha512" $Tools
}
if ((Want jmeter) -or (Want demoshop)) { Info "JMeter: $JMeterHome" }

# Browser for Selenium (Selenium Manager downloads the matching driver by itself)
if ($Browser -eq "auto") {
    $chrome = @("$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
                "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
                "$env:LocalAppData\Google\Chrome\Application\chrome.exe") | Where-Object { Test-Path $_ }
    $Browser = if ($chrome) { "chrome" } elseif (Test-Path "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe") { "edge" } else { "chrome" }
}
if (Want selenium) { Info "Browser: $Browser" }

# ------------------------------------------------------------------ 2. website
if ($useDocker) {
    Step "2/5  Starting MyVibe on $Base (Docker, fresh database)"
    Push-Location $App
    try {
        docker compose down -v --remove-orphans *> $null
        docker compose up -d --build
        if ($LASTEXITCODE -ne 0) { Fail "docker compose up failed (is port 8080 already in use?)" }
    } finally { Pop-Location }
    $ok = $false
    for ($i = 0; $i -lt 60; $i++) {
        try { if ((Invoke-WebRequest "$Base/api/health.php" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop).StatusCode -eq 200) { $ok = $true; break } } catch { }
        Start-Sleep 2
    }
    if (-not $ok) { Fail "Site did not come up. See: docker compose -f project\MyVibe\docker-compose.yml logs" }
    Info "site is up: $Base"
} elseif ($needSite) {
    Step "2/5  Using the site that is already running at $Base"
} else { Step "2/5  (website not needed)" }

# ------------------------------------------------------------------ 3. Selenium
if (Want selenium) {
    Step "3/5  Selenium: 25 functional tests ($Browser, $(if ($Headed) {'visible'} else {'headless'}))"
    Push-Location (Join-Path $App "selenium-tests")
    try {
        & "$MavenHome\bin\mvn.cmd" -B -q test "-DbaseUrl=$Base" "-Dbrowser=$Browser" "-Dheadless=$(-not $Headed)" 2>&1 |
            ForEach-Object { if ($_ -match '(Tests run:|PASS |FAIL |ERROR|BUILD)') { Write-Host "  $_" } }
    } finally { Pop-Location }
    $xml = Join-Path $App "selenium-tests\target\surefire-reports\testng-results.xml"
    $sel = Join-Path $Out "selenium"
    New-Item -ItemType Directory -Force $sel | Out-Null
    Copy-Item (Join-Path $App "selenium-tests\target\test-report\*") $sel -Recurse -Force -ErrorAction SilentlyContinue
    Copy-Item (Join-Path $App "selenium-tests\target\surefire-reports") $sel -Recurse -Force -ErrorAction SilentlyContinue
    if (Test-Path $xml) {
        $r = ([xml](Get-Content $xml -Raw)).'testng-results'
        $Results.Add([pscustomobject]@{ Test = "Selenium (25 tests)"; Result = $(if ([int]$r.failed -eq 0 -and [int]$r.passed -gt 0) { "PASS" } else { "FAIL" });
            Detail = "$($r.passed) passed, $($r.failed) failed, $($r.skipped) skipped"; Report = (Get-ChildItem $sel -Filter *.html | Select-Object -First 1).FullName })
    } else {
        $Results.Add([pscustomobject]@{ Test = "Selenium (25 tests)"; Result = "FAIL"; Detail = "no results - build or browser start failed"; Report = "" })
    }
} else { Step "3/5  (Selenium skipped)" }

# ------------------------------------------------------------------ 4. JMeter
function Read-JMeter($name, $dir, [int]$slaMs) {
    $json = Join-Path $dir "html-report\statistics.json"
    if (-not (Test-Path $json)) {
        $Results.Add([pscustomobject]@{ Test = $name; Result = "FAIL"; Detail = "no JMeter report produced"; Report = "" }); return
    }
    $t = (Get-Content $json -Raw | ConvertFrom-Json).Total
    $pass = ($t.errorPct -lt 1) -and ($t.pct2ResTime -lt $slaMs)
    $Results.Add([pscustomobject]@{ Test = $name; Result = $(if ($pass) { "PASS" } else { "FAIL" });
        Detail = ("{0:N0} requests, {1:N2}% errors, p95 {2:N0} ms" -f $t.sampleCount, $t.errorPct, $t.pct2ResTime);
        Report = (Join-Path $dir "html-report\index.html") })
}
function Invoke-JMeter($jmx, [string[]]$props, $dir) {
    New-Item -ItemType Directory -Force $dir | Out-Null
    & $java -Xms512m -Xmx2g -jar "$JMeterHome\bin\ApacheJMeter.jar" -n -t $jmx @props `
        -l "$dir\results.jtl" -j "$dir\jmeter.log" -e -o "$dir\html-report" 2>&1 |
        ForEach-Object { if ($_ -match '^summary =') { Write-Host "  $_" } }
}

$Target = @("-q", "target-local.properties")
if ($SiteUrl) {
    $u = [Uri]$Base
    $Target += @("-Jprotocol=$($u.Scheme)", "-Jhost=$($u.Host)", "-Jport=$($u.Port)", "-Jbase_path=$($u.AbsolutePath.TrimEnd('/'))")
}
if (Want jmeter) {
    $jm = Join-Path $App "jmeter"
    Push-Location $jm
    try {
        if ($Quick) {
            Step "4/5  JMeter smoke test (5 users, 30 s) on the local site"
            Invoke-JMeter "MyVibe_Load_Stress.jmx" ($Target + @("-q", "light.properties", "-Jthreads=1", "-Jrampup=5", "-Jduration=30")) "$Out\jmeter-smoke"
            Read-JMeter "JMeter smoke (5 users, 30 s)" "$Out\jmeter-smoke" 2000
        } else {
            Step "4/5  JMeter load test (100 users, 5 min) on the local site"
            Invoke-JMeter "MyVibe_Load_Stress.jmx" ($Target + @("-q", "load.properties")) "$Out\jmeter-load"
            Read-JMeter "JMeter load (100 users, 5 min)" "$Out\jmeter-load" 2000
        }
        if ($Stress) {
            foreach ($u in 25, 50, 100, 150, 200) {
                Step "4/5  JMeter stress step: $($u * 5) users (3 min)"
                Invoke-JMeter "MyVibe_Load_Stress.jmx" ($Target + @("-q", "stress.properties", "-Jthreads=$u")) "$Out\jmeter-stress-$($u * 5)"
                Read-JMeter "JMeter stress $($u * 5) users" "$Out\jmeter-stress-$($u * 5)" 5000
            }
        }
    } finally { Pop-Location }
}

if ((Want demoshop) -and -not ($Quick -and $Only -eq "all")) {
    Step "4/5  JMeter Demo Web Shop (demowebshop.tricentis.com, 10 users, 2 min)"
    Push-Location (Join-Path $Root "project\DemoWebShop-jmeter")
    try {
        Invoke-JMeter "DemoWebShop_Load.jmx" @("-Jthreads=10", "-Jduration=120") "$Out\jmeter-demowebshop"
        Read-JMeter "JMeter Demo Web Shop (10 users)" "$Out\jmeter-demowebshop" 3000
    } finally { Pop-Location }
}

# ------------------------------------------------------------------ 5. summary
if ($useDocker -and -not $KeepSite) {
    Push-Location $App; docker compose down -v *> $null; Pop-Location
}
Step "5/5  Summary"
$Results | Format-Table -AutoSize Test, Result, Detail | Out-String | Write-Host
foreach ($r in $Results) { if ($r.Report) { Info ("{0,-34} {1}" -f $r.Test, $r.Report) } }
Info ""
Info "All results: $Out"
if ($KeepSite) { Info "Site still running at $Base  (stop: docker compose -f project\MyVibe\docker-compose.yml down -v)" }
$failed = @($Results | Where-Object Result -ne "PASS").Count
if ($failed -gt 0) { Write-Host "  $failed part(s) FAILED" -ForegroundColor Red; exit 1 }
Write-Host "  ALL PASSED" -ForegroundColor Green
