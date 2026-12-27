---
name: musee-site
description: Code et données du site La Gnaque — musée en point and click (musee/index.html, musee.css, musee.js), site classique, parcours et navigation, fenêtre du pupitre et tri des œuvres, données (data/membres.json, data/projets.json, disciplines, rôles, durées), tableau de bord /admin (Sveltia CMS), serveur local. À charger pour toute modification de HTML/CSS/JS, des données des œuvres ou des membres, ou de admin/config.yml.
---

# Le site et le musée côté code

## Décisions (ne pas remettre en cause sans raison)

- **Parcours :** Accueil (`musee/`) → plan du musée (« Choisir une salle » retirée le 23 novembre : le plan la remplace) → salle du membre (`#garl`)
  → pupitre « Ses travaux » → salle de l'œuvre (`#garl/night-fever`) : image sur l'écran du mur,
  vidéo YouTube en grand au clic (pas de YouTube incrusté dans le décor, il n'aimait pas).
- **Téléphone** : un seul rendu par salle, pas de 2e rendu « bigo ». Depuis le 24 décembre : voir « Musée sur téléphone »
  plus bas. Le glisser du doigt (`--decalage`, 17 novembre) ne sert plus que sur tablette.
- Une œuvre à plusieurs membres apparaît chez chacun ; une seule salle d'œuvre ; Retour se
  souvient d'où l'on vient ; noms de l'équipe cliquables sur le cartel.
- Le site classique reste disponible comme « mode classique » (entrée du menu des fenêtres).
- **Le moins possible par-dessus la scène** (24 novembre, son choix) : la barre n'a plus que
  « ◀ Retour » (hors du hall). Logo retiré ; nom du lieu gardé seulement pour les lecteurs
  d'écran (`.barre-lieu` invisible) : c'est le **cartel** (`#plaque`) qui le montre ; Mode
  classique (`lienClassique`) et « Son : oui / non » sont dans `MENU`.
- **Fenêtre du pupitre** inspirée d'une page perso « gallery » (capture : `travail/sources/inspi/inspi-fenetre.jpg`) :
  fond noir, colonne et bandeau du haut en pavés violet-gris biseautés (tuile), puces = smiley
  jaune-vert dans un petit bouton gris biseauté, liens vert fluo gras italique avec un « écho »
  sombre décalé derrière, vignettes à fin cadre bleu en grille de 3, titres chromés en image.
  Fait le 17 novembre : tuile sur TOUTE la fenêtre, panneau noir posé dessus 32 px plus bas
  (colonne transparente), police Arial gras italique, écho des liens en `text-shadow`, cadres
  `#3434ff` 1 px. Pas d'écho sur les petites lignes grises des vignettes (illisible). Depuis le 24 novembre,
  l'écho est **seulement dans la colonne de gauche** (son choix) : pas sur les liens du panneau noir.
  **Menu** en haut de la colonne, dans toutes les fenêtres du pupitre (`MENU` dans `musee.js`) :
  Accueil, Plan du musée, Qui sommes-nous ?, Mode classique ; l'entrée de la fenêtre ouverte
  est en blanc. La colonne est donc toujours visible (160 px ; essai du 23 novembre à 192 px + contour noir : il préfère l'écho d'origine, plus proche de l'inspi) ; les filtres (`#filtres`) dessous, si besoin.
  Puces : étoile chromée `puce.png` 48 × 48 affichée en 24 (`outils/blender/puce_etoile.py`).
- **Tri des œuvres** dans la colonne de la fenêtre « Ses travaux » : menus déroulants Trier
  (récents / anciens / longs / courts) et Rôle, liste Discipline (visible dès 2 disciplines).
- Disciplines : Film, Clip, Photo, Musique, Sculpture, Habits, Peinture, Graff, Écriture, Performance,
  Site web, Affiche, Modèle 3D. Rôles : Réalisation, Cadrage, Montage, Étalonnage, Son, Musique,
  Jeu, Stylisme, Photographie, Écriture, Graphisme, Développement web, Modélisation 3D.

## Comment ça marche

- Le musée : `musee/index.html`, `musee.css`, `musee.js` (en tête de `musee.js` : noms de fichiers,
  textes, zones de secours). Il lit `donnees.js`, `data/membres.json`, `data/projets.json`.
- Chaque lieu a une scène (`salle-hall`, `salle-<slug>`, `salle-oeuvre`) qui donne son rendu
  (`images/musee/salles/<scène>.png`) et ses zones (`data/musee/zones-<scène>.json`) ; si le rendu
  manque, la salle modèle et ses zones sont utilisées. Les zones sont faites dans Blender
  (skill `musee-blender`). Accueil : zones `Accueil`, `Pupitre`, `Plan` (le plan du musée),
  `Presentation` (texte `TEXTE_PRESENTATION`), `Ecran` (œuvre `TITRE_OEUVRE_ACCUEIL`).
  Une zone n'apparaît que si le lieu a une action pour elle.
- **Calques** (21 novembre) : un lieu peut avoir `calques: [{ fichier, zone }]`, des PNG de la
  même taille que le rendu, posés par-dessus dans `#calques` (ils bougent avec la salle). Accueil :
  `CALQUES_HALL` (portant → zone `Boutique`, cabine → zone `Accueil`), tous en **1920 × 1080**.
  Au survol ou au focus d'une zone, la copie `img.halo` du calque s'allume : **halo** de lumière
  chaude, filtre SVG `#halo` dans `index.html`, qui ne garde que les pixels opaques (l'ombre au
  sol, semi-transparente, ne brille pas ; un simple `drop-shadow` la faisait briller). Il l'a
  validé (« c parfait »). Les calques ne s'affichent que sur le rendu propre du lieu.
- **Zones du hall écrites à la main** (`data/musee/zones-salle-hall.json`, d'après les contours
  opaques des PNG) : `mesurer_zones.py` dans Blender les **écraserait** (et la salle Blender est
  en 2880 de large) ; recalculer d'après les PNG si un calque change. `Boutique` ouvre la
  boutique (`ouvrirBoutique`, voir plus bas), `Accueil` (la cabine) ouvre « Qui sommes-nous ? » (sans mot au survol, `muette`, sa demande du 27 décembre), `Plan` ouvre le plan.
- **Tableaux du hall** (23 novembre) : vrais cadres photo (Rijksmuseum CC0 + Empty-frame) et
  peintures du domaine public (Goya : *El aquelarre*, *La lampe du diable* ; Böcklin : *L'Île des
  morts*), crédits dans `travail/sources/tableaux/credits.txt`. Montage
  `travail/photoshop/hall-tableaux.psd` (groupes cadre + peinture en objets dynamiques, ombre
  portée en style de calque), fait par `outils/photoshop/tableaux_hall.jsx`. Calques
  `salle-hall-tableau-1/2/3.png` (1 = sabbat, **2 = lampe, 3 = île**), zones `Tableau1/2/3` écrites
  à la main dans `zones-salle-hall.json`. **Pas cliquables pour l'instant** (son choix, `TABLEAUX_CLIQUABLES = false` : ni halo ni zone) ; si `true`, clic = `ouvrirTableau` : le tableau en grand
  (`images/musee/tableaux/*.jpg`, réduits depuis les sources) + cartel, textes dans
  `TABLEAUX_HALL`. Le rendu du hall n'a plus de tableaux gris (`AVEC_TABLEAUX = False` dans
  `salle_hall.py`) ; le hall du site = centre exact 1920 du rendu 2880 (480 px coupés de chaque côté).
- **Borne de la salle modèle** (22 novembre) : `RENDU_MODELE` = `salle-modele-sans-pupitre.png`
  + `CALQUES_MODELE` (borne détourée `images/musee/hall/salle-modele-borne.png`, 2880 × 1080,
  zone `Pupitre`, halo au survol), posée sur toute salle qui retombe sur le modèle. Zone
  `Pupitre` de `zones-salle-modele.json` **écrite à la main** d'après le contour opaque du PNG
  (même piège que le hall : `mesurer_zones.py` l'écraserait).
- **« Qui sommes-nous ? »** (`ouvrirPresentation`) : l'ancien **guichet** y a été **fondu le
  23 novembre** (son choix : il faisait doublon avec le plan et le menu ; plus d'entrée « Le
  guichet »). Cabine, zone `Presentation` et menu ouvrent la même fenêtre : `TEXTE_PRESENTATION`
  puis « Nous écrire » = `CONTACT_MAIL` (`contact@lagnaque.fr`, Cloudflare Email Routing →
  Gmail du collectif ; répondre « en tant que » contact@ pas encore fait, SPF si spam) +
  `CONTACT_INSTAGRAM` + liens des membres. Titre `titre-presentation.png` s'il existe.
- **Bouton « Entrez dans le musée »** (23 novembre) : sur l'accueil du site classique
  (`index.html`, `.bouton-musee` dans `style.css`), en haut à droite, sous le logo sur téléphone.
- **Plan du musée** (21-22 novembre, `ouvrirPlan`, fini) : fenêtre à part (menu « Plan du
  musée », zone `Plan` ou `Pupitre` du hall ; **le hall n'a pour l'instant aucune de ces deux zones** : le plan ne s'ouvre que par le menu). Image `images/musee/plan/plan.png` =
  export de `travail/photoshop/plan.psd` (détail Photoshop : skill `musee-blender`), 1600 × 1400.
  Salles cliquables = rectangles `PLAN_GRILLE` (bords de la grille 3 × 3 en px) +
  `PLAN_SALLES` (`slug: [colonne, rangée]`) en haut de `musee.js` ; **pas de `plan-zones.png`**
  (abandonné avec son accord : grille régulière). Survol = salle colorée `#ffc830` en
  `mix-blend-mode: multiply` (pas de cadre : son choix). Gommette CSS `.gommette` rouge sombre
  `#9e1414` « Vous êtes ici », clignotement franc `steps(1)`, posée sur la salle courante (aux
  3/4 de la hauteur de la case). Clic sur la salle courante = ferme le plan. Liste texte dessous.
  Nouveau membre : son slug sur une case « ? » dans `PLAN_SALLES` + son nom dans `plan.psd`.
  Titre `titre-plan.png` s'il existe.
- **Cadrage téléphone** : `cadrage` d'un lieu (% de la largeur du rendu) = point où la vue
  s'ouvre, seulement sur écran tactile (`CADRAGE_HALL = 90`, la cabine). À la souris, la vue
  reste centrée (on ne peut pas glisser) : d'où le hall recadré en 16:9 par lui.
- Fenêtres modales « inert » (le clavier reste dedans), focus sur la première zone au changement
  de lieu, nom du lieu annoncé (`aria-live`), vignettes en `loading="lazy"`.
- Titres de fenêtre (`images/musee/interface/`) : `titre-plan.png`, `titre-presentation.png`, `titre-travaux-<slug>.png`
  (sinon `titre-travaux.png` + nom du membre dessous, sinon texte). 1400 × 160, transparent. Affichés en grand avec de l'air (23 novembre, son choix : « plus gros, plus d'air ») : fenêtre 1000 px de large, titre sur toute la largeur du panneau (~810 × 93 px).
- Données des œuvres (`data/projets.json`) : en plus des anciens champs, `disciplines` (liste),
  `duree` (« 3:24 ») et, dans l'équipe, `roles` (liste) à côté de `role` (texte affiché).
  `admin/config.yml` a ces champs. Le site classique n'utilise que les anciens champs.
- **Membres** : `data/membres.json` (`{ membres: [{ id, nom, role, bio, photo, liens }] }`),
  géré dans `/admin` (rubrique Membres). `id` = `membre1`, `membre2`… stable, utilisé par
  l'équipe des œuvres. `chargerMembres(racine)` dans `donnees.js` ; l'accueil classique
  (`index.html`) génère ses cartes puis appelle `Vague.brancher` (`vague.js`) ; le musée numérote les salles
  dans l'ordre du fichier. L'ancien `membres.js` est supprimé. Dans `/admin`, le choix
  « Membre » d'une œuvre est un widget `relation` vers cette liste (pas encore testé dans
  Sveltia : il faut un accès au `/admin` en ligne ; le tester à la mise en ligne).
- `/admin` : Sveltia CMS chargé depuis unpkg, backend GitHub sur `main` ; il écrit directement
  sur GitHub. Voir le skill `mise-en-ligne` avant d'y toucher.
- **Écran de la Komet** (18 décembre, commité `463709a`) : la zone `Ecran` couvre **tout le cadre**
  et passe **au-dessus** du calque de la télé ; `ombreDuCadre()` (`musee.js`) lit le trou du tube
  dans `salle-modele-tele.png` (pixels transparents reliés au centre) et en fait le **masque CSS**
  de l'écran + une **ombre du cadre** floutée (canvas `.tele-verre`). Ne pas remettre de
  `border-radius` (forme bombée fausse : son reproche). Réglages : variables `--tele-*` de
  `musee.css` (flou, couleurs, contraste, bords, reflet) ; neige au zapping = canvas
  `.tele-neige`, `NEIGE_MS = 350`. La télé montre l'**image fixe** de l'œuvre : **c'est voulu** (18 décembre, pas d'extraits vidéo) ;
  la fenêtre YouTube en grand reste aussi telle quelle (« c bien finalement »).

