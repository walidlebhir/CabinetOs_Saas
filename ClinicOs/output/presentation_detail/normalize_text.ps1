$ErrorActionPreference = 'Stop'
$work = 'C:\Users\PC\Desktop\CabinetOs_Saas\ClinicOs\output\presentation_detail'
$data = Get-Content -LiteralPath (Join-Path $work 'detail-outline.json') -Raw | ConvertFrom-Json
$pp = New-Object -ComObject PowerPoint.Application
$deck = $null
try {
 $deck = $pp.Presentations.Open((Join-Path $work 'final\Presentation_ClinicOs_IaC_Detaillee_v3.pptx'), -1, 0, 0)
 $indices = @(7,8,9,10,11,13,14,15,16,17,18,19,20)
 for ($i=0; $i -lt 13; $i++) {
  $slide = $deck.Slides.Item($indices[$i])
  $shape = $slide.Shapes.Item('Body')
  $shape.TextFrame.TextRange.Text = $data[$i].items -join "`r"
  $range = $shape.TextFrame.TextRange
  $range.Font.Name = 'Arial'
  $range.Font.Size = 25
  $range.Font.Color.RGB = 2958359
  $range.ParagraphFormat.SpaceAfter = 21
  $range.ParagraphFormat.Bullet.Visible = -1
  $range.ParagraphFormat.Bullet.Character = 8226
  $range.ParagraphFormat.Bullet.Font.Name = 'Arial'
  $range.ParagraphFormat.Bullet.RelativeSize = 1.1
 }
 $deck.SaveAs((Join-Path $work 'build\presentation-normalized.pptx'),24)
 Write-Output 'Normalized 13 body text boxes'
} finally {
 if ($null -ne $deck) {$deck.Close();[System.Runtime.InteropServices.Marshal]::ReleaseComObject($deck) | Out-Null}
 $pp.Quit();[System.Runtime.InteropServices.Marshal]::ReleaseComObject($pp) | Out-Null
}
