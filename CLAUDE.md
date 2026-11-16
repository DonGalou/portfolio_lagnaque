# La Gnaque — carnet de bord pour Claude

Ce carnet remplace l'historique des discussions précédentes. Il est volontairement court : le
détail est dans les **skills** (`.claude/skills/`), à charger selon le sujet (liste en bas).
État au **16 novembre 2026**.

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

- Branche **`essais/planche-style`**, 6 commits au-dessus de `main` (dernier le 16 novembre).
  `main` = site en ligne, intact (tag `site-simple`). Rien n'a jamais été poussé.
- **Pas encore commité** (nuit du 16 novembre) : `outils/blender/salle_hall.py` (script de
  l'accueil, vérifié en ligne de commande, pas encore lancé par lui), `MISE-EN-LIGNE.md` (plan,
  pas encore validé), ce carnet découpé en skills, `GUIDE.md` / `ORGANISATION.md` complétés,
  `.gitignore` (garde les skills dans Git).

## À faire (dans l'ordre probable)

1. **Titres des travaux** (en cours) : rendus « travaux de garl / niemar / vieille branche »
   → `titre-travaux-<slug>.png`, et `titre-travaux.png` (« ses travaux ») en secours. Puis commiter.
2. Visuels de la fenêtre : `tuile.png` (128 × 128, raccord sur les 4 bords), `puce.png` (32 × 32),
   `fermer.png` (64 × 64, facultatif) dans `images/musee/interface/` — puis les brancher en CSS.
3. Compléter les données : disciplines réelles (tout est « Film » par défaut ; certains sont des
   clips), durées, vérifier les rôles.
4. Pupitre : texture de l'écran (capture de la fenêtre), porte gothique (après la balade photo).
5. L'accueil : lancer `salle_hall.py` dans `3D/salle-hall.blend`, l'habiller, le rendre ; puis les
   salles des membres et la salle d'œuvre.
6. Alléger les images (c'est lui qui réexporte) et mettre en ligne : suivre `MISE-EN-LIGNE.md`.

Questions ouvertes : esthétique de la fenêtre du pupitre, tri « Sélection », texte de présentation
(skill `musee-site`) ; hébergement et fichiers publics (`MISE-EN-LIGNE.md`).

## Skills et documents

| Skill (`.claude/skills/`) | Quand le charger |
|---|---|
| `musee-blender` | Blender, salles, rendus, zones, textures, titres chromés, Photoshop |
| `musee-site` | code HTML/CSS/JS, données des œuvres et membres, `/admin`, serveur local |
| `mise-en-ligne` | commit, fusion, push, publication, poids des images |
| `carnet` | fin d'étape, mise à jour de ce carnet, conseils de consommation |

Pour l'utilisateur : `GUIDE.md` (gestes courants, à tenir à jour), `ORGANISATION.md` (plan du
dossier), `MISE-EN-LIGNE.md` (plan de publication).