- **Boutique du portant** (18 décembre, commit `24bb34b`). Parcours de décision : fenêtre catalogue
  du pupitre d'abord, puis **son choix** : « un site » d'après **vizn.design/patterns** (capture
  mentale : fond à motif, colonne blanche centrée, logo, barre de liens bleu clair `#dbe8fb`, titres
  Georgia vert foncé `#1d5c3f`, liens bleus soulignés, bandeaux et bouton jaunes `#fff36b`).
  - **Où** : `#boutique` dans `index.html` (classe `fenetre-fond boutique-fond`, donc Échap, focus,
    inert et sons comme les autres fenêtres), **plein écran** dans une fenêtre d'ordi Windows 98
    (`.ordi`, barre bleue dégradée). Pas de « Retour au musée » : **_** réduit (bouton
    `#boutique-tache` en bas au milieu, qui rouvre la page telle quelle), **×** ferme (son choix).
  - **Données partagées** (20 décembre, branche `essais/boutique-classique`) : `data/boutique.json`
    (`ouverte` + `tshirts`), lu par le musée **et** par `boutique.html` / `boutique.js` du classique
    (sobre, comme la page projet ; `?apercu` pour la voir ouverte). Liens « Boutique » **toujours
    visibles** (son choix) : bouton en haut à gauche de l'accueil (`.bouton-boutique`, miroir du
    musée) + pied de page ; fermée = la page dit « bientôt ». Pas encore dans `/admin` (à lui de dire).
    Avant : en dur en haut de `musee.js` : `BOUTIQUE` (nom,
    `photos` ou `couleurs: [{ nom, fond, encre, photos }]`, prix vide = « Prix sur demande »,
    tailles, texte, `nouveau`), dossier `images/musee/boutique/`. **`"ouverte": false`** dans `data/boutique.json` =
    page « BIENTÔT ! » (`BOUTIQUE_VIDE` dessous) ; les t-shirts restent prêts, cachés.
  - **Un seul t-shirt** = on arrive droit sur sa fiche, sans liens vers le catalogue ; dès 2, grille
    de 4 par rangée (encadré crème du titre **retiré** : « sert à rien »).
  - **Fiche** : grande photo + miniatures, pastilles de couleur coupées en biais (fond / encre),
    taille, « Combien ? », gros bouton jaune « Commander par mail » = `mailto:` vers `CONTACT_MAIL`
    avec objet et corps (t-shirt, couleur, taille, nombre, « Mon nom / Mon adresse »). **Pas de
    paiement en ligne** (son choix). « Noir et blanc » = t-shirt noir impression blanche (supposé).
  - **« NOUVEAU ! »** rouge et jaune, penché, clignote (`steps(1)`) sur la vignette, **fixe sur la
    fiche** (sa demande). Photo manquante = case « Photo à venir » (`photosAVenir`).
  - **En-tête** : « Musée La Gnaque » / « Boutique du musée » (pas « www.lagnaque.fr »), logo **noir
    plein sans contour** = `images/musee/boutique/logo-noir.png` (logo.png recadré et noirci par
    ffmpeg, 215 × 140 ; le logo d'origine est blanc cerclé de noir, les lettres « LA GNAQUE » y sont
    en blanc).
  - **Motif** Sol Invictus de vizn.design (« Free to download and use »), original 2048 px dans
    `travail/sources/boutique/` (**hors de Git**, 4,5 Mo) + `credits.txt` ; copie `motif.jpg`
    512 px affichée en 256 px. **À citer dans les mentions** quand la boutique ouvrira.

