# La Gnaque — allège les images du site : PNG / JPG lourds → WebP (plus léger, garde la transparence)
#
# À lancer depuis le dossier du site :   powershell -File outils/alleger_images.ps1
# Sans argument : traite toutes les images .png / .jpg de images/ de plus de 400 Ko.
# Avec des fichiers : ne traite que ceux-là, ex.
#   powershell -File outils/alleger_images.ps1 images\musee\salles\salle-hall.png
#
# L'original est d'abord copié dans travail/sources/originaux-images/ (même arborescence,
# hors de Git), puis remplacé par un .webp du même nom. Le site appelle déjà les .webp :
# après un nouvel export depuis Blender ou Photoshop, relancer ce script sur le fichier.
#
# Taille et qualité selon le dossier :
#   images/musee/...                     taille d'origine (les zones cliquables en dépendent), qualité 90
#   images/projets/vieille-branche-photos 1920 px de large au plus, qualité 85
#   images/projets/...                    1600 px de large au plus, qualité 85
#   le reste (photos des membres...)      1200 px de large au plus, qualité 85

param([Parameter(ValueFromRemainingArguments = $true)][string[]]$Fichiers)

$Seuil = 400KB
$Sauvegarde = "travail\sources\originaux-images"

if (-not $Fichiers) {
  $Fichiers = Get-ChildItem images -Recurse -File -Include *.png, *.jpg, *.jpeg |
    Where-Object { $_.Length -gt $Seuil } | ForEach-Object { Resolve-Path -Relative $_.FullName }
}

$avant = 0; $apres = 0
foreach ($f in $Fichiers) {
  $f = $f -replace '^\.\\', '' -replace '/', '\'
  if (-not (Test-Path $f)) { Write-Host "absent : $f"; continue }

  $chemin = $f.ToLower()
  if     ($chemin -like 'images\musee\*')                         { $largeur = 0;    $qualite = 90 }
  elseif ($chemin -like 'images\projets\vieille-branche-photos\*') { $largeur = 1920; $qualite = 85 }
  elseif ($chemin -like 'images\projets\*')                       { $largeur = 1600; $qualite = 85 }
  else                                                           { $largeur = 1200; $qualite = 85 }

  # 1. copie de l'original (sans écraser une copie déjà faite)
  $copie = Join-Path $Sauvegarde ($f -replace '^images\\', '')
  New-Item -ItemType Directory -Force (Split-Path $copie) | Out-Null
  if (-not (Test-Path $copie)) { Copy-Item $f $copie }

  # 2. conversion
  $webp = [IO.Path]::ChangeExtension($f, ".webp")
  $filtre = if ($largeur -gt 0) { "scale='min($largeur,iw)':-1:flags=lanczos" } else { "null" }
  & ffmpeg -hide_banner -loglevel error -y -i $f -vf $filtre -c:v libwebp -quality $qualite `
    -compression_level 6 -frames:v 1 $webp
  if ($LASTEXITCODE -ne 0 -or -not (Test-Path $webp)) { Write-Host "ECHEC : $f"; continue }

  $a = (Get-Item $f).Length; $b = (Get-Item $webp).Length
  $avant += $a; $apres += $b
  Remove-Item $f
  "{0,-58} {1,6:N1} Mo -> {2,5:N2} Mo" -f $f, ($a / 1MB), ($b / 1MB)
}
"TOTAL : {0:N1} Mo -> {1:N1} Mo" -f ($avant / 1MB), ($apres / 1MB)
