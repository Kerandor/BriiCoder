Add-Type -AssemblyName System.Drawing

$ttfPath = 'C:\Users\mophe\BriiCoder\dist\fonts\BriiCoder-Regular.ttf'
$cardPath = 'C:\Users\mophe\.gemini\antigravity-cli\brain\1f4e280f-c420-45b4-9958-920d502b33ae\.user_uploaded\uploaded_media_1796680256561.jpg'
$outPath = 'C:\Users\mophe\BriiCoder\dist\BriiCoder-Specimen.png'
$artifactPath = 'C:\Users\mophe\.gemini\antigravity-cli\brain\1f4e280f-c420-45b4-9958-920d502b33ae\BriiCoder-Specimen.png'

$pfc = New-Object System.Drawing.Text.PrivateFontCollection
$pfc.AddFontFile($ttfPath)
$briiFamily = $pfc.Families[0]
Write-Output "Loaded Windows font family: $($briiFamily.Name)"

$W = 1920
$H = 1520
$bmp = New-Object System.Drawing.Bitmap($W, $H)
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
$g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic

# Warm paper background
$bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(250, 247, 240))
$g.FillRectangle($bgBrush, 0, 0, $W, $H)

$inkBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(28, 25, 23))
$mutedBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(120, 113, 108))
$accentBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(180, 83, 9))
$cardBgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 255, 255))
$borderPen = New-Object System.Drawing.Pen([System.Drawing.Color]::FromArgb(228, 220, 205), 2)

# Fonts
$uiTitle = New-Object System.Drawing.Font('Segoe UI', 24, [System.Drawing.FontStyle]::Bold)
$uiSection = New-Object System.Drawing.Font('Segoe UI', 14, [System.Drawing.FontStyle]::Bold)
$uiLabel = New-Object System.Drawing.Font('Consolas', 18, [System.Drawing.FontStyle]::Bold)
$uiSmall = New-Object System.Drawing.Font('Segoe UI', 12, [System.Drawing.FontStyle]::Regular)