- **Entrée du musée = boîtier de CD-ROM** (7 décembre, sur l'accueil du **site classique** :
  `intro.js` à la racine, réglages `INTRO`, style dans `style.css` sous `.bouton-musee`). Le
  boîtier tourne en haut à droite (sous le logo sur téléphone) à la place du bouton « Entrez dans
  le musée » (gardé si la vidéo manque). Clic : le tour finit ×4, la vidéo grandit jusqu'à remplir
  l'écran sur fond qui passe au noir, `boite-ouvre` (ouverture **et** 2 tours du CD ; un clic après
  `INTRO.cdSorti` entre tout de suite), noir, `musee/`. **20 décembre** : plus de vidéo `cd-tourne`
  séparée ni de boucle (le changement de vidéo et le retour de boucle faisaient un à-coup) ; vidéos
  à **48 images/s** (3,5 Mo en .webm, 298 images lues sans perte au test). **Piège** : le noir de fin
  s'appelle `intro-noir`, car `.noir` était pris par `arrivee.js` (supprimé depuis) (opacité 0) et faisait réapparaître
  l'accueil. Les `.mp4` de secours sortaient à 25 images/s (source `color` de ffmpeg) : `r=${Ips}`.
  Vidéos à fond transparent dans `images/musee/intro/` (`.webm` VP9 alpha + `.mp4` sur noir),
  faites par `outils/intro_videos.ps1` (numéros d'images = calendrier de `boitier_animation.py`).
  Petite fenêtre = x 30-70 %, y 20-80 % de la vidéo. Retour arrière : tout se remet (`pageshow`).
  (Un 1er essai dans la page du musée a été retiré : il voulait l'entrée sur le site classique.)

- **Écran du lecteur** (20 décembre 2026, en ligne `cd3421a` ; piste « le lecteur qui lit » choisie
  par lui parmi installation Windows 95 / écran titre / lecteur) : `entrer()` d'`intro.js` pose
  `sessionStorage["musee-lecteur"]` ; à l'arrivée, `musee.js` (bloc « Le lecteur », réglages
  `LECTEUR` : `duree` 4 s, `fondu` 1,2 s) garde l'écran noir `#lecteur-cd` (z-index 40) pendant que le
  hall se charge pour de vrai, puis fondu. Arrivée directe sur `/musee/` : l'écran est retiré aussitôt.
  Il appelle `Son.essayerSansGeste()` + `Son.jouer("lecteur")` (skill `musee-son`).
  **Texte façon BIOS** (20 décembre, « trop vide » sans le son) : `LECTEUR.lignes` (moment, texte),
  compteur de mémoire `{MEMOIRE}` (par `setTimeout`, pas `requestAnimationFrame` : figé si l'onglet
  est caché), tiret qui clignote ; noir porté à 4,5 s. Police **Perfect DOS VGA 437 Win** (Zeh
  Fernando, gratuite, vente interdite ; `musee/polices/` + licence), nette seulement en multiples de
  8 px : 24 px, 16 px sous 900 px de large.
  **Piège** : l'id `lecteur` existe déjà (lecteur vidéo / diaporama de la fenêtre vidéo, `.lecteur`
  dans le CSS) ; le 1er essai l'a visé par erreur. Toujours chercher un id avant d'en créer un.
