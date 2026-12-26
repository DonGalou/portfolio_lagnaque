# Convertit le nom de chaque membre en formes, avec la police du logo (Skribblugh, installee sur le PC),
# et les ecrit dans noms-formes.js. La police elle-meme n'est jamais publiee (licence).
# Nouveau membre : ajouter son nom ci-dessous, puis lancer :
#   powershell -ExecutionPolicy Bypass -File outils\noms_logo.ps1
$noms = 'GARL', 'NIEMAR', 'VIEILLE BRANCHE'
$ecart = 45   # espace ajoute entre les lettres, pour bien les separer en petits caracteres
$police = "$env:LOCALAPPDATA\Microsoft\Windows\Fonts\SkribblughRegular-XGW02 copie.otf"

Add-Type -AssemblyName PresentationCore, WindowsBase
if (-not (Test-Path $police)) { throw "Police introuvable : $police" }
$t = New-Object Windows.Media.GlyphTypeface (New-Object Uri $police)
$lignes = foreach ($nom in $noms) {
  $x = 0; $formes = @()
  foreach ($c in $nom.ToCharArray()) {
    $g = $t.CharacterToGlyphMap[[int]$c]
    $forme = $t.GetGlyphOutline($g, 1000, 1000).GetFlattenedPathGeometry(4, 'Absolute')
    foreach ($f in $forme.Figures) {
      $p = @($f.StartPoint)
      foreach ($s in $f.Segments) { if ($s.Points) { $p += $s.Points } else { $p += $s.Point } }
      $formes += ($p | ForEach-Object { "$([math]::Round($_.X + $x)),$([math]::Round($_.Y))" }) -join ' '
    }
    $x += $t.AdvanceWidths[$g] * 1000 + $ecart
  }
  "  `"$nom`": `"$($formes -join '|')`""
}
$texte = "// Fabrique par outils/noms_logo.ps1 : ne pas modifier a la main.`n// Le nom des membres en formes : des contours separes par |, faits de points x,y.`nconst NOMS_FORMES = {`n$($lignes -join ",`n")`n};`n"
[IO.File]::WriteAllText("$PSScriptRoot\..\noms-formes.js", $texte)
