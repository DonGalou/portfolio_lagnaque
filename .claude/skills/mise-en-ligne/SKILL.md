---
name: mise-en-ligne
description: Git, branches et mise en ligne du site La Gnaque — commits, fusion dans main, push vers GitHub, retour en arrière, /admin en ligne, poids des images avant publication. À charger avant tout commit, fusion, push ou tag, et dès qu'on parle de mettre le musée en ligne, de lagnaque.fr, de /admin en ligne ou d'alléger les images.
---

# Git et mise en ligne

## Règles (absolues)

- Ne **jamais** modifier `main` ni rien pousser sur GitHub sans l'accord **explicite** de
  l'utilisateur dans la discussion, pour cette action-là. Jamais de `push --force` sur `main`.
- Commiter seulement quand il le demande. Il sait ce qu'est un commit (point de sauvegarde
  local) et la différence avec « pousser » (mise en ligne) ; rappeler en une phrase ce que fait
  la commande avant de la proposer.
- `main` = site en ligne, intact, marqué par le tag `site-simple`.

## État

- Branche de travail **`essais/planche-style`** : 7 commits au-dessus de `main` (dernier le
  16 novembre 2026 : script de l'accueil, plan de mise en ligne, carnet en skills). Rien n'a jamais été
  poussé. Le 16 novembre, `main` local = `origin/main` = point de départ de la branche : la fusion
  serait une avance rapide (`git merge --ff-only`).
- Hébergement de lagnaque.fr : **très probablement Cloudflare Pages** (vérifié le 17 novembre :
  DNS et en-têtes Cloudflare, en-têtes typiques de Pages, `dongalou.github.io/portfolio_lagnaque`
  en 404 donc pas GitHub Pages). Reste à confirmer par lui dans dash.cloudflare.com
  (Workers & Pages). Conséquences : push sur `main` = déploiement ; **tout push d'une autre branche
  crée un aperçu public** `<branche>.<projet>.pages.dev` (utile pour tester, mais public) ;
  le dépôt peut passer en privé gratuitement.
- Décision du 17 novembre : le dépôt **reste public**, fichiers de travail compris (carnet,
  skills, `3D/`). Ne jamais y écrire de mot de passe, clé, e-mail ou téléphone.
- `gh` (GitHub CLI) n'est pas installé.

## Attention `/admin`

Les nouveaux champs (disciplines, durée, rôles, rubrique Membres) ne sont pas en ligne. Tant que
la branche n'est pas fusionnée, éviter de modifier les œuvres dans le `/admin` en ligne : il écrit
sur `main` et créerait un conflit avec la conversion des données. Après la fusion, `git pull` sur
`main` avant toute nouvelle fusion (le `/admin` y écrit directement).

## Le plan

Tout est dans `MISE-EN-LIGNE.md` (**validé le 17 novembre**) : temps 1 = musée en ligne
« en coulisses » à `/musee/` sans lien depuis le site classique, testé par Garl, Niemar et
Vieille Branche seulement ; temps 2 = ouverture (musée en page d'accueil ou porte depuis l'accueil
classique). Avant le temps 1 : vérification locale. Images allégées **après** le temps 1 (son
choix). Retour en arrière = `git revert`, jamais de force.

## Poids des images (bilan du 16 novembre)

Images du site : 37 Mo. Couvertures d'œuvres 26 Mo (PNG de 1000 à 2500 px, 0,5 à 4,3 Mo chacune),
`salle-modele.png` 4,9 Mo, `membre3.png` 4,4 Mo, `logo.png` 3508 px de large pour un affichage à
90 px. Ce sont **ses** images : lui proposer de les réexporter (repères dans `GUIDE.md`, section 2),
ne pas les modifier soi-même. Si une extension change (`.png` → `.jpg`), mettre à jour les chemins
dans `data/projets.json` / `data/membres.json` pour lui.