$briiHero = New-Object System.Drawing.Font($briiFamily, 42, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$briiGrid = New-Object System.Drawing.Font($briiFamily, 44, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$briiMed = New-Object System.Drawing.Font($briiFamily, 34, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
$briiSmall = New-Object System.Drawing.Font($briiFamily, 20, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)

# Header
$g.DrawString('BriiCoder Font Specimen — Side-by-Side Verification', $uiTitle, $inkBrush, 48, 30)
$g.DrawString('Rendered directly from BriiCoder-Regular.ttf using Windows font engine', $uiSmall, $mutedBrush, 50, 74)
$g.DrawString([char]0x2606 + ' BRIICODER ' + [char]0x2606, $briiHero, $accentBrush, 1180, 26)

# Left panel: Original Card (cropped to the note)
$panelY = 118
$leftX = 48
$leftW = 790
$topPanelH = 680
$g.FillRectangle($cardBgBrush, $leftX, $panelY, $leftW, $topPanelH)
$g.DrawRectangle($borderPen, $leftX, $panelY, $leftW, $topPanelH)
$g.DrawString('ORIGINAL HANDWRITTEN CARD', $uiSection, $mutedBrush, $leftX + 24, $panelY + 18)

$cardImg = [System.Drawing.Image]::FromFile($cardPath)
$sx = [int]($cardImg.Width * 0.06); $sy = [int]($cardImg.Height * 0.22); $sw = [int]($cardImg.Width * 0.88); $sh = [int]($cardImg.Height * 0.50)
$srcRect = [System.Drawing.Rectangle]::new($sx, $sy, $sw, $sh)
$dstRect = [System.Drawing.Rectangle]::new(($leftX + 20), ($panelY + 54), ($leftW - 40), ($topPanelH - 74))
$g.DrawImage($cardImg, $dstRect, $srcRect, [System.Drawing.GraphicsUnit]::Pixel)
$cardImg.Dispose()

# Right panel: Generated Font A-Z in exact same 4-column card layout
$rightX = 868
$rightW = 1004
$g.FillRectangle($cardBgBrush, $rightX, $panelY, $rightW, $topPanelH)
$g.DrawRectangle($borderPen, $rightX, $panelY, $rightW, $topPanelH)
$g.DrawString('GENERATED VECTOR FONT (BriiCoder-Regular.ttf — A-Z)', $uiSection, $mutedBrush, $rightX + 24, $panelY + 18)

$cols = @(
  @('A','B','C','D','E','F','G'),
  @('H','I','J','K','L','M','N'),
  @('O','P','Q','R','S','T','U'),
  @('V','W','X','Y','Z')
)

for ($c = 0; $c -lt $cols.Length; $c++) {
  $colX = $rightX + 44 + ($c * 240)
  for ($r = 0; $r -lt $cols[$c].Length; $r++) {
    $ch = $cols[$c][$r]
    $rowY = $panelY + 74 + ($r * 84)
    $g.DrawString($ch, $uiLabel, $mutedBrush, $colX, $rowY + 10)
    $g.DrawString($ch, $briiGrid, $inkBrush, $colX + 48, $rowY)
  }
}

# Middle panel: Lowercase + Digits + Punctuation & Extras
$midY = 824
$midH = 310
$g.FillRectangle($cardBgBrush, 48, $midY, $W - 96, $midH)
$g.DrawRectangle($borderPen, 48, $midY, $W - 96, $midH)

$g.DrawString('LOWERCASE (a-z maps seamlessly to same 26 symbols)', $uiSection, $mutedBrush, 72, $midY + 18)
$g.DrawString('abcdefghijklmnopqrstuvwxyz', $briiMed, $inkBrush, 72, $midY + 50)

$g.DrawString('DIGITS (0-9) & PUNCTUATION / DEV SYMBOLS / BONUS STARS & HEART', $uiSection, $mutedBrush, 72, $midY + 122)
$g.DrawString('0 1 2 3 4 5 6 7 8 9    . , : ; ! ? '' " - _ ( ) [ ] { }', $briiMed, $inkBrush, 72, $midY + 154)
$g.DrawString('/ \ | + = * < > ~ ^ ` # & @ $ % ...  ' + [char]0x2606 + ' ' + [char]0x2605 + ' ' + [char]0x2665, $briiMed, $inkBrush, 72, $midY + 224)

# Bottom panel: Sample Sentences at multiple sizes
$botY = 1160
$botH = 316
$g.FillRectangle($cardBgBrush, 48, $botY, $W - 96, $botH)
$g.DrawRectangle($borderPen, 48, $botY, $W - 96, $botH)
$g.DrawString('REAL SENTENCE & SIZE TESTS', $uiSection, $mutedBrush, 72, $botY + 18)

$sample1 = 'I love you so much! ' + [char]0x2665
$g.DrawString('44px:', $uiSmall, $mutedBrush, 72, $botY + 66)
$g.DrawString($sample1, $briiGrid, $inkBrush, 130, $botY + 52)
$g.DrawString('"' + $sample1 + '"', $uiSmall, $mutedBrush, 130, $botY + 108)

$sample2 = 'The quick brown fox jumps over the lazy dog. (2026)'
$g.DrawString('34px:', $uiSmall, $mutedBrush, 72, $botY + 158)
$g.DrawString($sample2, $briiMed, $inkBrush, 130, $botY + 146)
$g.DrawString('"' + $sample2 + '"', $uiSmall, $mutedBrush, 130, $botY + 194)

$sample3 = 'const secret = "You are my favorite human!"; // ' + [char]0x2606 + ' BriiCoder ' + [char]0x2606
$g.DrawString('20px:', $uiSmall, $mutedBrush, 72, $botY + 238)
$g.DrawString($sample3, $briiSmall, $inkBrush, 130, $botY + 234)
$g.DrawString('"' + $sample3 + '"', $uiSmall, $mutedBrush, 130, $botY + 268)

$bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
Copy-Item -Force $outPath $artifactPath
$g.Dispose()
$bmp.Dispose()
$pfc.Dispose()
Write-Output "Saved specimen to $outPath"
