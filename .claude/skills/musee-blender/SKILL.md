---
name: musee-blender
description: Scènes Blender du musée La Gnaque — salles (salle_modele.py, salle_hall.py), zones cliquables (mesurer_zones.py), titres chromés (titre_chrome.py), rendus, textures, pupitre, ambiance, vérification de Blender en ligne de commande et pièges Blender/Photoshop. À charger dès qu'on parle de Blender, d'une salle, d'un rendu, d'une texture, d'un titre chromé ou d'une image à préparer dans Photoshop.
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

## Images (repères, détails dans `GUIDE.md` section 2)

Rendus de salle : PNG (transparence), alléger en 256 couleurs (*Image > Mode > Couleurs indexées*).
Textures : 256 × 256, *Filtre > Autre > Translation* pour les raccords. Titres : 1400 × 160.
Ciel : 2048 × 1152.
