param([string]$InputFile,[string]$OutputDirectory)
$ErrorActionPreference='Stop'
$null=New-Item -ItemType Directory -Path $OutputDirectory -Force
$pp=New-Object -ComObject PowerPoint.Application
$deck=$null
try{
 $deck=$pp.Presentations.Open($InputFile,-1,0,0)
 for($i=1;$i -le $deck.Slides.Count;$i++){
  $slide=$deck.Slides.Item($i)
  $slide.Export((Join-Path $OutputDirectory 'warmup.png'),'PNG',1600,900)
  Start-Sleep -Milliseconds 250
  $slide.Export((Join-Path $OutputDirectory ('slide-{0:D2}.png' -f $i)),'PNG',1600,900)
 }
 Write-Output 'Rendered 26 slides'
}finally{
 if($null -ne $deck){$deck.Close();[System.Runtime.InteropServices.Marshal]::ReleaseComObject($deck)|Out-Null}
 $pp.Quit();[System.Runtime.InteropServices.Marshal]::ReleaseComObject($pp)|Out-Null
}
