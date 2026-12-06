$ErrorActionPreference = 'Stop'
$out = 'C:\Users\PC\Desktop\CabinetOs_Saas\ClinicOs\output\presentation_detail\backgrounds'
$null = New-Item -ItemType Directory -Path $out -Force
$pp = New-Object -ComObject PowerPoint.Application
$deck = $null
try {
 $deck=$pp.Presentations.Open('C:\Users\PC\Desktop\Rapport_projet_cloud\Presentation_ClinicOs_IaC_Titres.pptx',-1,0,0)
 for($i=1;$i -le 13;$i++){
  $slide=$deck.Slides.Item($i)
  for($j=$slide.Shapes.Count;$j -ge 1;$j--){
   $s=$slide.Shapes.Item($j)
   if($s.HasTextFrame -eq -1 -and $s.TextFrame.HasText -eq -1){$s.Delete()}
  }
  $slide.Export((Join-Path $out ('background-{0:D2}.png' -f $i)),'PNG',1920,1080)
 }
}finally{
 if($null -ne $deck){$deck.Saved=-1;$deck.Close();[System.Runtime.InteropServices.Marshal]::ReleaseComObject($deck)|Out-Null}
 $pp.Quit();[System.Runtime.InteropServices.Marshal]::ReleaseComObject($pp)|Out-Null
}
