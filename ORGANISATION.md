# Organisation du dossier — La Gnaque

## Le site classique — ne pas déplacer

| Fichier / dossier | Rôle |
|---|---|
| `index.html`, `membre.html`, `projet.html`, `mentions.html` | les pages du site (accueil, membre, projet, mentions légales et crédits) |
| `style.css`, `*.js` à la racine | l'apparence et le fonctionnement du site |
| `data/membres.json` | les membres (modifiés depuis `/admin`) |
| `data/projets.json` | les œuvres (modifiées depuis `/admin`) |
| `admin/` | le tableau de bord pour ajouter des membres et des œuvres |
| `accueil.js` | l'ouverture de l'accueil (coup de mâchoire) et le logo en caractères derrière la page |
| `noms-logo.js`, `noms-formes.js` | le nom des membres dans le logo de l'accueil (formes fabriquées par `outils/noms_logo.ps1`) |
| `vague.js` | les lettres qui avalent l'écran, de l'accueil à la page d'un membre |
| `fond.js` | le fond en petites lettres des pages membre, projet et boutique |
| `photos.js` | sur téléphone, les photos écrites en lettres qui deviennent de vraies photos |
| `images/` | logo, photos des membres, `projets/` (couvertures des œuvres) |

## Le musée

| Fichier / dossier | Rôle |
|---|---|
| `musee/` | la page du musée (`index.html`, `musee.css`, `musee.js`, et `son.js` : le son, réglages en haut) |
| `sons/musee/` | les sons du musée en `.mp3` (ambiance, clics, porte, pas…) |
| `images/musee/salles/` | les rendus Blender des salles (`salle-modele.png`, `salle-hall.png`…) |
| `images/musee/ciel/` | les calques du ciel (`ciel-fond.png`, `ciel-etoiles.png`…) |
| `images/musee/interface/` | les visuels de la fenêtre du pupitre (titres, tuile, icônes) |
| `images/musee/boutique/` | la boutique du portant : motif du fond (`motif.jpg`), logo noir, photos des t-shirts |
| `images/musee/hall/` | les calques posés sur les salles : cabine, portant, tableaux du hall, borne de la salle modèle |
| `images/musee/tableaux/` | les tableaux du hall en grand (pour le jour où ils seront cliquables) |
| `images/musee/plan/` | le plan du musée affiché par le site (`plan.png`, export de `travail/photoshop/plan.psd`) |
| `data/musee/` | les zones cliquables de chaque salle (`zones-<salle>.json`, créés par Blender) |

**Règle des noms :** une salle = un même nom partout.
`travail/blender/salle-hall.blend` → `images/musee/salles/salle-hall.png` → `data/musee/zones-salle-hall.json`

## Les fichiers de travail (pas publiés sur le site)

| Dossier | Contenu |
|---|---|
| `travail/blender/` | les scènes Blender (`.blend`) : salles, titre, puce |
| `travail/blender/textures/` | les textures des salles (`.png`), **toujours à côté des `.blend`** (sinon Blender ne les trouve plus) |
| `travail/blender/textures/sources/` | les images d'origine (ambientCG) ; `telechargements/` = archives complètes, hors Git |
| `travail/photoshop/` | tous les fichiers Photoshop (`.psd`) : ciel, hall, cabine, plan, fermer, petite case, bois, murs ; et `puce-grande.png` (grande étoile avant réduction) |
| `travail/sources/boutique/` | tuile d'origine du motif Sol Invictus (vizn.design, hors de Git) et ses crédits |
| `travail/sources/hall/` | photos d'origine du hall (cabine, portant, hall vide) et leurs crédits (`credits.txt`) |
| `travail/sources/tableaux/` | les peintures et les cadres d'origine des tableaux du hall, et leurs crédits (`credits.txt`) |
| `travail/sources/plan/pictos/` | les pictos ISO 7010 du plan et leurs crédits |
| `travail/sources/sons/` | les sons d'origine (`.wav`), hors Git |
| `travail/sources/curseurs/` | d'où viennent les souris du musée (`credits.txt`), la main d'origine (SVG, Commons CC0) et son aperçu agrandi |
| `travail/sources/inspi/` | croquis et images d'inspiration (hall, fenêtre) |
| `travail/sources/photos/` | tes photos de balade et la liste à photographier |
| `outils/blender/` | les scripts Blender (`salle_modele.py`, `salle_hall.py`, `mesurer_zones.py`, `titre_chrome.py`, `puce_etoile.py`) |
| `outils/photoshop/` | les scripts Photoshop (`tableaux_hall.jsx` : détoure et rallonge les cadres, pose les peintures sur le hall) |
| `outils/serveur-local.js` | pour voir le site sur ton ordinateur : `node outils/serveur-local.js` |
| `essais/` | les anciennes pages d'essai (planche de style, squelette, choix des polices), pas liées au site |
| `_redirects` | réglage de Cloudflare : empêche d'ouvrir les fichiers de travail sur lagnaque.fr |
| `functions/sitemap.xml.js` | Cloudflare fabrique avec lui le plan du site pour Google (`lagnaque.fr/sitemap.xml`), d'après `data/` : rien à mettre à jour |
| `robots.txt` | indique à Google où est ce plan |

## À côté du dossier du site (sur ton ordinateur seulement)

| Dossier | Contenu |
|---|---|
| `..\teaser\` | le CD-ROM (boîtier Blender, jaquette, dos, rond) et les teasers After Effects |
| `..\teaser\JACQUETTE\` | les images exportées ; `dvd.aep` s'en sert : ne pas renommer |
| `..\Site Dur\` | les premiers essais (vidéos FMV, Premiere, masques) |

## Pour voir le musée sur ton ordinateur

Dans le dossier du site : `node outils/serveur-local.js`, puis ouvre <http://localhost:5500/musee/>.
