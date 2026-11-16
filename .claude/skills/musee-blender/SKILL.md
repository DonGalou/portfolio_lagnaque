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
  (poignées, serrures, sculptures : il doit aller les prendre, liste dans `3D/photos/liste-photos.txt`).
  Les sculptures se peignent dans la texture « Porte », pas en géométrie.
- **Titres chromés** (titres de la fenêtre du pupitre) : `3D/titre.blend` + `outils/blender/titre_chrome.py`,
  police **Snasm Lt It**, minuscules, perspective légère, côtés assombris. 1400 × 160, PNG transparent.

## Une salle = un nom partout

`3D/salle-x.blend` → `images/musee/salles/salle-x.png` → `data/musee/zones-salle-x.json`.
Scènes : `salle-hall` (accueil), `salle-<slug du membre>` (ex. `salle-vieille-branche`),
`salle-oeuvre`. Rendu ou zones absents → le site utilise la salle modèle (`salle-modele`).

## Les scripts (`outils/blender/`)

- `salle_modele.py` construit la salle modèle (réglages en tête : VUE, AMBIANCE, TUILE_SOL /
  TUILE_MURS, pupitre…). **Il efface tous les objets de la scène** : ne jamais le relancer dans
  une salle aménagée à la main.
- `salle_hall.py` (écrit le 16 novembre, **pas encore lancé par l'utilisateur**) transforme une
  copie de la salle modèle (`3D/salle-hall.blend`) en accueil : pièce 6 × 6 × 4 m, caméra
  inchangée, banque d'accueil (zone `Accueil`) avec sonnette et ordinateur beige vu de dos,
  logo (`images/logo.png` chargé tout seul) au fond, panneau du plan (zone `Plan`), stèle avec
  plaque en laiton (zone `Presentation`), potelets à cordons rouges, deux plantes. Pupitre et
  écran rangés dans « Rangé (hors rendu) » (réglages `GARDER_PUPITRE`, `ECRAN`). Refuse de
  tourner dans `salle-modele.blend` ; n'efface que ses objets (propriété `la_gnaque = "salle_hall"`) ;
  matériaux réutilisés par nom. Vérifié en ligne de commande : tout dans le cadre central, zones
  Accueil ≈ 37-62 % en x, Plan ≈ 24-37 %, Presentation ≈ 65-73 %.
- `mesurer_zones.py` mesure les objets de la collection « Zones cliquables » et écrit
  `data/musee/zones-<nom du .blend>.json` (le .blend doit être dans `3D/`). Ne modifie pas la scène.
- `titre_chrome.py` recadre et habille le titre de `3D/titre.blend`.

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
`3D/`, `images/` à côté si le script les cherche. Plusieurs `--python` s'enchaînent (ex. script
puis `bpy.ops.wm.save_mainfile()` puis `mesurer_zones.py`). Pour contrôler un cadrage sans image :
`world_to_camera_view` sur les `bound_box` (attention : la boîte d'une courbe peut être fausse,
convertir en maillage). Pas de Python installé sur la machine en dehors de Blender.

## Pièges déjà rencontrés

- Blender garde l'ancienne version d'un script ouvert : **Alt + R** pour recharger.
- L'utilisateur oublie parfois **Ctrl + S** après un rendu.
- Blender 5 branche un gris 0,5 sur le fond du World (`salle_modele.py` le débranche).
- `mat.use_nodes` n'est nécessaire qu'avant Blender 5.
- Photoshop FR : le mode « Écran » s'appelle **Superposition**.

## Images (repères, détails dans `GUIDE.md` section 2)

Rendus de salle : PNG (transparence), alléger en 256 couleurs (*Image > Mode > Couleurs indexées*).
Textures : 256 × 256, *Filtre > Autre > Translation* pour les raccords. Titres : 1400 × 160.
Ciel : 2048 × 1152.
