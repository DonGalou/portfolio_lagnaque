# La Gnaque — carnet de bord pour Claude

Ce carnet remplace l'historique des discussions précédentes. Il est volontairement court : le
détail est dans les **skills** (`.claude/skills/`), à charger selon le sujet (liste en bas).
État au **17 novembre 2026**.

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

- Branche **`essais/planche-style`**, 14 commits au-dessus de `main` (dernier le 17 novembre :
  nouveau hall d'après son croquis + glisser du doigt sur téléphone).
  `main` = site en ligne, intact (tag `site-simple`). Rien n'a jamais été poussé.
- **Hall, virage « FMV » (18-19 novembre)** : la salle Blender reste (immense, vide, tableaux pixel
  déjà peints), mais la cabine et le portant 3D sont **désactivés** dans `salle_hall.py`
  (`AVEC_CABINE`, `AVEC_PORTANT`, `OMBRE_CABINE` = False). Ils deviennent des **photos détourées
  en calques séparés**, posées par le site (déplaçables, d'où la solution pour le téléphone) :
  - **Cabine faite** : photo libre de l'Aladdin Theater (CC BY-SA 3.0, Ebyabe, crédit dans
    `3D/hall/credits.txt`, à citer dans les mentions du site), détourée avec son ombre peinte
    → `images/musee/hall/salle-hall-cabine.png` (2880 × 1080, transparent, à sa place exacte).
    Fond : `3D/hall/hall-vide.png` (rendu sans ombre). Travail : `3D/hall/hall.psd`.
  - **Portant fait (21 novembre)** : portant de friperie de Baliuag (Commons, Judgefloro, CC0,
    `3D/hall/portant.jpg`), en miroir, détouré, ombre = copie du calque passée en noir et couchée
    au sol (même méthode que la cabine) → `images/musee/hall/salle-hall-portant.png`.
    Reste : quelques traces très pâles (≤ 14 %) à gauche du portant, à nettoyer au Lasso.
    Astuce Commons : chercher par **catégories** (ex. « Clothing racks in the Philippines »),
    la recherche par mots-clés est mauvaise.
  - Effets « à l'ancienne » : il avait fait `Site Dur/Vidéo FMV/Garl/BG/BG Garl VF.mp4` avec
    **DP Animation Maker** (fichiers `.asw`) + After Effects. Prévu : grain léger animé ajouté
    **par le site** sur tout l'écran (à tester avec lui : il craint que ça fasse cheap).
  - Ambiance : le malaise vient du **surnaturel**, pas d'une lumière sombre. Hall clair.
- Non commités volontairement (à lui de dire) : `3D/puce.blend` modifié. Les .psd ont été sortis de `images/`
  le 21 novembre (`fermer.psd` → `3D/interface/`, `Cabine.psd` → `3D/hall/`).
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
5. L'accueil : cabine et portant faits en photo. Côté site ensuite : hall en fond, cabine et
   portant en calques par-dessus (qui bougent avec la salle ; vue calée sur la cabine au
   téléphone), grain léger, clic cabine = fenêtre « guichet » (contact, plan = choisir une salle,
   présentation), clic portant = boutique t-shirts. Puis les salles des membres et la salle d'œuvre.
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
