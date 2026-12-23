# La Gnaque — carnet de bord pour Claude

Ce carnet remplace l'historique des discussions précédentes. Il est volontairement court : le
détail est dans les **skills** (`.claude/skills/`), à charger selon le sujet (liste en bas).
État au **20 décembre 2026**.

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

- **Intro CD-ROM** (décidée le 25 novembre) : à l'entrée, un boîtier de CD-ROM 3D qui tourne
  (vidéo pré-rendue) ; au clic il s'ouvre, le CD part dans le lecteur, chargement, puis le hall
  (bouton « Passer », intro à la 1re visite seulement, le clic lance aussi le son). Modèle
  BlendKit « Sublime Cd + Case » ; images de la jaquette dans `E:\Projet_La Gnaque\Site\teaser\sources\`.
  **Jaquette (7 décembre, retenu)** : le **logo en métal « pendentif »** (une pièce fondue aux
  bords ronds, `FORME = "pendentif"`, `MATIERE = "metal"`) **sur le ciel du musée** :
  `teaser/logo-chrome.png` → `teaser/travail/photoshop/jaquette-etoiles.psd` (calques Ciel,
  Étoiles, Logo ; fait par script Photoshop). **Habillage posé le 7 décembre** (groupe
  « Habillage CD-ROM », par script) : titre « THE MUSEUM » doré (Garamond gras, styles de calque ;
  variantes chrome B et C masquées, bande rouge masquée car « infâme »), pastille jaune bombée
  « UN MONDE À EXPLORER ! » (masquée ensuite : « pas très beau »), logo « PC CD-ROM SOFTWARE » et PEGI 3 (téléchargés par lui,
  `teaser/JACQUETTE/`, PEGI avec liseré blanc), « PC Windows 95 · Macintosh » au centre en bas.
  Copie d'avant : `jaquette-etoiles-avant-habillage.psd`. Reste : poussières sous la mâchoire.
  **Jaquette sur le boîtier 3D (7 décembre)** : export `teaser/JACQUETTE/jaquette-etoiles.png`
  (1500 × 1446) à poser sur `book.015` par *Image > Replace*, dans un fichier neuf conseillé
  `teaser/travail/blender/boitier-cd.blend` (le boîtier n'était que dans le cache BlendKit).
  Caméra + 3 lumières par `outils/blender/boitier_camera.py` (passe en **Cycles** : sous EEVEE
  le plastique sort noir). Il trouve ça « très bien » ; capture de sa jaquette posée à venir.
  **Dos du boîtier (7 décembre)** : choix « années 90 » ; `teaser/travail/photoshop/dos.psd`
  mis en page par script, captures prises par Claude (sa demande). **Concept du musée** (dit le
  7 décembre) : un musée qui **était dingue** autrefois, que **le temps a rendu fade et vide** ;
  mais **la pochette date de l'époque où c'était bien : elle vend du rêve** sans ironie (comme
  worlds.com / Worlds Chat en 1995), on découvre le déclin en entrant. Textes du dos **choisis
  par lui, un par un** : accroche « UN MUSÉE ENTIER SUR UN SEUL CD-ROM ! », présentation
  « Imaginez un musée… », 5 puces **sans chiffres** (le nombre d'œuvres, de salles et
  d'artistes va grandir), configuration requise d'époque, vrai EAN-13 (`2 025000 019959`) ; essais : `dos-textes-v1/-v2.psd`.
  **Exporté le 7 décembre** en `teaser/JACQUETTE/dos.png` (1800 × 1440) et posé par lui avec
  `outils/blender/boitier_dos.py` (détails : skill `musee-blender`). Intérieur de la carte (la
  bande bleue/rouge vue de face) = ciel étoilé, `teaser/JACQUETTE/interieur.png`, posé par le
  même script (à relancer). **Rond du CD (7 décembre)** : piste « ciel imprimé + argent nu »
  choisie ; `teaser/travail/photoshop/cd.psd` (1200 × 1200, gabarit, ciel, anneau d'argent) et
  `outils/blender/boitier_cd.py` (encre là où c'est peint, argent irisé là où c'est transparent)
  faits, **crocs du logo en réserve** (non imprimés, argent nu, sans les lettres) en grand autour du trou ; reste les textes du
  disque, choisis par lui, puis l'animation. **Posé sur le boîtier par lui** avec
  `boitier_cd.py` + `boitier_studio.py` (reflets de studio) : argent qui brille enfin.
  **Animation de l'intro (7 décembre, codée, rendu à faire par lui)** : `outils/blender/boitier_animation.py`
  (**48 images/s depuis le 20 décembre** : tour 1-144, ouverture 145-250, CD en boucle 251-346, sortie
  `teaser/travail/blender/rendus/intro-48/` ; l'ancien rendu à 24 mis à la Corbeille le 20 décembre)
  → `outils/intro_videos.ps1` → `images/musee/intro/*.webm/.mp4` → `intro.js` : **sur l'accueil du site
  classique**, le boîtier qui tourne remplace le bouton du musée ; au clic il s'ouvre en grand, puis `musee/` (skill `musee-site`).
  **Rendu par lui et vidéos faites le 7 décembre** (1920, ~1,9 Mo en .webm), testé sur l'accueil : marche. **Commité le 7 décembre.**
  Essais abandonnés le 7 décembre (il en a eu assez, « ça me fane ») : gueule de chien avec le
  musée (Hubert Robert) dans la gorge (`teaser/travail/photoshop/jaquette-chien.psd`, « fait
  photomontage »), vitrine sur socle (réglages `VITRINE`, `RETRO`, `DECOR` du script, éteints).
  Avant : blanc simple, chrome à bandes, hall vu d'en haut, *Anything Goes*, île à la Böcklin.
  Leçon : une image qui mélange photo floue, tableau et rendu 3D fait montage. Détails : skill `musee-blender`.
- **Teaser « économiseur DVD »** (After Effects, 24 novembre) : `teaser/dvd.aep`, logo qui rebondit
  et change de couleur (compos « DVD » 16:9 et « DVD Insta » 9:16). Le **21 décembre** : logo relié à
  `teaser/JACQUETTE/logo-dvd.png` (il avait été déplacé) et, dans « DVD Insta », marges Insta mises à 0
  (`haut`/`bas`, avant 250/340) : le logo touche les 4 bords, coin à 10 s. Export à refaire par lui.
  Astuce : After Effects se pilote par script avec `AfterFX.exe -r fichier.jsx` (instance ouverte).
- **Corrections du 23 décembre** (bilan du site ; **fusionnées dans `main` et poussées** avec son accord) :
  textes provisoires du `/admin` masqués (`TEXTES_PROVISOIRES` dans `donnees.js` ; **les 3 bios et 16
  descriptions restent à écrire par les membres**), description + aperçu de partage (`images/partage.jpg`) et icône
  (`images/icone.png`), page `404.html`, tri « Sélection » réparé puis **retiré** (son choix : pas de projets favorisés ; en ligne le 23 décembre, version `?v=20261224`), indice « glisse » devant la télécommande ;
  version `?v=20261223`. `www.lagnaque.fr` redirige vers `lagnaque.fr` (Cloudflare : CNAME proxysé + règle `http*://www.*` → `https://${2}`, 301), testé.
  Au 23 décembre, aucun enregistrement de membre par le `/admin`. Signalé : `CLAUDE.md` et les `.psd` sont lisibles en ligne.
- **Commité le 7 décembre** : l'entrée en CD-ROM (scripts du boîtier, vidéos, `intro.js`) et la télé
  Komet de la salle d'une œuvre. **Restent hors de Git** (trop lourds pour le dépôt public) :
  `travail/sources/photos-komet/` (205 Mo, ex-« Nouveau dossier »), `hubert-robert-grande-galerie.jpg`
  (26 Mo), `travail/after effects/`, `travail/blender/rendus/`, `télécommande-main.blend` : tous dans le
  `.gitignore` depuis le **rangement du 20 décembre** (restes d'essais mis à la Corbeille ce jour-là).
- Branche **`essais/planche-style`**, 51 commits au-dessus de `main` (dernier `24bb34b`, 18 décembre),
  **tout est poussé sur GitHub** (18 décembre). L'aperçu Cloudflare
  `essais-planche-style.portfolio-lagnaque.pages.dev` (pour les testeurs) a le son, l'entrée en CD-ROM,
  la refonte du classique, le carrousel, la télé avec la télécommande, la boutique (« BIENTÔT ! »).
  **19 décembre : fusionnée dans `main` et poussée, le musée est en ligne** (ancien site : tags `site-simple` / `avant-musee`).
- **`main` = lagnaque.fr, dernier commit `70c0caf` (20 décembre : ombre CSS de la Komet sur le mur,
  `--ombre-tele-*` dans `musee.css`, gardée telle quelle ; version `?v=20261221`), tout est poussé.** Le 20 décembre,
  petites retouches faites directement sur `main` avec son accord (après `git fetch` + avance rapide) :
  texte de l'accueil (`1abfdd3`), écran du lecteur et curseurs d'époque (`cd3421a`, skill `musee-site`).
- **Boutique du portant (18 décembre, commitée `24bb34b` et poussée ; skill `musee-site`)** : clic
  sur le portant = un « site » de merch en plein écran dans une fenêtre d'ordi Windows 98 (_ réduit
  en bouton de barre des tâches, × ferme), d'après **vizn.design/patterns** (motif **Sol Invictus**
  téléchargé à sa demande, colonne blanche, logo noir, « Musée La Gnaque / Boutique du musée »).
  Un t-shirt en **deux couleurs** (noir et blanc / blanc et noir), commande **par mail**, « NOUVEAU ! »
  qui clignote (fixe sur la fiche). **Affiche « BIENTÔT ! »** (`BOUTIQUE_OUVERTE = false`) : les
  t-shirts ne seront peut-être pas prêts au lancement. Reste : ses photos, le vrai nom, le prix.
- **Décidé le 18 décembre** : la Komet garde les **images fixes** (pas d'extraits vidéo) et la
  fenêtre YouTube en grand **reste telle quelle** (« c bien finalement ») : ne pas les reproposer.
- **Refonte du site classique finie le 8 décembre** (commitée et poussée ; skill `musee-site`) :
  titres en Cormorant Garamond italique, texte en Jost, accent beige `#C8B48A` ; noms des cartes
  de l'accueil en Jost 500 majuscules (Cormorant y était « un peu nul ») ; pied de page (mail,
  Instagram, `mentions.html` avec **Garl** responsable de publication, pseudo : vrai nom
  conseillé une fois, ne pas insister) ; page projet aérée avec précédent / suivant.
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
   musée~~ (faits les 21-22 novembre), ~~tableaux du fond~~ (23 novembre), ~~boutique du portant~~
   (18 décembre, en « BIENTÔT ! »). Reste pour la boutique, quand les t-shirts existeront : photos
   des deux couleurs, nom, prix, puis `BOUTIQUE_OUVERTE = true`. Pistes d'époque proposées, non
   choisies : tampon « ÉPUISÉ », tableau des tailles, « Dernière mise à jour », boutique figée à sa
   grande époque (compteur bloqué) comme le concept du musée.
   ~~Fenêtre vidéo de la salle d'œuvre~~ : gardée telle quelle (18 décembre).
6. Intro CD-ROM : ~~jaquette avant~~ (7 décembre, reste à gommer les poussières), ~~rond du CD, dos du boîtier~~,
   ~~animation, rendu et vidéos~~ (7 décembre) ; ~~écran de chargement~~ (20 décembre, en ligne : noir + sablier
   + texte façon BIOS + fondu après l'intro ; **curseurs d'époque** dans tout le musée ; skill `musee-site`).
   ~~Intro plus fluide~~ (20 décembre, ses retours : flash de l'accueil, CD saccadé, coupure) : corrigé,
   rendu refait par lui à 48 images/s, ouverture + 2 tours du CD en une seule vidéo. **Reste : le
   bruit du lecteur de CD-ROM**, à trouver par lui sur Freesound en CC0 → `sons/musee/lecteur-cd.mp3`
   (se branche tout seul, skill `musee-son`). Pistes gardées pour le dos ou le rond : galerie d'Hubert
   Robert (pleine / en ruines, domaine public), portrait façon *Xplora1* sur fond vert.
7. Son : `fermer.mp3` (fermeture des fenêtres) et ambiances propres aux salles, si envie ;
   les sons Myst sont publiés sur l'aperçu (son choix).
8. ~~Tests de l'aperçu par les membres~~ (faits, dit le 19 décembre). ~~Alléger les images~~ (19 décembre,
   **à sa demande c'est Claude qui l'a fait**) : `outils/alleger_images.ps1` (ffmpeg) a passé les 36 images
   de plus de 400 Ko en **WebP** (61 Mo → 6 Mo, aucune différence visible à 100 %), chemins mis à jour
   (`projets.json`, `membres.json`, `musee.js` : rendus des salles en `.webp`). Originaux dans
   `travail/sources/originaux-images/` (hors de Git). **Après un nouvel export (Blender / Photoshop)
   d'une de ces images, relancer le script sur le fichier.**
   ~~Mise en ligne~~ : **le musée est en ligne sur lagnaque.fr depuis le 19 décembre** (son accord :
   « faisons toutes les étapes »). Temps « coulisses » sauté (testeurs déjà passés sur l'aperçu).
   `main` = `46700d8`, avance rapide ; repère `avant-musee` (= ancien site, comme `site-simple`) poussé.
   Retour en arrière : `git revert`, jamais de force. **`/admin` : connexion de l'équipe (20 décembre,
   commitée et poussée `99b83ef`)** par **Sveltia CMS Additions** : Worker Cloudflare
   `https://sveltia-cms-additions.luffy82500.workers.dev` (déployé par lui, dépôt privé à part sur son
   GitHub ; `ADMIN_SECRET` gardé par lui seul, jamais dans un fichier), `auth_type: additions` + `base_url`
   dans `admin/config.yml`, application GitHub créée par l'assistant et installée sur le seul dépôt.
   Comptes **nom + mot de passe, sans GitHub** : lui = `lescrocs` (administrateur), `garl`, `niemar`,
   `vieille-branche` (éditeurs, e-mail laissé vide car le dépôt est public). Gestion : icône engrenage du
   `/admin` > Utilisateurs (aussi Domaines, Journal d'audit). Ancien bouton GitHub (partait chez Netlify)
   et jeton d'accès : abandonnés, jeton supprimé. Reste : voir le **premier vrai enregistrement** d'un
   membre arriver sur lagnaque.fr (il le fait faire **le lundi 21 décembre**). Chaque enregistrement = un commit sur `main`. Désormais : travailler
   sur une branche, `git pull` sur `main` avant chaque fusion (le `/admin` écrit sur `main`).
   Cloudflare garde `style.css` et les `.js` 4 h en cache : depuis le 20 décembre, chaque page les
   appelle avec un numéro de version (`style.css?v=20261220`, aussi `transition.js` dans `index.html`
   et `arrivee.js` dans `membre.js`) ; **à chaque retouche d'un .css ou .js, changer ce numéro partout**
   (même date pour tous, ex. `?v=20261221`).

9. ~~Refonte du site classique~~ (faite le 8 décembre). ~~Carrousel des derniers projets sur
   l'accueil~~ (10 décembre, commité). ~~Texte de présentation de l'accueil~~ (20 décembre, choisi
   par lui, en ligne `1abfdd3`). Reste : disciplines sous les cartes (« on verra plus tard »). Le classique reste **sobre et sans
   rapport avec le musée** (son choix, 10 décembre).
10. ~~Musée, salle d'un membre : télécommande~~ (**finie le 10 décembre, commitée le 14**) :
   la télé Komet se zappe avec une **main 3D qui tient une télécommande façon Magnavox en ronce
   de noyer** (vue subjective, 4 images fixes du pouce), **toujours à l'écran** dans la salle d'un membre (pas de bouton ni de croix, en bas à droite devant le mur, 14 décembre). **14 décembre** : tramage abandonné (jurait avec les photos détourées) ; lumière chaude de la salle (`telecommande_lumiere.py`, rendue) et aspect **vidéo FMV** dans After Effects (flou, Lumetri, bavure, S_JpegDamage ; export `travail/after effects/main 2/main 4_*`). `telecommande_peau.py` écrit, pas encore utilisé. Branchée
   dans `musee.js` (`appuyer()`). Scripts `outils/blender/telecommande_main/_en_main/_prise.py`,
   fichier `travail/blender/télécommande-main.blend`. Détails : skill `musee-blender`.
   **18 décembre (commité, poussé)** : l'image de la télé, jugée « cheap », est **découpée à la forme
   du tube** (lue dans le trou du PNG détouré), ombre du cadre sur le verre, reflet, image floue et
   délavée, lignes douces ; **neige au zapping** (skill `musee-site`).

Questions ouvertes : esthétique de la fenêtre du pupitre, texte de présentation
(skill `musee-site`).

## Skills et documents

| Skill (`.claude/skills/`) | Quand le charger |
|---|---|
| `musee-blender` | Blender, salles, rendus, zones, textures, titres et logo chromés, jaquette du CD-ROM, Photoshop |
| `musee-site` | code HTML/CSS/JS, données des œuvres et membres, `/admin`, serveur local |
| `musee-son` | son, ambiance, bruits, pas, porte, bouton Son |
| `mise-en-ligne` | commit, fusion, push, publication, poids des images |
| `carnet` | fin d'étape, mise à jour de ce carnet, conseils de consommation |
| `grill-me` / `grilling` | quand **il** dit « grill-me sur… » : questions par séries, avec mon avis, avant de rien faire (installé le 8 décembre, de `mattpocock/skills`) |
| `karpathy-guidelines` | en codant : 4 règles de prudence (réfléchir avant, simple, retouches ciblées, vérifier) ; de `forrestchang/andrej-karpathy-skills`, installé le 8 décembre |
| `claude-api` | seulement pour un programme qui appelle Claude par l'API ; installé le 8 décembre (`.agents/skills/`, doublon du skill intégré, sa demande) |
| `frontend-design` | refaire la mise en page, les polices, les couleurs, surtout du **site classique** à améliorer (installé le 8 décembre, d'Anthropic, adapté : ses goûts décident) |

Pour l'utilisateur : `GUIDE.md` (gestes courants, à tenir à jour), `ORGANISATION.md` (plan du
dossier), `MISE-EN-LIGNE.md` (plan de publication).
