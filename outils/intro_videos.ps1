# La Gnaque — fabrique les vidéos de l'intro du musée à partir du rendu de Blender
#
# Le rendu : teaser/travail/blender/rendus/intro/0001.png … (outils/blender/boitier_animation.py).
# À lancer depuis le dossier du site :   powershell -File outils/intro_videos.ps1
# Résultat dans images/musee/intro/ : pour chaque morceau, un .webm (VP9 avec transparence,
# Chrome, Firefox, Edge) et un .mp4 sur fond noir (navigateurs qui ne lisent pas le .webm).
#
# Les morceaux suivent le calendrier du script Blender (réglages par défaut) :
#   boite-tourne = images 1 à 72, boite-ouvre = 73 à 125, cd-tourne = 126 à 173.
# Si tu changes TOUR, OUVERTURE, CD_ATTENTE, CD_SORTIE ou TOUR_CD dans Blender, Blender
# affiche les nouveaux numéros dans la console : reporte-les ici.

param(
  [string]$Rendus = "..\teaser\travail\blender\rendus\intro",
  [int]$Largeur = 1920,          # 1280 = fichiers plus légers
  [int]$Qualite = 34             # VP9 : plus petit = plus beau et plus lourd (30 à 40)
)

$Sortie = "images\musee\intro"
New-Item -ItemType Directory -Force $Sortie | Out-Null

$Morceaux = @(
  @{ Nom = "boite-tourne"; Debut = 1;   Fin = 72 },
  @{ Nom = "boite-ouvre";  Debut = 73;  Fin = 125 },
  @{ Nom = "cd-tourne";    Debut = 126; Fin = 173 }
)

foreach ($m in $Morceaux) {
  $n = $m.Fin - $m.Debut + 1
  $entree = @("-framerate", "24", "-start_number", $m.Debut, "-i", "$Rendus\%04d.png", "-frames:v", $n)
  Write-Host "== $($m.Nom) : images $($m.Debut) à $($m.Fin)"
  ffmpeg -v error -y @entree -vf "scale=${Largeur}:-2:flags=lanczos" `
    -c:v libvpx-vp9 -pix_fmt yuva420p -crf $Qualite -b:v 0 -row-mt 1 -an "$Sortie\$($m.Nom).webm"
  ffmpeg -v error -y @entree -filter_complex "color=black:s=16x16[f];[f][0]scale2ref[f][v];[f][v]overlay=shortest=1,scale=${Largeur}:-2:flags=lanczos,format=yuv420p" `
    -c:v libx264 -crf 23 -preset slow -movflags +faststart -an "$Sortie\$($m.Nom).mp4"
}
Get-ChildItem $Sortie | Format-Table Name, @{ N = "Ko"; E = { [int]($_.Length / 1KB) } }