- **Curseurs d'époque** (20 décembre, musée seulement : le classique garde la souris normale), trois
  règles `!important` en haut de `musee.css` : **flèche** partout (`images/musee/fleche.cur` = image
  32 px d'`arrow_r.cur` de Windows, point 0,0) ; **main** sur liens, boutons, `select`, `.zone-bouton`
  (`main.png`, d'après « Pointing hand cursor vector », Commons CC0, réduite par Claude en 32 px noir et
  blanc, point 7,1 ; Windows 11 n'a plus de vieille main) ; **sablier** sur `.lecteur-cd` (`sablier.cur`
  = `busy_r.cur`, point 16,16). Les navigateurs refusent les curseurs animés (sablier fixe) ; la fenêtre
  YouTube garde la souris normale (iframe). Crédits et SVG d'origine : `travail/sources/curseurs/`.
  Extraire un curseur : `.cur` multi-tailles, prendre l'entrée 32 px (entrée à l'octet 0x2116, 304
  octets pour `arrow_r` / `busy_r`) et refaire un en-tête à une image (pas de Python sur sa machine).

## Refonte du site classique (décidée le 8 décembre 2026, « grill-me »)

- **Rôle** : vitrine rapide et soignée (pros, festivals, téléphone) ; le musée fait le spectacle.
- **Garder** : fond noir, ~~câble animé~~ (remplacé le 23 décembre), cartes des membres (cartes **inchangées** pour l'instant,
  pas de disciplines dessous : « on verra plus tard »). Le problème est **esthétique**.
