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
- `main` = site en ligne (musée compris) ; l'ancien site est marqué par les tags `site-simple` et `avant-musee`.
- `_redirects` (23 décembre) renvoie à l'accueil les visiteurs qui ouvrent un fichier de travail sur
  lagnaque.fr ; y ajouter tout nouveau dossier ou document de travail à la racine.

## Sécurité (audit du 23 décembre 2026)

- `_headers` (Cloudflare Pages) : https obligatoire, pas d'affichage du site dans un autre site, et tout ce qui
  est dans `images/` ne peut exécuter aucun script (SVG piégé envoyé par le `/admin`).
- Liens venant du CMS : toujours `echapper(lienSur(url))` (`donnees.js`), jamais `echapper(url)` seul.
- `admin/index.html` : Sveltia CMS en **version fixe + empreinte** ; il ne se met plus à jour seul. Pour changer
  de version : numéro et empreinte `integrity` ensemble (`openssl dgst -sha384 -binary fichier | openssl base64 -A`),
  puis tester le `/admin`. Regarder de temps en temps les correctifs de sécurité de Sveltia.
- Règle GitHub « Protection main » (Rulesets) : *Restrict deletions* + *Block force pushes*, rien d'autre. Ne pas
  ajouter *Require a pull request* ni *Restrict updates* : risque de bloquer les enregistrements du `/admin`.
- Ne pas écrire dans le dépôt (public) les points faibles encore ouverts.

## Vérifier après un push (24 décembre 2026)

- Pendant la publication, une page peut être nouvelle alors que ses `.css` / `.js` sont encore anciens (ou en 404), et le
  navigateur garde ce mélange jusqu'à 4 h. Attendre que **tous** les fichiers changés soient bons (`curl` avec un
  paramètre au hasard) avant d'ouvrir le site ; sinon Ctrl + F5.

## Plan du site pour Google (23 décembre 2026)

- `functions/sitemap.xml.js` : fonction Cloudflare Pages (la première du site), lancée à chaque demande de
  `/sitemap.xml` ; lit `data/*.json`, donc suit le `/admin`. Boutique listée seulement si `"ouverte": true`.
- Sa fonction `slug` est une copie de celle de `donnees.js` : changer les deux ensemble. Nouvelle page du site
  classique : l'ajouter à `pages`.
- Le serveur local ne lance pas les fonctions : vérifier en ligne. `_headers` ne s'applique pas à leurs réponses.

## Aperçu de partage par projet (27 décembre 2026)

- `functions/projet.js` : écrit titre, description et image du projet dans `projet.html` avant l'envoi (WhatsApp ne lance pas
  le JavaScript) ; suit le `/admin`. En cas de souci, la page part telle quelle. Reprend `slug` de `sitemap.xml.js`.
- Outils communs dans `functions/_page.js` : il répète les consignes de sécurité de `_headers` et les textes d'attente de `donnees.js`,
  à changer ensemble.
- Images en WebP : si une appli ne montre pas l'image, prévoir une copie en JPG. WhatsApp garde un ancien aperçu en mémoire.
- Le musée (`/musee/#garl`) garde l'aperçu général : ce qui suit le `#` n'arrive jamais au serveur.

## Référencement Google (27 décembre 2026)

- `functions/membre.js` et `projet.js` écrivent aussi titre, description, grand titre et **adresse officielle** (`canonical`) dans la page ;
  la même adresse que dans le plan du site : changer les deux ensemble. Un projet s'ouvre à plusieurs adresses (`membre=`), une seule compte.
- Pages fixes (accueil, musée, boutique, mentions) : `canonical` écrit à la main. Accueil : titre « La Gnaque, collectif d'artistes à
  Toulouse » et carte d'identité (`ld+json`), à compléter si le collectif ouvre d'autres réseaux.
- **Search Console** : propriété `lagnaque.fr` validée, sitemap envoyé et lu le 27 décembre (« Opération effectuée », 24 pages). « 0 vidéos
  découvertes » est normal (aucune vidéo déclarée dans le sitemap). Rien à renvoyer quand un projet s'ajoute.
- **Aperçu WhatsApp** : `lagnaque.fr` tapé seul est parti sans aperçu ; avec `https://` collé et quelques secondes d'attente avant l'envoi,
  il s'affiche. Le site répondait bien dans les deux cas.
- Une adresse de projet ou de membre qui n'existe pas répond 200 avec le titre « La Gnaque » (vu le 27 décembre, pas corrigé, sans gravité).
- Ce qui manque surtout : de vrais textes, et des liens vers lagnaque.fr (bios Instagram, descriptions YouTube).

## État

**19 décembre 2026 : le musée est en ligne.** `essais/planche-style` fusionnée dans `main` par
avance rapide (`46700d8`) et poussée ; tag `avant-musee` posé et poussé. Les règles ci-dessus
restent vraies (rien sur `main` sans son accord). `/admin` en ligne : depuis le 20 décembre,
connexion par Sveltia CMS Additions (comptes des membres sans GitHub, voir `CLAUDE.md`). Les
membres enregistrent directement sur `main` : toujours `git fetch` + `git merge --ff-only origin/main`
avant de travailler, et avant tout push. Ce qui suit est l'historique d'avant la fusion.

- Branche de travail **`essais/planche-style`** : 44 commits au-dessus de `main` (dernier
  `3bdc672`, le 8 décembre 2026). **Poussée sur GitHub le 8 décembre** pour l'aperçu Cloudflare
  (testeurs = les 3 membres, sans `/admin`) ; `main` jamais poussé. Le 16 novembre, `main` local = `origin/main` = point de départ de la branche : la fusion
  serait une avance rapide (`git merge --ff-only`).
- Hébergement de lagnaque.fr : **Cloudflare Pages, confirmé le 17 novembre** — projet
  `portfolio-lagnaque` (`portfolio-lagnaque.pages.dev` + lagnaque.fr), relié au dépôt GitHub.
  Conséquences : push sur `main` = déploiement ; **tout push d'une autre branche
  crée un aperçu public** (ex. `essais-planche-style.portfolio-lagnaque.pages.dev`) ;
  le dépôt peut passer en privé gratuitement.
- Décision du 17 novembre : le dépôt **reste public**, fichiers de travail compris (carnet,
  skills, `travail/`). Ne jamais y écrire de mot de passe, clé, e-mail ou téléphone.
- `gh` (GitHub CLI) n'est pas installé.

## Attention `/admin` (historique d'avant le 19 décembre)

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

## Poids des images

**Fait le 19 décembre, à sa demande** : `outils/alleger_images.ps1` (WebP par ffmpeg ; taille
d'origine pour `images/musee/`, 1600 px les couvertures, 1920 les photos, 1200 le reste) ;
61 Mo → 6 Mo. Originaux dans `travail/sources/originaux-images/` (ignoré par Git). Les images
de moins de 400 Ko sont restées en PNG. Une image ajoutée par le `/admin` arrive en PNG/JPG :
la passer au script si elle est lourde, puis changer son chemin dans `data/projets.json`.

### Ancien bilan (16 novembre)

Images du site : 37 Mo. Couvertures d'œuvres 26 Mo (PNG de 1000 à 2500 px, 0,5 à 4,3 Mo chacune),
`salle-modele.png` 4,9 Mo, `membre3.png` 4,4 Mo, `logo.png` 3508 px de large pour un affichage à
90 px. Ce sont **ses** images : lui proposer de les réexporter (repères dans `GUIDE.md`, section 2),
ne pas les modifier soi-même. Si une extension change (`.png` → `.jpg`), mettre à jour les chemins
dans `data/projets.json` / `data/membres.json` pour lui.
