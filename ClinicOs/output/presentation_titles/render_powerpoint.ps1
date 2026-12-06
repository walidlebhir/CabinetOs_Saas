param([string]$InputFile, [string]$OutputDirectory, [int]$FirstSlide = 1, [int]$LastSlide = 0)
$ErrorActionPreference = 'Stop'
$null = New-Item -ItemType Directory -Path $OutputDirectory -Force
$powerPoint = New-Object -ComObject PowerPoint.Application
$deck = $null
try {
    $powerPoint.DisplayAlerts = 1
    $deck = $powerPoint.Presentations.Open($InputFile, -1, 0, 0)
    if ($LastSlide -eq 0) { $LastSlide = $deck.Slides.Count }
    for ($index = $FirstSlide; $index -le $LastSlide; $index++) {
        $slide = $deck.Slides.Item($index)
        $slide.Export((Join-Path $OutputDirectory ('slide-{0:D2}.png' -f $index)), 'PNG', 1600, 900)
    }
    Write-Output ('Exported slides: ' + $deck.Slides.Count)
} finally {
    if ($null -ne $deck) { $deck.Close(); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($deck) | Out-Null }
    $powerPoint.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($powerPoint) | Out-Null
}