- **Pas de look années 90** sur le classique : sobre, contemporain ; le boîtier CD fait le pont.
- **Ses références** : affiches de *DJ Mehdi : Made in France*, *Perfect Days*, *Voyages en Italie*
  → cinéma d'auteur : lettrage fin, aéré, discret, les projets prennent la place.
- **Polices refusées** : affiche de concert (Anton/Bebas), galerie chic (Fraunces/Playfair),
  mono (Space Mono). **À essayer** : Outfit très fin et grand (filet de sécurité), Jost, Cormorant.
- **Une seule couleur d'accent**, choisie sur pièce le 8 décembre : **beige du dos `#C8B48A`**
  (contre l'or `#CEA84E` et l'argent `#A9B0BD`).
- Page d'essai : `essais/classique-polices.html`. **Il adore les grands titres en Cormorant
  Garamond 300 italique** (« Life » de la version 3), mais **pas Cormorant pour le texte** :
  versions 4 (texte en Jost) et 5 (texte en Outfit fin) ajoutées pour départager.
  **Choix final (8 décembre) : version 4** = titres et noms des cartes en Cormorant Garamond 300
  italique, tout le reste (présentation, boutons, infos, précédent/suivant) en Jost 300,
  majuscules espacées pour les petits libellés. **Appliquée le 8 décembre** à `style.css`
  (variables `--accent`, `--police-titre`, `--police-texte` en tête ; titres des projets au
  survol et nom en haut des pages aussi en Cormorant ; liens soulignés en beige ; logo de
  l'accueil 150 px). **Noms des cartes de l'accueil en Jost 500 majuscules espacées beige**
  (Cormorant « un peu nul » dessus, puis « plus épais » : graisse 500, chargée par Google Fonts
  avec 300 et 400 dans le `<link>` de chaque page).
- Logo de l'accueil réduit (~moitié de 300 px). Dire « projet », pas « œuvre », sur le classique.
- **Pied de page posé le 8 décembre** (`footer.pied`, copié dans les 4 pages, style « PIED DE PAGE » de `style.css`) : contact@lagnaque.fr, Instagram du collectif, lien vers `mentions.html` (éditeur, responsable de publication **Garl** (son choix, 8 décembre), hébergeur Cloudflare, droits, données, crédits Commons + polices). Garl est un pseudo : le vrai nom est en principe demandé par la
  loi, dit une fois, ne pas insister. Adresse de Cloudflare (101 Townsend St., San Francisco) vérifiée le 8 décembre sur cloudflare.com.
  Nouvelle page : copier le `<footer class="pied">` d'une autre page. Ne rien inventer dans
  les mentions.
- **Page projet refaite le 8 décembre** (`projet.html`, `projet.js`, section 5 de `style.css`) :
  vidéo ou photos à gauche (1,7 fr), à droite titre Cormorant 4,5 rem + ligne beige
  « disciplines · année · durée » + description + équipe (nom souligné beige, rôle dessous),
  colonne collante pendant le défilement des photos. En bas, « projet précédent / suivant »
  parmi les projets du membre d'où l'on vient, du plus récent au plus ancien (sans boucle).
  Sous 900 px : une colonne, **infos au-dessus** du média (sinon une série photo les repousse
  tout en bas). Le titre n'est plus dans l'en-tête.
- Texte de présentation de l'accueil : **écrit par eux**, on ne propose que la forme.
- **Tout est fait** (8 décembre, commité et poussé) : page d'essai → choix → application →
  pied de page → page projet. Restes possibles : disciplines sous les cartes, texte de présentation.
- **Carrousel « Derniers projets » (10 décembre, commité `05db153`)**, d'après son croquis :
  sur l'accueil, entre les cartes et le texte de présentation (`section.derniers`, script en bas
  de `index.html`, styles après `.intro` dans `style.css`). Un projet à la fois : image 16/9 à
  gauche, titre Cormorant, « disciplines, année » en gris, description. Flèches ◀ ▶, points,
  glisser du doigt (téléphone : pas de flèches), défilement auto `DUREE_DIAPO = 6000`
  (remis à zéro au clic, pause au survol / focus clavier, éteint si moins d'animations),
  `NB_DERNIERS = 6` triés par `dateTri`/`date`. Lien vers la page projet côté **premier membre
  de l'équipe**. Survol = noir et blanc assombri comme les vignettes. Remarque faite : 4 des 6
  sont des *CARNA* (pistes : moins de projets, ou un par série) ; pas tranché.
- **Essais refusés le 10 décembre** (ne pas reproposer) : cartel de musée sous les vignettes ;
  pistes liées au musée (livret de CD-ROM, catalogue d'expo, kitsch 90s) : il veut le classique
  **sans rapport avec le musée** et **sobre** ; titres toujours visibles sous les vignettes des
  pages membres (essayé puis retiré : **il préfère le titre au survol**).

## Ouverture et fond de l'accueil classique (23 décembre 2026)

- **Parcours de ses choix** : inspirations de sites de collectifs → « logo stylisé / animé en fond » → un seul
  coup de mâchoire puis tout apparaît → logo vraiment en fond, **pas de vide en haut** → le plein gênait la
  lecture → contour et ASCII comparés, puis références : ses préférées sont *Squares* (Codrops, trame de
  Bayer) et *ertdfgcvb.xyz* (Andreas Gysin). Choix final : **« Lettres »** (contre « Trame »).
- **Où** : `accueil.js` (réglages `FOND` en tête), section « 3 bis » de `style.css`, petit script dans le
  `<head>` d'`index.html` (classe `ouverture` sur `<html>`, retirée au bout de 7 s si `accueil.js` manque).
  Image `images/logo-grand.webp` = `logo.png` recadré (2100 × 1400 à partir de 800, 600) et réduit.
- **Morsure** : trois `<img>` identiques découpées par `clip-path` (dents du haut, lettres, dents du bas),
  animation `mord` ; le claquement est à 1410 ms (`CLAQUEMENT`) : changer les deux ensemble.
- **Fond** : toile `#fond-lettres`, signes selon la densité, « LAGNAQUE » aux endroits pleins, nuages de bruit,
  lueur autour de la souris. Il s'efface autour des mots (`TEXTES`, mesurés **ligne par ligne**, pas par bloc :
  sinon le vide prend toute la largeur, son reproche). Nouveau texte sur l'accueil : l'ajouter à `TEXTES`.
- Une fois par visite (`sessionStorage["ouverture-vue"]`), passée par clic / touche / molette ; rien si « moins
  d'animations ». Pour la revoir : nouvel onglet.
- Phrase de présentation en haut, à la place du petit logo ; petit logo gardé sur les autres pages.
- Essai avec les deux versions : `essais/accueil-logo.html`. Limite connue : sur téléphone, les photos cachent
  presque toute la mâchoire en fond.

## De l'accueil au membre : la vague de lettres (23 décembre 2026)

- Le **câble blanc** n'avait « plus trop d'intérêt » avec la mâchoire (son avis) : `transition.js` et
  `arrivee.js` supprimés, remplacés par `vague.js` (réglages `VAGUE` en tête, style `#vague`, section 6).
- Au clic sur une carte, les lettres inondent l'écran **depuis les bords et se referment sur le clic** (0,7 s ; son idée,
  contre l'inverse essayé d'abord) et écrivent le **nom du
  membre** ; sur sa page elles s'ouvrent à partir du même point (0,6 s). Lien entre les pages : `sessionStorage["vague"]`.
