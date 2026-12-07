---
name: musee-blender
description: Scènes Blender du musée La Gnaque — salles (salle_modele.py, salle_hall.py), zones cliquables (mesurer_zones.py), titres chromés (titre_chrome.py), logo chromé et jaquette du CD-ROM (logo_chrome.py), rendus, textures, pupitre, ambiance, vérification de Blender en ligne de commande et pièges Blender/Photoshop. À charger dès qu'on parle de Blender, d'une salle, d'un rendu, d'une texture, d'un titre chromé, du logo en 3D, de la jaquette du CD-ROM ou d'une image à préparer dans Photoshop.
---

# Le musée côté Blender

Rappel : l'utilisateur fait **tous** les visuels. Un script qui prépare une scène (géométrie,
caméra, matériaux) est accepté ; le rendu (F12) et les textures, c'est lui. Blender 5.3 (Steam),
interface en **anglais** ; Photoshop en **français**. Clavier sans pavé numérique : vue caméra =
l'icône caméra.

## Décisions (ne pas remettre en cause sans raison)

- **Rendus fixes**, vue de face : caméra à l'entrée de la salle, hauteur d'yeux (1,6 m), focale 19,
  capteur en `VERTICAL`. **2880 × 1080** : le site recadre les côtés selon l'écran, jamais de bord
  visible ; la partie centrale 1920 × 1080 = le cadrage 16/9. Tout ce qui compte doit tenir dans
  le centre (x de 0,167 à 0,833 de l'image).
- **Plafond ouvert** sur un **ciel noir à peine étoilé** (le ciel est fait de calques sur le site,
  étoiles qui dérivent ; le rendu a un fond transparent, PNG RGBA, vue « Standard »).
- Ambiance : **musée bien éclairé** + ciel étoilé, contraste absurde voulu (pas glauque, pas
  d'ampoule visible). Sol damier de marbre (Tiles074), murs ocre « liminal » (Rock054).
  Textures en interpolation **Closest** (pixels nets, esprit PS1).
- **Pupitre** = lutrin d'église en bois + écran ; porte gothique à faire avec de **vraies photos**
  (poignées, serrures, sculptures : il doit aller les prendre, liste dans `travail/sources/photos/liste-photos.txt`).
  Les sculptures se peignent dans la texture « Porte », pas en géométrie.
- **Titres chromés** (titres de la fenêtre du pupitre) : `travail/blender/titre.blend` + `outils/blender/titre_chrome.py`,
  police **Snasm Lt It**, minuscules, perspective légère, côtés assombris. 1400 × 160, PNG transparent.

## Une salle = un nom partout

`travail/blender/salle-x.blend` → `images/musee/salles/salle-x.png` → `data/musee/zones-salle-x.json`.
Scènes : `salle-hall` (accueil), `salle-<slug du membre>` (ex. `salle-vieille-branche`),
`salle-oeuvre`. Rendu ou zones absents → le site utilise la salle modèle (`salle-modele`).

## Les scripts (`outils/blender/`)

- `salle_modele.py` construit la salle modèle (réglages en tête : VUE, AMBIANCE, TUILE_SOL /
  TUILE_MURS, pupitre…). **Il efface tous les objets de la scène** : ne jamais le relancer dans
  une salle aménagée à la main.
- `salle_hall.py` (réécrit le 17 novembre d'après `travail/sources/inspi/croquis-hall.png` et
  `travail/sources/inspi/inspi-hall.webp`, la 1re version « banque d'accueil » a été rejetée) transforme
  `travail/blender/salle-hall.blend` en accueil **immense et vide, ambiance pesante** : 40 × 22 × 8 m, caméra
  inchangée ; 3 grands tableaux abstraits « pixel » au fond (taille en blocs de 1,2 m, conseil
  16 px par bloc, matériaux `Tableau N`) ; à droite au premier plan une **cabine-guichet vide**
  (fenêtre, tablette, pile de plans, téléphone, tabouret vide, enseigne avec logo) = zone
  `Accueil` (contact, plan du musée, présentation : **le plan sert de navigation** vers les
  salles) ; à gauche un **portant à t-shirts** (`Tshirt N`) = zone `Boutique` (optionnel).
  Soleil d'en haut + l'ampoule déplacée dans la cabine. Pupitre et écran rangés. N'efface que ses
  objets (`la_gnaque = "salle_hall"`). Vérifié en ligne de commande : Accueil ≈ 57-80 % en x,
  Boutique ≈ 18-38 %. Côté site, `Boutique` ouvre « Bientôt » et `Accueil` ouvre
  « Qui sommes-nous ? » (23 novembre).
- `mesurer_zones.py` mesure les objets de la collection « Zones cliquables » et écrit
  `data/musee/zones-<nom du .blend>.json` (le .blend doit être dans `travail/blender/`). Ne modifie pas la scène.
- `titre_chrome.py` recadre et habille le titre de `travail/blender/titre.blend`.

## Zones cliquables

Objets de la collection « Zones cliquables », reconnus par leur nom : `Ecran` (rectangle plat
face à la caméra, l'image de l'œuvre s'y pose), `Pupitre`, `Accueil`, `Plan`, `Presentation`
(`Plan.001` compte comme `Plan`). En pratique : un Empty Cube (taille d'affichage 0,5, mis à
l'échelle), parenté au meuble pour qu'il le suive.

## Vérifier sans rendre (en ligne de commande)

```
"/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe" --background <fichier> --python <script>
```
Toujours sur une **copie** du .blend dans le dossier temporaire (scratchpad), en recréant
`travail/blender/`, `images/` à côté si le script les cherche. Plusieurs `--python` s'enchaînent (ex. script
puis `bpy.ops.wm.save_mainfile()` puis `mesurer_zones.py`). Pour contrôler un cadrage sans image :
`world_to_camera_view` sur les `bound_box` (attention : la boîte d'une courbe peut être fausse,
convertir en maillage). Pas de Python installé sur la machine en dehors de Blender.

## Pièges déjà rencontrés

- **Sa machine** : RTX 3060 Ti, Ryzen 7 3700X, 48 Go. Ses préférences Cycles étaient sur **None**
  (rendu sur le processeur) : `boitier_animation.py` (`RENDU_EFFICACE`) met OptiX et les enregistre.
  Image du boîtier en 1920 × 1080, 128 échantillons : ~3 s sur la carte.
  **Ne jamais couper les caustiques** sur le boîtier (essayé le 7 décembre, son rendu « de la
  merde ») : la lumière ne traverse plus le plastique, la jaquette sous le couvercle sort noire.
- Blender garde l'ancienne version d'un script ouvert : **Alt + R** pour recharger.
- L'utilisateur oublie parfois **Ctrl + S** après un rendu.
- Blender 5 branche un gris 0,5 sur le fond du World (`salle_modele.py` le débranche).
- `mat.use_nodes` n'est nécessaire qu'avant Blender 5.
- Photoshop FR : le mode « Écran » s'appelle **Superposition**.

## Piloter Photoshop par script (22 novembre, pour le plan)

- Il accepte que Claude prépare la géométrie dans Photoshop (murs, portes, textes, pictos), comme
  les scripts Blender ; les choix de couleurs restent à lui. Toujours sauvegarder le `.psd` avant.
- Méthode : un `.jsx` dans le scratchpad, lancé depuis PowerShell par
  `(New-Object -ComObject Photoshop.Application).DoJavaScriptFile("…jsx")` (Photoshop 27.4).
  Aperçu sans Photoshop : `ffmpeg -i plan.psd apercu.png` (lit l'image composite enregistrée).
- Pièges : un **plan de travail** (artboard) ne se redimensionne pas par script (`resizeCanvas`
  et `editArtboardEvent` sans effet) → lui faire changer H/L dans Propriétés. `placeEvent` sur un
  SVG échoue ; `app.open(svg)` puis `duplicate(doc)` marche. `long` est un mot réservé en
  ExtendScript. Déplacer un calque masqué le rend visible. Wikimedia Commons répond vite
  « 429 » aux téléchargements en série : il télécharge lui-même les pictos.
- `travail/photoshop/plan.psd` (1600 × 1400, plan de travail « Plan de travail 1 ») : salles = 9 calques de
  forme crème (teinte choisie par lui, à garder séparés), calques « Murs » (ext. 20 px, cloisons
  12 px, portes 90 px, **aucune sortie** : voulu), « Portes » (arcs), « Fleches » (boucle à
  travers un mur, **masqué** : il préfère sans), groupe « Bandeau » (titre, sous-titre, légende
  E001 / F001 / F005 / E007, « Vous êtes ici » masqué). Noms en Arial gras 44 px, salles libres
  « ? ». Pictos et crédits (domaine public) : `travail/sources/plan/pictos/`.

## Tableaux du hall (23 novembre)

- `salle_hall.py` : `AVEC_TABLEAUX = False` → le mur du fond est nu (les tableaux sont des
  calques). Le hall du site = **centre exact** du rendu 2880 (480 px coupés de chaque côté) :
  on peut recadrer soi-même un nouveau rendu (`travail/sources/hall/hall-vide.png`) avec ffmpeg.
- `outils/photoshop/tableaux_hall.jsx` (lancé par COM, cf. plus haut) : ouvre les cadres de
  `travail/sources/tableaux/` (`cadre 1/2/3`), les détoure à la baguette (fond **et** intérieur ;
  `Empty-frame.png` avait un fond et un intérieur blancs malgré sa catégorie « transparent »),
  les **rallonge** au format de la peinture (coupe au milieu, écarte, comble avec une bande du
  montant), glisse la peinture dessous, et crée `travail/photoshop/hall-tableaux.psd` (groupes
  cadre + peinture en objets dynamiques). Ne remplace pas un `.psd` existant. Ombre = style
  « Ombre portée » sur chaque groupe (angle 105°, 7 px, flou 5, brun foncé Produit 55 %), calée
  sur l'ombre des anciens cadres Blender. Placement validé : centres alignés à y ≈ 400, dans le mur
  libre entre portant (x ≈ 760) et cabine (x ≈ 1550).
- Pièges du script : `Folder.getFiles` ne prend pas de RegExp (passer une fonction) ;
  `duplicate()` vers un groupe d'un autre document → dupliquer vers le document puis `move` ;
  Photoshop « occupé » (RPC_E_SERVERCALL_RETRYLATER) = une boîte de dialogue ouverte chez lui.
- Commons : les cadres du **Rijksmuseum** sont CC0, photographiés de face sur fond gris
  (catégorie *Gilded frames in the Rijksmuseum Amsterdam*). L'API répond « too many requests »
  après une dizaine d'appels rapprochés : il télécharge lui-même.

## Jaquette du CD-ROM et logo chromé (25-26 novembre)

- Intro du site : boîtier de CD-ROM 3D (BlendKit « Sublime Cd + Case », déjà importé ; pièces
  `book.015` = livret, `art back.014` = dos et tranches, `CD.015` = le CD ; doublon de couvercle
  `cd door.028/.029`). Remplacer les images par *Image > Replace* pour garder les matériaux.
  Jaquette avant 1500 × 1446, rond du CD **1200 × 1200** (voir « Rond du CD » plus bas). Images dans `E:\Projet_La Gnaque\Site\teaser\sources\`.
- **Le modèle en détail** (vérifié le 7 décembre sur le cache BlendKit
  `C:\Users\luffy\blenderkit_data\models\sublime-cd-case_…\…0_5K….blend`) : boîtier à plat,
  ~14,1 × 12,5 × 1 cm, couvercle vers **+Z**, charnière (`bisagra`) à gauche (−X), haut de la
  jaquette vers +Y ; face du livret : U → +X, V → +Y (image à l'endroit vue de dessus).
  Texture d'origine 500 × 482 dans la version 0,5K (même rapport que 1500 × 1446).
  `outils/blender/boitier_camera.py` : caméra 85 mm (VUE `face` / `trois-quarts`, MARGE),
  3 lumières de zone, 1920 × 1080, collection « Prise de vue boîtier », objets marqués
  `la_gnaque = boitier` (relançable, ne touche pas au boîtier). **Piège** : EEVEE rend le
  boîtier noir (4 couches de verre empilées : `cd door.028/.029`, `back`, `CD holder`) →
  le script passe en Cycles et crée un monde gris s'il n'y en a pas.
- **Dos (7 décembre)** : `art back.014` = carte en U, matériau `SUBLIE` dehors (dos + 2 tranches),
  `SUBLIME.001` dedans (visible à travers le plateau, à gauche du livret vu de face : la bande
  bleue/rouge). `outils/blender/boitier_dos.py` charge `teaser/JACQUETTE/dos.png` (sinon
  `teaser/travail/photoshop/dos.psd`) et corrige les UV de la tranche côté ouverture (le
  modèle la mappait sur la même bande que la charnière). Images BlendKit **emballées** :
  changer `filepath` ne suffit pas, il faut charger une nouvelle image. Gabarit `dos.psd`
  1800 × 1440 (fait par script) : tranche ouverture x 0-64, dos 82-1721, tranche charnière
  1742-1800, marge 40 px, groupe « Gabarit » à masquer. Vérifié par rendu : dos à l'endroit vu
  de dessous, les deux tranches se lisent de haut en bas, boîtier debout.
  Mise en page « années 90 » posée par script (groupe « Habillage dos ») : Ciel + Étoiles
  copiés de la jaquette, accroche dorée (copie de « Titre A - or », 46 px), 3 cadres
  « Captures (à remplacer) » 460 × 259 à y 265, présentation (Garamond 30), puces, encadré
  « Configuration requise », PC CD-ROM + PEGI + compatibilité + © + faux code-barres, texte
  doré vertical sur les tranches. Copie d'avant : `dos-gabarit-seul.psd`.
  Captures posées (sa demande, prises par Claude) : hall, plan, salle de Garl, 1920 × 1080
  par Edge sans fenêtre (`--headless=new --remote-debugging-port`, script Node qui parle CDP :
  `Page.navigate`, `Runtime.evaluate("ouvrirPlan()")`, `location.hash="garl"`,
  `Page.captureScreenshot`) → `teaser/travail/sources/captures-dos/` (+ Niemar, Vieille Branche).
  Dans le `.psd` : calque « Image (…) » au-dessus de « Cadre », « Bord » 5 px par-dessus.
  Copie d'avant : `dos-sans-captures.psd`.
  **Intérieur** (7 décembre) : ciel + étoiles de la jaquette, `travail/photoshop/interieur.psd`
  → `teaser/JACQUETTE/interieur.png` (1800 × 1440, U → +X, V → +Y vu de dessus), posé par le
  même script (matériau de la grande face +Z). Vérifié par rendu sans livret ni CD.
- **Rond du CD (7 décembre)** : choix « piste 3 » = ciel étoilé imprimé + **argent nu** visible
  (là où le PNG est transparent). `CD.015` : étiquette = matériau `SUBLIME.002` (image emballée
  292 × 300, une pochette punk), anneau de r 11,1 à 58,9 mm, UV **carrés** (U → +X, V → +Y vu de
  dessus), donc image carrée : 1200 × 1200, centre 600, bord du CD 548 px, trou 103 px.
  L'étiquette ne chevauche pas le verre (bords partagés). `teaser/travail/photoshop/cd.psd`
  (par script) : groupe « Encre » (Ciel + Étoiles de la jaquette, à 100 %, masque en anneau
  r 205-539 → argent autour du trou et au bord), calque « Aperçu argent » masqué, groupe
  « Gabarit » (rouge = bords, bleu = marges du texte r 215-520). Export → `teaser/JACQUETTE/cd.png`.
  `outils/blender/boitier_cd.py` : matériau « Rond du CD » = mélange Encre (mate, reflet 0,25) /
  Argent (métal, anisotrope le long des sillons circulaires, couche mince irisée) selon l'alpha ;
  dessous « Face gravée du CD » en argent. Vérifié par rendus : l'argent est un miroir, il sort
  **blanc** face aux grandes lumières de `boitier_camera.py` et **gris sombre** sous un autre angle
  (normal, ça fera l'éclat quand le boîtier tourne).
  **Logo en réserve** (sa demande) : d'abord le logo complet au-dessus du trou (refusé : il le
  voulait **en grand sur tout le disque, sans « LA GNAQUE »**). Maintenant : les **crocs seuls**
  (copie du SVG sans le `<rect>` noir, sans le 1er `<g>` = les lettres, sans les traits `cls-1`,
  `width/height` ×5 pour une ouverture nette), 900 px de large centrés sur le trou, découpés
  dans le **masque** du groupe Encre. **Validé tel quel** : les crocs qui touchent l'anneau
  d'argent du trou (ils s'y fondent) restent ainsi. Export propre fait par script (duplicata
  sans Gabarit ni Aperçu argent) → `teaser/JACQUETTE/cd.png` ; il avait exporté par erreur
  dans `images/musee/hall/` (dernier dossier de l'Exportation rapide), gabarit visible.
  **Éclat de l'argent** : son 1er rendu de face = argent gris mat verdâtre (CD vu pile d'en
  haut, reflète un fond uni ; couche mince 380 nm = vert). Réglé : `IRISE_EPAISSEUR = 0`,
  rugosité 0,30, anisotropie 0,95 (argent brossé le long des sillons : le dégradé des vrais CD)
  + `outils/blender/boitier_studio.py` : World = gris d'avant pour la caméra et le diffus,
  `studio.exr` de Blender **seulement pour les rayons glossy** (Light Path *Is Glossy Ray*),
  **INCLINAISON 90°** (à 0 le CD reflète le plafond sombre du studio ; tourner en Z ne change
  rien vu d'en haut). Réglages FORCE / ROTATION. Le `.blend` enregistré n'a pas l'intérieur
  ciel étoilé (ancienne image BlendKit sous le CD) : `boitier_dos.py` à relancer ;
  le calque du logo reste, masqué, comme forme. `outils/photoshop/cd_logo_reserve.jsx` refait le
  masque (régler W, CY). La défonce Photoshop (fond 0 % + *Knockout*) n'a **pas** marché par
  script. Copie d'avant : `cd-avant-logo.psd`. Reste : les textes du disque.
- **Animation de l'intro (7 décembre)** : `outils/blender/boitier_animation.py` accroche le boîtier
  à 3 Empty (« Pivot intro » = tour autour de Y, « Charnière intro » au centre de `bisagra` =
  couvercle `cd door` + `book` + `hook`, rotation Y négative ; « Axe du CD intro »), clés à
  chaque image, sa « Caméra intro » (boîtier = 50 % de la hauteur, glisse vers la charnière),
  fond transparent + `film_transparent_glass`. Relançable (décroche tout à l'image 1). Vérifié par
  `world_to_camera_view` et un rendu d'essai à 25 % / 4 échantillons (~1 s l'image, 2 min en tout).
- **Retenu (7 décembre) : le logo en MÉTAL « pendentif » sur le ciel du musée** (`MATIERE =
  "metal"`, `FORME = "pendentif"` : crocs + lettres fondus par Remesh voxel + Smooth, vrai métal
  sans émission, environnement « studio » sur l'axe Y, 3 lumières de zone). Montage :
  `teaser/travail/photoshop/jaquette-etoiles.psd`. Autres réglages : `AVEC_CROCS` (lettres
  seules), `VITRINE` / `RETRO` / `DECOR` (socle, 640 px crénelé, mur et sol du musée : essayés,
  éteints). Poussières des lettres jetées sous **5 %** (celle du U fait 2,3 %). Piège Photoshop
  par script : `DocumentFill.BLACK` n'existe pas ; `layer.translate()` laisse 5 étapes
  d'historique ; filtres via `executeAction` sur le calque actif vérifié par son nom. `outils/blender/logo_chrome.py`, dans un fichier
  neuf `travail/blender/logo-chrome.blend` (File > New > General ; il refuse `titre`, `salle-hall`,
  `salle-modele` car il remplace le World). Même chrome à bandes que `titre_chrome.py`, rendu
  1500 × 1050 transparent (en blanc : World neutre gris → blanc, sinon le logo se teinte) ; le ciel (`images/musee/ciel/`) se pose dessous dans Photoshop.
  Rendu validé « propre » par lui le 26 novembre.
- **Habillage de la jaquette (7 décembre)**, par scripts `.jsx` : styles de calque posés par
  `executeAction` (`Lefx` : `GrFl` dégradé, `FrFX` contour, `ebbl` biseau, `DrSh` ombre).
  Il aime le relief « Photoshop 4 » sur les **formes** (pastille), pas sur le texte. Il préfère
  de **vrais logos d'époque** qu'il télécharge (PC CD-ROM, PEGI) à des badges dessinés par Claude.
  Ouvrir un SVG par script : `app.open` puis `resizeImage`. Le PEGI date de 2003 (anachronisme
  accepté) ; le logo SELL d'avant est introuvable en ligne.
- Le logo vectoriel : `E:\Projet_La Gnaque\Vrai logo\Logo Fond Noir SVG.svg` (lu, jamais modifié).
  Premier `<g>` = les lettres « LA GNAQUE » (blanches, invisibles sur `images/logo.png`), la suite =
  l'anneau de 10 formes (des **crocs** : mâchoire), en double (remplissage `cls-2` + trait `cls-1`).
  Tracés = segments `l h v` + quelques `s`, polygones. Lu en Python, sans l'import SVG de Blender.
- **Pièges du SVG** (tous gérés par le script, à reprendre si on réutilise le logo en 3D) :
  contours qui **se croisent** eux-mêmes (36 dans la mâchoire du bas) → Blender fait des trous et
  des triangles fous : découper aux croisements ; formes qui se chevauchent dans une même courbe
  = trou (règle pair-impair) → objets séparés, décalés de 2 mm ; le **trou du Q dépasse** de la
  lettre → le rogner ; **poussières** (trous de quelques points, < 2 % de la lettre) → les jeter.
  Biseau ≤ 0,006 m sinon les pointes aiguës jaillissent jusqu'à 1 m. Pas de Booléen sur une
  courbe (et sur ces maillages très pointus, l'Exact enlève trop). Caméra : construire sa
  rotation avec le « haut » du logo, sinon l'image sort à l'envers.
- Vérifier sans rendre : comparer en Python le remplissage du SVG (règle non-zéro) à la face
  avant (rayons vers le bas avec `BVHTree`) ; dessiner les formes à plat avec numpy dans une
  image du scratchpad pour soi.
- **Essais rejetés** (scripts supprimés le 26 novembre) : hall vu d'en haut, maquette en coupe
  façon *Anything Goes* (« pastiche »), musée en forme de logo avec cimaises, île à la Böcklin
  aux falaises par modificateurs (« immonde »). Leçon : garder le logo comme un **objet**
  (esprit Typestry / Adobe Dimensions), pas comme un lieu ; éviter le « 3D générique ».
- Références regardées : pochettes de *Myst*, *7th Guest*, *Xplora1* (il l'aime beaucoup :
  portrait sur fond vert, petit bandeau titre), etc. Une seule image forte, fond sombre, titre
  en haut. Tableaux du domaine public trouvés sur Commons : Hubert Robert, *Projet pour la
  transformation de la Grande Galerie* (8472 px) et *Vue de la Grande Galerie du Louvre en ruine*,
  Panini, Zoffany. MobyGames bloque le navigateur (anti-robot) : passer par Wikipédia / Commons.

## Images (repères, détails dans `GUIDE.md` section 2)

Rendus de salle : PNG (transparence), alléger en 256 couleurs (*Image > Mode > Couleurs indexées*).
Textures : 256 × 256, *Filtre > Autre > Translation* pour les raccords. Titres : 1400 × 160.
Ciel : 2048 × 1152.
