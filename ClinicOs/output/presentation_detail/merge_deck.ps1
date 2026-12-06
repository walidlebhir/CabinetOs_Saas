param([string]$DetailFile,[string]$OutputFile)
$ErrorActionPreference = 'Stop'
$powerPoint = New-Object -ComObject PowerPoint.Application
$deck = $null
try {
    $powerPoint.DisplayAlerts = 1
    $deck = $powerPoint.Presentations.Open('C:\Users\PC\Desktop\Rapport_projet_cloud\Presentation_ClinicOs_IaC_Complete.pptx', -1, 0, 0)
    $null = $deck.Slides.InsertFromFile($DetailFile, 7, 6, 13)
    $null = $deck.Slides.InsertFromFile($DetailFile, 6, 1, 5)
    $deck.SaveAs($OutputFile, 24)
    Write-Output ('Saved slides: ' + $deck.Slides.Count)
} finally {
    if ($null -ne $deck) { $deck.Close(); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($deck) | Out-Null }
    $powerPoint.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($powerPoint) | Out-Null
}
