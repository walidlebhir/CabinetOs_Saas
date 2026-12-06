$ErrorActionPreference = 'Stop'
$reportDirectory = [System.IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\rapport_cloud'))
$docxPath = Join-Path $reportDirectory 'Rapport_ClinicOs_Infrastructure_Cloud.docx'
$pdfPath = Join-Path $reportDirectory 'Rapport_ClinicOs_Infrastructure_Cloud.pdf'
$wordApp = New-Object -ComObject Word.Application
$wordDocument = $null
try {
    $wordApp.Visible = $false
    $wordApp.DisplayAlerts = 0
    $wordApp.Options.SaveNormalPrompt = $false
    $wordDocument = $wordApp.Documents.Open($docxPath, $false, $false)
    $wordDocument.Fields.Update() | Out-Null
    foreach ($toc in $wordDocument.TablesOfContents) { $toc.Update() }
    foreach ($tocStyleId in @(-20, -21)) {
        $tocStyle = $wordDocument.Styles.Item($tocStyleId)
        $tocStyle.Font.Name = 'Times New Roman'
        $tocStyle.Font.Size = 10
        $tocStyle.ParagraphFormat.SpaceBefore = 0
        $tocStyle.ParagraphFormat.SpaceAfter = 1
        $tocStyle.ParagraphFormat.LineSpacingRule = 4
        $tocStyle.ParagraphFormat.LineSpacing = 12
    }
    foreach ($toc in $wordDocument.TablesOfContents) { $toc.Update() }
    $wordDocument.Repaginate()
    foreach ($toc in $wordDocument.TablesOfContents) { $toc.UpdatePageNumbers() }
    $wordDocument.Save()
    $wordDocument.ExportAsFixedFormat($pdfPath, 17, $false, 0, 0, 1, 1, 0, $true, $true, 1, $true, $true, $false)
    $pageMap = @()
    foreach ($paragraph in $wordDocument.Paragraphs) {
        if ($paragraph.OutlineLevel -le 2) {
            $pageMap += [PSCustomObject]@{ Title = $paragraph.Range.Text.Trim(); Page = $paragraph.Range.Information(3) }
        }
    }
    $stats = [PSCustomObject]@{
        Pages = $wordDocument.ComputeStatistics(2)
        Words = $wordDocument.ComputeStatistics(0)
        Footnotes = $wordDocument.Footnotes.Count
        TablesOfContents = $wordDocument.TablesOfContents.Count
        Images = $wordDocument.InlineShapes.Count
        Docx = $docxPath
        Pdf = $pdfPath
        PageMap = $pageMap
    }
    $stats | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $PSScriptRoot 'word_stats.json') -Encoding utf8
    $stats | Select-Object Pages, Words, Footnotes, TablesOfContents, Images, Docx, Pdf | Format-List
} finally {
    if ($null -ne $wordDocument) { $wordDocument.Close(0); [System.Runtime.InteropServices.Marshal]::ReleaseComObject($wordDocument) | Out-Null }
    $wordApp.Quit()
    [System.Runtime.InteropServices.Marshal]::ReleaseComObject($wordApp) | Out-Null
}
