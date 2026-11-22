# La Gnaque — carnet de bord pour Claude

Ce carnet remplace l'historique des discussions précédentes. Il est volontairement court : le
détail est dans les **skills** (`.claude/skills/`), à charger selon le sujet (liste en bas).
État au **21 novembre 2026**.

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
- Il surveille sa consommation : lui donner **de soi-même**, en une ligne et au bon moment, des
  conseils pour économiser des tokens (skill `carnet`). Pas à chaque message.

## Sécurité (toujours)

- Il **tient à garder le site classique en sécurité** : ne jamais modifier `main`, ne rien pousser
  sur GitHub sans son accord explicite. Commiter seulement quand il le demande.
- Ne pas modifier les œuvres dans le `/admin` en ligne tant que la branche n'est pas fusionnée.
- `outils/blender/salle_modele.py` **efface toute la scène** : jamais dans une salle aménagée.

## Où on en est

- Branche **`essais/planche-style`**, 16 commits au-dessus de `main` (dernier le 21 novembre : hall posé sur le site ;
  hall FMV, cabine et portant en photos). `main` = site en ligne, intact (tag `site-simple`).
  Rien n'a jamais été poussé.
- **Hall « FMV »** : la salle Blender reste, mais la cabine et le portant 3D sont **désactivés**
  dans `salle_hall.py` ; ce sont des **photos détourées** avec leur ombre (copie du calque passée
  en noir et couchée au sol), en calques séparés posés par le site. Crédits : `3D/hall/credits.txt`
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
- `MISE-EN-LIGNE.md` : plan **validé** le 17 novembre (Cloudflare Pages confirmé, dépôt public,
  images allégées après le temps 1, testeurs = les 3 membres).

## À faire (dans l'ordre probable)

1. ~~Titres des travaux~~ : faits et commités le 17 novembre (`titre-travaux-<slug>.png`, slug =
   nom en minuscules avec tirets, ex. `vieille-branche`). Reste à les voir dans le musée en local.
2. ~~Visuels de la fenêtre~~ : tuile, puce étoile, bouton fermer et menu de la colonne, faits et
   commités le 17 novembre (détail dans le skill `musee-site`).
3. ~~Données~~ : durées et disciplines faites (Life et GLORIA = Clip), texte des rôles harmonisé
   au genré (« Réalisatrice, cadreuse… ») le 17 novembre. Rôles à faire confirmer par les membres.
   Vieille Branche n'a encore aucune œuvre : une vidéo à ajouter, et des photos (question à part :
   comment présenter des photos dans le musée).
4. Pupitre : texture de l'écran (capture de la fenêtre), porte gothique (après la balade photo).
5. L'accueil : ~~hall + cabine + portant sur le site~~ (21 novembre). ~~Grain~~ (essayé, sans). Reste :
   ~~fenêtre « guichet »~~ (21 novembre, `ouvrirGuichet` dans `musee.js` : présentation, plan des
   salles, contact `contact@lagnaque.fr` (Cloudflare Email Routing → Gmail du collectif) +
   Instagram `la_gnaque` + Instagram des membres ; titre chromé `titre-guichet.png` possible.
   Répondre « en tant que » contact@ depuis Gmail : pas encore fait, SPF à compléter si spam),
   **Plan du musée** (décidé le 21 novembre) : il dessine `plan.png` (~1600 × 1200, prévoir des
   salles vides pour les futurs membres) + `plan-zones.png` (chaque pièce en couleur unie, fond
   noir) ; le site lit la couleur sous la souris. Le plan remplace la liste de « Choisir une
   salle » et du guichet (petite liste texte gardée dessous). Outil : Photoshop (calques de forme), il n'a plus Illustrator. Grille 3 × 3 faite
   (cases 533 × 400, Garl / Niemar / VB en haut, Accueil au centre, 5 « Salle libre », Jacquard 24),
   pas encore enregistrée par lui. Style choisi : **plan d'évacuation** (pictos ISO 7010 de Commons).
   21 nov. : calque « Murs » posé par script Photoshop (COM + .jsx), **aucune sortie vers
   l'extérieur, voulu** (absurde), noms de salles en **Arial gras 44 px**, salles libres = « ? » (son choix). Calque « Portes » (arcs, ouvrent vers
   l'extérieur du centre) posé aussi. Fond crème fait (lui). Toile 1600 × 1400 (plan de
   travail agrandi à la main : un script n'y arrive pas) ; groupe « Bandeau » : titre, légende,
   pastille « Vous êtes ici » (aussi dans l'Accueil). Pictos dans `3D/plan/pictos/` (+ credits.txt) :
   E001, F001, F005, E007 (point de rassemblement, à la place de « Vous êtes ici ») posés (Commons bloque vite en 429 : il télécharge lui-même au besoin).
   **« Vous êtes ici » = gommette rouge posée par le site** sur la salle où l'on est, qui
   clignote (calque fixe de l'Accueil masqué dans le PSD, gardé dans la légende). Codée en CSS
   (`.gommette`, cercle rouge « Vous êtes ici »), positions `PLAN_SALLES` dans `musee.js`. Le plan a
   **sa propre fenêtre** `ouvrirPlan()` (menu « Plan du musée », zone Plan du hall, lien dans le
   guichet), gommette sur la salle courante, liste texte dessous, titre `titre-plan.png` possible.
   Image : `images/musee/plan/plan.png` (export brouillon du PSD, à réexporter).
   Flèches vertes (calque « Fleches », 22 nov.) : **boucle** Accueil → Niemar → Garl → à travers
   le mur → salle « ? » → Accueil, puis **masqué** (il préfère sans : absurde plus discret).
   **Salles cliquables (22 nov.)** : pas de `plan-zones.png` (abandonné, son accord) → rectangles
   `PLAN_GRILLE` + `PLAN_SALLES` ([colonne, rangée]) dans `musee.js`, survol jaune-orangé ;
   nouveau membre = son slug sur une case « ? » + son nom dans plan.psd. Plan terminé.
   Clic portant = vraie boutique t-shirts (pour
   l'instant un texte « Bientôt »), tableaux peints dans le fond (encore gris sur le site).
   Puis les salles des membres et la salle d'œuvre.
6. Alléger les images (c'est lui qui réexporte) et mettre en ligne : suivre `MISE-EN-LIGNE.md`.

Questions ouvertes : esthétique de la fenêtre du pupitre, tri « Sélection », texte de présentation
(skill `musee-site`).

## Skills et documents

| Skill (`.claude/skills/`) | Quand le charger |
|---|---|
| `musee-blender` | Blender, salles, rendus, zones, textures, titres chromés, Photoshop |
| `musee-site` | code HTML/CSS/JS, données des œuvres et membres, `/admin`, serveur local |
| `mise-en-ligne` | commit, fusion, push, publication, poids des images |
| `carnet` | fin d'étape, mise à jour de ce carnet, conseils de consommation |

Pour l'utilisateur : `GUIDE.md` (gestes courants, à tenir à jour), `ORGANISATION.md` (plan du
dossier), `MISE-EN-LIGNE.md` (plan de publication).