- `vague.js` est dans le `<head>` de `membre.html` exprès : l'écran est couvert dès le premier affichage.
  Rien si « moins d'animations » ; filet de sécurité à 2,5 s.
- **27 décembre**, sa demande : à l'arrivée, on voit d'abord **le grand nom seul** (plus clair, `forceSeul` dans `fond.js`), puis le reste
  se pose devant quand les photos du premier écran sont chargées (`Vague.montrer`, classe `nom-seul`) : 0,7 s au moins, 8 s au plus
  (`VAGUE.seul`, `VAGUE.attente`). Seulement en venant de l'accueil. Musée : le noir attendait déjà l'image de la salle.

## Pages membre, projet et boutique : le fond en petits caractères (24 décembre 2026, en ligne)

- Son avis : après le nouvel accueil, « les autres pages paraissent fades ». Direction acceptée : la même matière (les
  lettres), un usage différent par page ; pas la mâchoire partout.
- **`fond.js`** (réglages `FOND` en tête), toile fixe `.fond-page`, style `.page-lettres` (section 4 de `style.css`).
  Il s'efface autour de `TEXTES` : y ajouter tout nouveau texte de ces pages.
- **Membre** : `Fond.nom(nom)`, nom immense derrière les photos (Jost 500 majuscules, un mot par ligne, étiré). 1er essai :
  nom dans l'en-tête ; **son choix : « en fond c mieux »**, le petit nom en Cormorant reste en haut. Téléphone tenu
  droit : nom **couché**, sinon il n'en reste que des miettes. `membre.js` attend le dessin avant `Vague.decouvrir`.
- **Projet** : `Fond.photo(image, titre)`, l'image du projet écrite avec les lettres du titre. Gris étalés (photos
  sombres), images claires creusées (`plein`), fond calmé derrière la colonne des infos (`infos`).
  Image d'un autre site : illisible par la toile, la page reste simplement noire.
