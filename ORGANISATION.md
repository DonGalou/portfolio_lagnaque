# Organisation du dossier — La Gnaque

## Le site classique (en ligne aujourd'hui) — ne pas déplacer

| Fichier / dossier | Rôle |
|---|---|
| `index.html`, `membre.html`, `projet.html` | les pages du site |
| `style.css`, `*.js` à la racine | l'apparence et le fonctionnement du site |
| `data/membres.json` | les membres (modifiés depuis `/admin`) |
| `data/projets.json` | les œuvres (modifiées depuis `/admin`) |
| `admin/` | le tableau de bord pour ajouter des membres et des œuvres |
| `images/` | logo, photos des membres, `projets/` (couvertures des œuvres) |

## Le musée

| Fichier / dossier | Rôle |
|---|---|
| `musee/` | la page du musée (`index.html`, `musee.css`, `musee.js`) |
| `images/musee/salles/` | les rendus Blender des salles (`salle-modele.png`, `salle-hall.png`…) |
| `images/musee/ciel/` | les calques du ciel (`ciel-fond.png`, `ciel-etoiles.png`…) |
| `images/musee/interface/` | les visuels de la fenêtre du pupitre (titres, tuile, icônes) |
| `images/musee/plan/` | le plan du musée affiché par le site (`plan.png`, export de `3D/plan/plan.psd`) |
| `data/musee/` | les zones cliquables de chaque salle (`zones-<salle>.json`, créés par Blender) |

**Règle des noms :** une salle = un même nom partout.
`3D/salle-hall.blend` → `images/musee/salles/salle-hall.png` → `data/musee/zones-salle-hall.json`

## Les fichiers de travail (pas publiés sur le site)

| Dossier | Contenu |
|---|---|
| `3D/` | les scènes Blender (`.blend`) |
| `3D/textures/` | les textures des salles (`.png`) et leurs fichiers Photoshop (`.psd`) |
| `3D/textures/sources/` | les images d'origine (ambientCG) ; `telechargements/` = archives complètes, hors Git |
| `3D/ciel/` | le fichier Photoshop du ciel |
| `3D/interface/` | les fichiers de travail des visuels de la fenêtre (`.psd`, grande étoile avant réduction) |
| `3D/photos/` | tes photos de balade et la liste à photographier |
| `3D/hall/` | le montage FMV du hall : photos de la cabine et du portant, `.psd`, crédits des images libres (`credits.txt`) |
| `3D/plan/` | le plan du musée (plan d'évacuation) : `plan.psd` et les pictos ISO 7010 avec leurs crédits (`pictos/`) |
| `outils/blender/` | les scripts Blender (`salle_modele.py`, `salle_hall.py`, `mesurer_zones.py`, `titre_chrome.py`, `puce_etoile.py`) |
| `outils/serveur-local.js` | pour voir le site sur ton ordinateur : `node outils/serveur-local.js` |
| `essais/` | les anciennes pages d'essai (planche de style, squelette) |

## Pour voir le musée sur ton ordinateur

Dans le dossier du site : `node outils/serveur-local.js`, puis ouvre <http://localhost:5500/musee/>.
