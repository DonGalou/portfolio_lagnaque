# Plan de mise en ligne du musée — La Gnaque

Rédigé le 16 novembre 2026. **Rien n'est fait** : ce plan attend ton accord, étape par étape.
Rien ne sera poussé sur GitHub sans que tu l'aies dit dans la discussion.

---

## Où on en est

- `main` = le site en ligne (lagnaque.fr). Marqué par le tag `site-simple` : on peut toujours y revenir.
- `essais/planche-style` = le musée + les améliorations, **6 commits par-dessus `main`**.
- Bonne nouvelle : `main` n'a pas bougé depuis (ni sur ton ordinateur, ni sur GitHub, vérifié le
  16 novembre). La fusion sera donc une simple **avance rapide** : aucun conflit possible…
  tant que personne ne modifie une œuvre dans le `/admin` en ligne d'ici là.

## La stratégie proposée : en deux temps

**Temps 1 — le musée « en coulisses ».** On met tout en ligne, mais le site classique reste
la page d'accueil. Le musée existe à l'adresse `lagnaque.fr/musee/`, sans lien depuis le site.
Tu l'envoies à Garl, Niemar et Vieille Branche (et à 2-3 amis, sur téléphone surtout) pour
avoir leur avis. Si quelque chose casse, le site classique, lui, continue de marcher.

**Temps 2 — l'ouverture.** Quand le musée est prêt (l'accueil rendu, au moins une salle de
membre), on décide comment on y entre : soit le musée devient la page d'accueil et le site
classique devient le « mode classique », soit une grande porte « Entrer dans le musée » sur
l'accueil classique. À décider à ce moment-là.

Pourquoi ne pas tout faire d'un coup : le musée n'a aujourd'hui que la salle modèle. Le
mettre en vitrine trop tôt, c'est montrer un chantier. Le temps 1 ne coûte rien et ne
risque rien.

---

## Avant le temps 1 : ce qu'il faut régler

### 1. Savoir où est hébergé le site — ✅ presque réglé (17 novembre)
**Réponse probable : Cloudflare Pages** (lagnaque.fr répond via Cloudflare, et le site n'existe
pas sur GitHub Pages). À confirmer sur dash.cloudflare.com > **Workers & Pages**.
Conséquences : un push sur `main` met le site à jour ; un push d'une autre branche crée une
adresse d'aperçu `….pages.dev` (publique) ; le dépôt peut devenir privé **gratuitement**.

Ancienne consigne, pour mémoire :
Le dépôt n'a pas de fichier `CNAME`, donc ce n'est peut-être pas « GitHub Pages » classique.
Sur GitHub : ton dépôt > **Settings** > **Pages**. Trois cas :
- Une adresse `lagnaque.fr` y apparaît → **GitHub Pages**. Chaque `git push` sur `main`
  met le site à jour en 1 à 2 minutes.
- La page dit que Pages est désactivé → le site est ailleurs (Netlify, Vercel, Cloudflare…).
  Cherche dans tes e-mails « lagnaque.fr » à la date de création du site.
- Dis-le-moi : la suite du plan s'adapte (le principe reste le même : un push sur `main`
  = mise à jour).

### 2. Ce qui sera visible de tous — ✅ décidé (17 novembre) : **dépôt public**, tel quel
(vérifié : aucun mot de passe, clé ou coordonnée personnelle dans les fichiers).

Le détail, pour mémoire :
Tout ce qui est dans le dépôt est **publié** (et lisible sur GitHub si le dépôt est public) :
- `3D/` (fichiers `.blend`, `.psd`, textures : ~5 Mo), `outils/`, `essais/` ;
- `CLAUDE.md`, `GUIDE.md`, `ORGANISATION.md`, ce fichier, et les skills (`.claude/skills/`).
  Ils décrivent ta façon de travailler (débutant en web, clavier, consommation de tokens…).
  Rien de secret, mais c'est personnel.

À décider : (a) ça te va, (b) on rend le dépôt **privé** (GitHub Pages en dépôt privé demande
un compte payant ; Netlify/Vercel non), ou (c) on sort les fichiers de travail du site (si
c'est GitHub Pages : un petit fichier `_config.yml` qui les exclut du site — mais ils restent
lisibles sur GitHub si le dépôt est public).