- **Boutique fermée** : `Fond.nom("Bientôt")` sert de titre, la phrase dessous ; sur téléphone le petit titre italique
  revient (les textes mangent le mot). Boutique ouverte (`?apercu`) : pas de fond, page inchangée.

## Site classique sur téléphone : les lettres dans les photos (24 décembre 2026, mis en ligne à sa demande)

- Son avis : « on voit pas le fond, faire un truc avec les images ». Sous 700 px seulement ; ordinateur inchangé.
- **`photos.js`** (réglages `PHOTOS`) : les photos arrivent en bas de l'écran écrites en lettres et deviennent la vraie
  photo en montant (cartes, projets d'un membre, photos d'un projet ; pas le carrousel). Effet : « pas mal ».
- **`fond.js`** : nom du membre en lettres dans l'en-tête (`bandeTel`), image du projet en haut derrière le titre (`imageTel`).
- **Disposition** (section 9 de `style.css`) : accueil = boutique à gauche, boîtier à droite, membres en quinconce, nom debout
  à côté ; membre = rôle et liens sur une ligne, projets un grand / deux petits ; projet = vidéo juste sous le titre, équipe
  dessous sur deux colonnes (série photo : infos au-dessus, sinon elles arrivent après toutes les photos).
- Panneau du navigateur caché : le fond des projets semble absent à la 1re capture (fondu en pause), en prendre deux.

## Photos en noir et blanc au repos (24 décembre 2026)

- Son avis : avec les lettres grises, « les couleurs jurent ». Accueil (cartes, carrousel) et pages membre : noir et blanc
  au repos (`--photo-repos` en tête de `style.css`), couleur au survol. Pages projet : toujours en couleur.
- Écran tactile : `Photos.colorer` (`photos.js`) met en couleur la rangée la plus proche du milieu de l'écran (classe `couleur`).

- **Ordinateur, étape suivante le même jour** : `Photos.lettrer` (réglages `LETTRES` dans `photos.js`), photos **tout en lettres
  grises** sur l'accueil, le carrousel et les pages membre ; la vraie photo en couleur se révèle au survol depuis la souris.
  Parcours : noir et blanc → voile sombre (inspi Tendance Floue) → « le problème c'est le format rectangulaire » → bords en
  lettres → « pourquoi pas sur toute la photo » → **son choix : tout en lettres et sans couleurs**. Essais : `essais/photos-voile.html`.
  Réserve dite : sans survol, on ne voit aucune vraie photo. Sous 700 px et au doigt : inchangé.
