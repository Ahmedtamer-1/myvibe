# 1) Asks Word for the printed page number of every heading bookmark  -> 0-Report\_pages.json
# 2) python writes those numbers into the Contents lines (set_toc_pages.py)
# 3) Word exports the PDF.  Run after update_report.py.
param([string]$Path = "$PSScriptRoot\..\..\0-Report\MyVibe_VV_Final_Report.docx")
$Path = (Resolve-Path $Path).Path
$json = Join-Path (Split-Path $Path) "_pages.json"

function Invoke-Word([scriptblock]$body) {
    $word = New-Object -ComObject Word.Application
    $word.Visible = $false
    try { & $body $word } finally { $word.Quit() }
}

Invoke-Word {
    param($word)
    $doc = $word.Documents.Open($Path, $false, $true)
    $doc.Repaginate()
    $pages = @{}
    foreach ($b in $doc.Bookmarks) { $pages[$b.Name] = $b.Range.Information(1) }
    $pages | ConvertTo-Json | Out-File -Encoding utf8 $json
    $doc.Close($false)
}
& python "$PSScriptRoot\set_toc_pages.py" $Path $json
Invoke-Word {
    param($word)
    $doc = $word.Documents.Open($Path)
    $doc.ExportAsFixedFormat(($Path -replace '\.docx$', '.pdf'), 17)
    "Pages: " + $doc.ComputeStatistics(2)
    $doc.Close($false)
}
Remove-Item $json