### 3. Alléger les images (le plus important pour les visiteurs)
Aujourd'hui, les images du site pèsent **37 Mo** ; une visite qui passe par toutes les œuvres
en télécharge presque autant. Sur téléphone en 4G,
c'est long. Les repères sont dans `GUIDE.md`, section 2. Par ordre d'effet :

| Image | Aujourd'hui | Objectif |
|---|---|---|
| 14 couvertures d'œuvres (`images/projets/`) | 26 Mo, PNG | JPG 1200 px ~200 Ko → **~3 Mo** |
| `images/membre3.png` | 4,4 Mo | JPG 800 px → ~120 Ko |
| `salle-modele.png` (et les futurs rendus) | 4,9 Mo | 256 couleurs → ~1 Mo |
| `logo.png` | 3508 px de large | 400 px (affiché en 90 px) |

⚠️ Si une couverture change de nom (`.png` → `.jpg`), il faut aussi changer son chemin dans
`data/projets.json` : je le ferai pour toi, dis-moi juste quand les fichiers sont prêts.
C'est **toi** qui réexportes (ce sont tes images) ; les anciennes resteront dans l'historique Git.

### 4. Vérifier une dernière fois en local
Avec `node outils/serveur-local.js` :
- [ ] Site classique : accueil, page de chaque membre, page de 3 œuvres, vidéos YouTube.
- [ ] Musée : accueil, choisir une salle, les 3 salles, tri des travaux, une œuvre, Retour.
- [ ] Sur téléphone (ou le mode téléphone du navigateur) : les deux sites.
- [ ] Les liens « mode classique » du musée tombent sur la bonne page.

---

## Le temps 1, pas à pas (le jour J, ensemble)

1. **Ne rien modifier dans `/admin` en ligne** à partir de ce moment.
2. Vérifier que GitHub n'a pas bougé : `git fetch`, puis comparer `main` et `origin/main`.
   S'ils diffèrent (quelqu'un a modifié une œuvre en ligne), on s'arrête et on regarde.
3. Poser un repère : tag `avant-musee` sur `main` (en plus de `site-simple`).
4. Fusionner : `git switch main`, puis `git merge --ff-only essais/planche-style`.
   (`--ff-only` refuse de faire quoi que ce soit si ce n'est pas une simple avance rapide.)
5. Relancer le serveur local, refaire la liste de l'étape 4 en 5 minutes.
6. **Avec ton accord explicite** : `git push origin main` (et les tags).
7. Attendre 1 à 2 minutes, puis vérifier lagnaque.fr (Ctrl + F5) et lagnaque.fr/musee/.
8. **Tester `/admin` en ligne** (jamais testé avec les nouveaux champs) :
   - la rubrique **Membres** s'affiche, avec Garl, Niemar, Vieille Branche ;
   - ouvrir une œuvre : les champs Disciplines, Durée, Rôles, et le choix « Membre »
     (une liste de noms, pas un champ texte) ;
   - faire une petite modification inoffensive (une durée), enregistrer, vérifier sur le site,
     puis la remettre comme avant.
9. Envoyer le lien du musée aux membres.

### Si quelque chose casse
- **Le site classique ne marche plus** : on annule avec `git revert` (crée un commit qui
  défait la fusion, sans effacer l'historique) puis push. Le site revient à l'état
  `avant-musee` en 2 minutes. On répare ensuite tranquillement sur la branche d'essai.
- **Seul `/admin` coince** (le choix « Membre », par exemple) : le site marche quand même.
  On corrige `admin/config.yml` et on repousse ; en attendant, je modifie les fichiers
  de données directement pour toi.
- On n'utilise **jamais** `git push --force` sur `main`.

---

## Après le temps 1

- Reprendre une habitude simple : travailler sur une branche, fusionner dans `main` quand
  c'est prêt. Le `/admin` peut de nouveau servir normalement (il écrit directement sur `main`).
  Avant chaque nouvelle fusion : `git pull` sur `main` pour récupérer ce que `/admin` a modifié.
- Le temps 2 (ouverture du musée) se décidera quand l'accueil et au moins une salle de membre
  seront rendus.

## Questions pour toi

Toutes réglées le 17 novembre :
1. Hébergement : **Cloudflare Pages** très probablement (à confirmer dans le tableau de bord).
2. Fichiers de travail : **dépôt public**, tel quel.
3. Images : allégées **après** le temps 1 (la section 3 passe donc après la mise en ligne).
4. Testeurs du musée en coulisses : **Garl, Niemar, Vieille Branche**, personne d'autre pour l'instant.