- Portrait de Garl éclairci à sa demande : `images/membre1-clair.webp` (courbe ffmpeg depuis l'original).

## Le nom du membre dans le logo (26 décembre 2026, branche `accueil/noms-logo`)

- Son idée du 24 décembre. **Ses choix** : photos en petit sous le logo (remplacées par les noms), logo visible en entier ; ordinateur = survol
  (le nom s'écrit), clic = page du membre avec la vague ; un seul appui sur téléphone.
- **Page** : `.vitrine` = premier écran (texte, `#gueule` vide, membres). `accueil.js` cale le logo dans `#gueule` (`mesurer`) ;
  sur téléphone les lettres prennent la largeur, des dents dépassent. Le logo reste fixe et pâlit en descendant (`forceBas`).
- **Police du logo = Skribblugh** (Tom Chalky, 2021 ; installée sur son PC), retrouvée par comparaison, puis penchée et hérissée
  dans le logo. Version gratuite = usage non commercial (FontSpace) : **ne jamais publier le fichier de la police**. Dit une fois :
  vérifier la licence du logo avant les t-shirts.
- **`noms-formes.js`** : les noms des membres convertis en formes par `outils/noms_logo.ps1` (y ajouter tout nouveau membre, relancer).
  **`noms-logo.js`** les pose sur la pente entre les dents ; nom pas converti = alphabet de secours tracé au trait.
- **LA GNAQUE reste affichée**, un nom ne s'écrit qu'au survol et s'en va dès qu'on le quitte (`RETOUR`). Essayés puis retirés à sa
  demande : noms qui défilent tout seuls (en boucle, puis une fois à l'entrée), grand nom cliquable. Style des noms : **terminal** (« c'est carré »), un bloc clair balaie le nom et ses lettres se mélangent
  (`melanger`) ; inspiré de *Hover Animations for Terminal-like Typography* (Codrops). Écartés : simple soulignement doré,
  générique de film, crochets qui se referment, contours dans la police du logo.
- `Logo.ecrire(nom)` (`""` = LA GNAQUE), `Logo.brancher(cartes)` ; **aucun gris derrière les lettres** (refusé deux fois),
  et la souris n'allume que le logo, plus de rond de points dans le vide ;
  les noms des membres sont lisibles parce que leurs signes sont plus pleins (`noms`).
- **Pas de photos sur l'accueil : trois noms sous le logo** (`.carte-nom`), son choix final. Photos refusées sous toutes ces formes,
  ne pas reproposer : tout en lettres (« on reconnaît pas et c'est pas beau »), en dents du logo (« kitsch à mort »), fondues dans
  le noir. Seule piste restante : trois nouveaux portraits faits ensemble. Carrousel et pages membre : inchangés.

## Téléphone : « il faut toucher deux fois » (24 décembre 2026)

- Sur iPhone, un `:hover` qui change la page (surtout `visibility`, comme le ▼ des zones) avale le premier appui.
  Règle : **tout `:hover` va dans `@media (hover: hover) and (pointer: fine)`**, sur les deux sites ; pareil en JS
  pour `mouseover`. Le clavier (`:focus-visible`) reste hors de ce bloc. Pas de Safari ici : à confirmer par lui.
- Après un glisser dans une salle, les appuis ne sont ignorés que 80 ms (400 avant).

## iPhone : « Entrez dans le musée » ne marchait pas (27 décembre 2026)

- Signalé par une collègue. L'entrée attendait la fin d'une vidéo ; mise en pause ou refusée par l'iPhone (économie d'énergie),
  elle ne finit jamais et le lien restait bloqué. `intro.js` a des secours : refusée = on entre aussitôt, figée = après `INTRO.patience`.
- Règle : ne jamais faire dépendre un lien d'une vidéo sans minuterie. Panne simulée dans Chrome, **à confirmer sur un iPhone**.

## Musée sur téléphone : petit écran en haut (24 décembre 2026, en ligne)

- Son avis : « horrible à utiliser » tenu droit (un quart de la salle visible). Remplace le glisser du 17 novembre.
- **Tenu droit** (`telDroit` dans `musee.js` = la même condition que dans `musee.css`, changer les deux) : `.cadre` 16/9
  sous la barre ; hall = salle entière + `#commandes` (`afficherCommandes` : salles, boutique, entrées de `MENU`) ; membre =
  `loupe` du lieu (zoom et point centré), puis `#projets-tel` (`afficherProjetsTel`) : ses projets, sans cartel.
- **Couché** : grande image, projets à droite. Tablette et ordinateur : inchangés (`.cadre` = `display: contents`), sauf :
- **Pas de télécommande sur téléphone** (« vaut mieux pas »), essayée en grand puis retirée ; elle reste sur ordinateur.
- **Vidéos : ouvertes directement dans YouTube** sur téléphone (`lienYoutube`) ; la fenêtre du musée reste sur ordinateur.
- Mot « Ici, c'est la petite visite… » dans le hall (`MOT_TELEPHONE`) : faire comprendre que c'est mieux sur PC.
- **Flèches vertes ▼ qui clignotent : retirées partout** (« ça nous sort du truc »), ne pas les remettre.

## Musée sur ordinateur, fenêtre étroite (24 décembre 2026)

- Fenêtre calée sur la moitié de l'écran : la cabine (seul accès au menu) sortait du hall, la télécommande cachait la télé.
- Sous 3/2, à la souris seulement : `.scene.hall` (classe posée par `afficherRendu`) montre le hall entier, posé en bas,
  le ciel au-dessus ; `--h` de `.telecommande` rapetisse pour laisser l'écran de la télé visible (`musee.css`).
- La barre de favoris rogne seulement un peu le haut et le bas. Firefox et Safari : pas testés.

## Fluidité (27 décembre 2026, en ligne)

- Sa demande : « rendre le tout plus fluide ». Ce qui ramait : `fillText` répété des milliers de fois à chaque image défilée.
- **`lettres.js`** (à charger avant `accueil.js`, `fond.js`, `photos.js`) : `Lettres.planche` grave chaque signe une fois puis
  recopie ses pixels ; `Lettres.rythmer` remplace `setInterval`. Ne pas revenir à `fillText` pour un fond animé.
- Mesuré en 1920 × 1080 (Chrome invisible, écran 144 Hz), images/s en défilant : accueil 34 → 138, page membre 51 → 144.
  Téléphone simulé (processeur ÷ 4) : accueil 19 → 55, membre environ 100 → 127, pire à-coup 180 → 100 ms.
- Fonds à 30 dessins/s (15 avant), 15 sur téléphone (8 avant).
- Page projet avec vidéo : 48 images/s, à cause du lecteur YouTube (142 sans lui). Piste : image fixe, lecteur chargé au clic.
- Ciel du musée et bande de la télé déplacés par `transform` (pour Firefox ; pas remesuré dans Firefox).

## Voir le site

`node outils/serveur-local.js` puis http://localhost:5500/musee/ (site classique : http://localhost:5500/).
Dans l'app : `.claude/launch.json`, configuration « site ». Penser au rechargement forcé
(Ctrl + F5, cache CSS). Ouvrir `musee/index.html` par double-clic ne marche pas (fetch refusé).

## Questions ouvertes

- **Esthétique de la fenêtre du pupitre** : il trouve qu'« on n'y est pas encore ». Questions
  posées, sans réponse : couleurs (vert fluo / violet / orange), police (Verdana), fenêtre posée
  au milieu ou sélection « sur l'écran de la borne », ambiance plutôt *gallery* ou *Anything Goes*.
  Il peut envoyer des captures de menus qui lui plaisent.
- Tri « Sélection » et champ `favoris` **retirés le 23 décembre** (son choix : mettre des projets
  en avant n'est pas équitable) : pages membres du plus récent au plus ancien. Ne pas le reproposer.
- Texte de présentation provisoire (`TEXTE_PRESENTATION` dans `musee.js`) en attendant un manifeste.
