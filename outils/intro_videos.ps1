# La Gnaque — fabrique les vidéos de l'intro du musée à partir du rendu de Blender
#
# Le rendu : teaser/travail/blender/rendus/intro/0001.png … (outils/blender/boitier_animation.py).
# À lancer depuis le dossier du site :   powershell -File outils/intro_videos.ps1
# Résultat dans images/musee/intro/ : pour chaque morceau, un .webm (VP9 avec transparence,
# Chrome, Firefox, Edge) et un .mp4 sur fond noir (navigateurs qui ne lisent pas le .webm).
#
# Les morceaux suivent le calendrier du script Blender (réglages par défaut) :
#   boite-tourne = le tour ; boite-ouvre = l'ouverture et la sortie du CD, puis la boucle du CD
#   rejouée pour chaque tour de plus. Les numéros sont ceux qu'affiche la console de Blender
#   ([intro] tour 1-144, ouverture 145-250, CD en boucle 251-346) : si tu changes les durées
#   dans Blender, reporte-les dans $Tour, $DebutCd et $Derniere ci-dessous.
# Depuis le 20 décembre : 48 images/s, rendu dans rendus/intro-48/ (l'ancien, à 24, dans rendus/intro/ :
#   pour le refaire, -Rendus ..\teaser\travail\blender\rendus\intro -Ips 24 et les anciens numéros 72 / 126 / 173).

param(
  [string]$Rendus = "..\teaser\travail\blender\rendus\intro-48",
  [int]$Ips = 48,                # images par seconde du rendu (IMAGES_PAR_SECONDE dans Blender)
  [int]$Tour = 144,              # dernière image du tour du boîtier
  [int]$DebutCd = 251,           # première image de la boucle du CD
  [int]$Derniere = 346,          # dernière image de la boucle du CD
  [int]$ToursCd = 2,             # tours du CD avant d'entrer dans le musée
  [int]$Largeur = 1920,          # 1280 = fichiers plus légers
  [int]$Qualite = 34             # VP9 : plus petit = plus beau et plus lourd (30 à 40)
)

$Sortie = "images\musee\intro"
New-Item -ItemType Directory -Force $Sortie | Out-Null

# boite-ouvre = l'ouverture PUIS les tours du CD, d'un seul tenant (20 décembre) : une seule vidéo,
# sans changement de vidéo ni boucle, qui faisaient un petit à-coup dans le navigateur.
$ImagesOuvre = @(($Tour + 1)..$Derniere)
for ($k = 1; $k -lt $ToursCd; $k++) { $ImagesOuvre += @($DebutCd..$Derniere) }
$Morceaux = @(
  @{ Nom = "boite-tourne"; Images = @(1..$Tour) },
  @{ Nom = "boite-ouvre";  Images = $ImagesOuvre }
)

# chaque morceau : ses images recopiées à la suite (0001.png, 0002.png…) dans un dossier provisoire
$Provisoire = Join-Path $env:TEMP "lagnaque-intro"
foreach ($m in $Morceaux) {
  Remove-Item -Recurse -Force $Provisoire -ErrorAction SilentlyContinue
  New-Item -ItemType Directory -Force $Provisoire | Out-Null
  $i = 1
  foreach ($img in $m.Images) {
    Copy-Item ("$Rendus\{0:D4}.png" -f $img) ("$Provisoire\{0:D4}.png" -f $i); $i++
  }
  $entree = @("-framerate", $Ips, "-i", "$Provisoire\%04d.png")
  Write-Host "== $($m.Nom) : $($m.Images.Count) images"
  ffmpeg -v error -y @entree -vf "scale=${Largeur}:-2:flags=lanczos" `
    -c:v libvpx-vp9 -pix_fmt yuva420p -crf $Qualite -b:v 0 -row-mt 1 -an "$Sortie\$($m.Nom).webm"
  ffmpeg -v error -y @entree -filter_complex "color=black:s=16x16:r=${Ips}[f];[f][0]scale2ref[f][v];[f][v]overlay=shortest=1,scale=${Largeur}:-2:flags=lanczos,format=yuv420p" `
    -c:v libx264 -crf 23 -preset slow -movflags +faststart -an "$Sortie\$($m.Nom).mp4"
}
Remove-Item -Recurse -Force $Provisoire -ErrorAction SilentlyContinue
Get-ChildItem $Sortie | Format-Table Name, @{ N = "Ko"; E = { [int]($_.Length / 1KB) } }
