# La Gnaque — carnet de bord pour Claude

Ce carnet remplace l'historique des discussions précédentes. Il est volontairement court : le
détail est dans les **skills** (`.claude/skills/`), à charger selon le sujet (liste en bas).
État au **24 novembre 2026**.

## Le projet

Site du collectif **La Gnaque** (Toulouse, créé en 2025), « ouvert à toute catégorie d'art » :
Garl, Niemar, Vieille Branche pour l'instant, le collectif va grandir. En ligne : lagnaque.fr
(GitHub `DonGalou/portfolio_lagnaque`, branche `main`, tableau de bord Sveltia CMS dans `/admin`).

**Objectif :** remplacer le site classique, jugé trop basique, par un **musée en point and click**
façon CD-ROM / jeu FMV des années 90 (rendus Blender fixes, zones cliquables), en gardant le site
classique comme « mode classique ».

## L'utilisateur — comment travailler avec lui

- Parle **français**. Novice en web (bases HTML/CSS/JS, 4 ans sans coder). À l'aise sur
  **Photoshop** (interface en français) et **Blender 5.3** (Steam, interface en **anglais**).
  Dans les explications : texte en français, menus Blender en anglais, menus Photoshop en français.
- Clavier **60 % sans pavé numérique** : pas de « Pavé num. » (vue caméra = l'icône caméra).
- Veut avancer **étape par étape**, avec des explications, et des avis **honnêtes**.
- **Ne génère aucune image** : c'est lui qui fait tous les visuels. Des scripts Blender qui
  préparent une scène (géométrie, caméra, matériaux) sont acceptés ; le rendu (F12), c'est lui.
- Rejette ce qui « fait IA » et le rétro trop propre / pastiche. Aime le kitsch sincère des années 90.
- **À chaque fin de discussion** : lui donner un bon titre « JJ/MM · sujet » (skill `carnet`).
- Il surveille sa consommation : lui donner **de soi-même**, en une ligne et au bon moment, des
  conseils pour économiser des tokens (skill `carnet`). Pas à chaque message.

## Sécurité (toujours)

- Il **tient à garder le site classique en sécurité** : ne jamais modifier `main`, ne rien pousser
  sur GitHub sans son accord explicite. Commiter seulement quand il le demande.
- Ne pas modifier les œuvres dans le `/admin` en ligne tant que la branche n'est pas fusionnée.
- `outils/blender/salle_modele.py` **efface toute la scène** : jamais dans une salle aménagée.

## Où on en est

- Branche **`essais/planche-style`**, 36 commits au-dessus de `main` (24 novembre : le son,
  puis moins d'overlay). `main` = site en ligne, intact (tag `site-simple`).
  **Branche poussée sur GitHub le 24 novembre, son et overlay compris** (aperçu Cloudflare
  `essais-planche-style.portfolio-lagnaque.pages.dev` pour les testeurs, `main` intact,
  avec le son).
- **Son du musée** (24 novembre, commité ; skill `musee-son`) : `musee/son.js`, ambiance de
  nuit en boucle, clics, porte qui s'ouvre en entrant / se ferme en sortant **dans le noir**
  puis 4 pas, détails surnaturels, « Son : oui / non » dans le menu. Sons tirés de **Myst / Uru**
  (droits de Cyan) : il veut les garder pour le vrai site ; risque dit une fois, ne pas
  insister. **Les `.mp3` (`sons/musee/`) sont en ligne sur l'aperçu** depuis le 24 novembre (sa
  demande) ; les `.wav` d'origine (`travail/sources/sons/`) restent hors de Git.
- **Moins d'overlay** (24 novembre, commité) : par-dessus la scène, seulement « ◀ Retour »
  et le cartel ; logo, nom du lieu en haut, Mode classique et Son retirés (les deux derniers
  sont dans le menu des fenêtres).
- **Œuvres de Vieille Branche** (22-24 novembre, commité) : vidéos *Festival 2030* et *Grunt
  Festival* (YouTube, rôles au masculin) + **série photo** « Photographies » (11 photos, titre et
  date 2025 provisoires) : champ `photos` dans `projets.json`, mosaïque 3 × 3 paginée dans « Ses
  travaux », diaporama ◀ ▶ (skill `musee-site`). Copies JPG dans `images/projets/vieille-branche-photos/`,
  originaux dans `travail/sources/photos-vieille-branche/` (ignorés par Git, trop lourds).
- **Tableaux du hall** (23 novembre, commité) : vrais cadres photo détourés + peintures du
  domaine public (Goya *El aquelarre*, *La lampe du diable* ; Böcklin *L'Île des morts*), calques
  avec ombre portée, **pas cliquables pour l'instant** (son choix). Montage par script Photoshop,
  détail : skills `musee-site` et `musee-blender`. Prochaine étape : la même idée (vrai cadre ou
  télé) pour les vidéos des salles des membres, l'affichage actuel (écran au mur, YouTube en grand)
  étant jugé moche.
- **Plan du musée fini** (21-22 novembre) : plan d'évacuation absurde (aucune sortie, salles
  libres « ? », légende avec sortie de secours et point de rassemblement), dans sa propre
  fenêtre, salles cliquables, gommette « Vous êtes ici » qui clignote. Code : skill
  `musee-site` ; fichier Photoshop et pilotage de Photoshop par script : skill `musee-blender`.
- **Hall « FMV »** : la salle Blender reste, mais la cabine et le portant 3D sont **désactivés**
  dans `salle_hall.py` ; ce sont des **photos détourées** avec leur ombre (copie du calque passée
  en noir et couchée au sol), en calques séparés posés par le site. Crédits : `travail/sources/hall/credits.txt`
  (cabine = Aladdin Theater, CC BY-SA 3.0, Ebyabe, **à citer dans les mentions** ; portant =
  friperie de Baliuag, Commons, CC0). Astuce Commons : chercher par **catégories**.
- **Hall posé sur le site (21 novembre, commité)** : recadré en **1920 × 1080** (son
  choix : portant coupé à gauche, cabine coupée à droite) → `images/musee/salles/salle-hall.png`
  + `images/musee/hall/salle-hall-cabine.png` et `salle-hall-portant.png`, même cadre. Le `.psd`
  de ce cadrage n'a pas été enregistré : pour le refaire, empiler les 3 PNG dans un 1920 × 1080.
  Halo lumineux au survol, zones et cadrage téléphone : skill `musee-site`.
- **Grain animé** (21 novembre) : codé (`GRAIN_*` en haut de `musee.js`, essai `?grain=0.1`),
  essayé à 0.12 puis 0.05, **il préfère sans** → `GRAIN_FORCE = 0`. Ne pas le reproposer.
  Ambiance : le malaise vient du **surnaturel**, hall clair. Plus aucun `.psd` dans `images/`.
- **Dossier rangé par type** (22 novembre) : `3D/` est devenu `travail/` → `blender/` (`.blend` +
  `textures/`), `photoshop/` (tous les `.psd`), `sources/` (photos d'origine, pictos, inspi, crédits).
  Discussions Claude renommées « JJ/MM · sujet », dans le groupe « La Gnaque » de la barre latérale.
- `MISE-EN-LIGNE.md` : plan **validé** le 17 novembre (Cloudflare Pages confirmé, dépôt public,
  images allégées après le temps 1, testeurs = les 3 membres).

## À faire (dans l'ordre probable)

1. ~~Titres des travaux~~ : faits et commités le 17 novembre (`titre-travaux-<slug>.png`, slug =
   nom en minuscules avec tirets, ex. `vieille-branche`). Reste à les voir dans le musée en local.
2. ~~Visuels de la fenêtre~~ : tuile, puce étoile, bouton fermer et menu de la colonne, faits et
   commités le 17 novembre (détail dans le skill `musee-site`).
3. ~~Données~~ : durées et disciplines faites (Life et GLORIA = Clip), texte des rôles harmonisé
   au genré (« Réalisatrice, cadreuse… ») le 17 novembre. Rôles à faire confirmer par les membres.
   ~~Œuvres de Vieille Branche~~ (24 novembre ; titre de la série photo à confirmer).
4. Pupitre : **photo détourée** comme la cabine (22 novembre) = borne Internet d'aéroport, domaine
   public, `travail/sources/pupitre/` (+ `credits.txt`). **Écran pixellisé gardé tel quel** (il
   aime ce flou « censuré »). Pied coupé par le bas du cadre (pas
   rallongé). Montage dans `travail/photoshop/salle-modele-borne.psd` : borne détourée + balance des
   couleurs + groupe « Ombre borne » (fait par script). **Posée sur le site le 22 novembre** (calque `CALQUES_MODELE`, halo, zone à la main ; skill `musee-site`). Porte gothique (après la balade photo).
5. L'accueil : ~~hall, cabine, portant~~, ~~grain~~ (essayé, sans), ~~guichet~~ (fondu dans « Qui sommes-nous ? » le 23 novembre, fenêtre « Choisir une salle » retirée : le plan la remplace), ~~plan du
   musée~~ (faits les 21-22 novembre). Reste : clic portant = vraie boutique t-shirts (pour
   l'instant un texte « Bientôt »). ~~Tableaux du fond~~ (faits le 23 novembre).
   Puis les salles des membres et la salle d'œuvre : **cadre ou télé pour les vidéos** (à
   proposer étape par étape : écran au mur, puis habillage de la fenêtre vidéo).
6. Son : `fermer.mp3` (fermeture des fenêtres) et ambiances propres aux salles, si envie ;
   les sons Myst sont publiés sur l'aperçu (son choix).
7. Alléger les images (c'est lui qui réexporte) et mettre en ligne : suivre `MISE-EN-LIGNE.md`.

Questions ouvertes : esthétique de la fenêtre du pupitre, tri « Sélection », texte de présentation
(skill `musee-site`).

## Skills et documents

| Skill (`.claude/skills/`) | Quand le charger |
|---|---|
| `musee-blender` | Blender, salles, rendus, zones, textures, titres chromés, Photoshop |
| `musee-site` | code HTML/CSS/JS, données des œuvres et membres, `/admin`, serveur local |
| `musee-son` | son, ambiance, bruits, pas, porte, bouton Son |
| `mise-en-ligne` | commit, fusion, push, publication, poids des images |
| `carnet` | fin d'étape, mise à jour de ce carnet, conseils de consommation |

Pour l'utilisateur : `GUIDE.md` (gestes courants, à tenir à jour), `ORGANISATION.md` (plan du
dossier), `MISE-EN-LIGNE.md` (plan de publication).
