# La Gnaque — carnet de bord pour Claude

Lis ce fichier en entier avant de répondre. Il remplace l'historique des discussions précédentes.
Plan détaillé du dossier : `ORGANISATION.md`. Guide pratique pour l'utilisateur : `GUIDE.md`
(le tenir à jour si une façon de faire change). État au **16 novembre 2026**.

## Le projet

Site du collectif **La Gnaque** (Toulouse, créé en 2025), « ouvert à toute catégorie d'art » :
Garl, Niemar, Vieille Branche pour l'instant, le collectif va grandir. En ligne : lagnaque.fr
(GitHub `DonGalou/portfolio_lagnaque`, branche `main`, tableau de bord Sveltia CMS dans `/admin`).

**Objectif :** remplacer le site classique, jugé trop basique, par un **musée en point and click**
façon CD-ROM / jeu FMV des années 90, en gardant le site classique comme « mode classique ».

## L'utilisateur — comment travailler avec lui

- Parle **français**. Novice en web (bases HTML/CSS/JS, 4 ans sans coder). À l'aise sur
  **Photoshop** (interface en français) et **Blender 5.3** (Steam, interface en **anglais**).
  Dans les explications : texte en français, menus Blender en anglais, menus Photoshop en français.
- Clavier **60 % sans pavé numérique** : pas de « Pavé num. » (vue caméra = l'icône caméra).
- Veut avancer **étape par étape**, avec des explications, et des avis **honnêtes**.
- **Ne génère aucune image** : c'est lui qui fait tous les visuels. Des scripts Blender qui
  préparent une scène (géométrie, caméra, matériaux) sont acceptés ; le rendu (F12), c'est lui.
- Rejette ce qui « fait IA » et le rétro trop propre / pastiche. Aime le kitsch sincère des années 90.
- Il **tient à garder le site classique en sécurité** : ne jamais modifier `main`, ne rien pousser
  sur GitHub sans son accord explicite. Commiter seulement quand il le demande.

## Les décisions prises (ne pas les remettre en cause sans raison)

- **Parcours :** Accueil (`musee/`) → pupitre « Choisir une salle » → salle du membre (`#garl`)
  → pupitre « Ses travaux » → salle de l'œuvre (`#garl/night-fever`) : image sur l'écran du mur,
  vidéo YouTube en grand au clic (pas de YouTube incrusté dans le décor, il n'aimait pas).
- Une œuvre à plusieurs membres apparaît chez chacun ; une seule salle d'œuvre ; Retour se
  souvient d'où l'on vient ; noms de l'équipe cliquables sur le cartel.
- **Rendus Blender** fixes, vue de face (caméra à l'entrée de la salle, hauteur d'yeux),
  **2880 × 1080** (le site recadre les côtés selon l'écran, jamais de bord visible),
  **plafond ouvert** sur un **ciel noir à peine étoilé** (calques sur le site, étoiles qui dérivent).
- Ambiance : **musée bien éclairé** + ciel étoilé, contraste absurde voulu (pas glauque, pas
  d'ampoule visible). Sol damier de marbre (Tiles074), murs ocre « liminal » (Rock054).
- **Pupitre** = lutrin d'église en bois + écran ; porte gothique à faire avec de **vraies photos**
  (poignées, serrures, sculptures : il doit aller les prendre, liste dans `3D/photos/liste-photos.txt`).
- **Fenêtre du pupitre** inspirée d'une page perso « gallery » (fond noir, liens vert fluo, cadres
  bleus) ; **titres chromés** faits dans Blender avec `outils/blender/titre_chrome.py`
  (police **Snasm Lt It**, minuscules, perspective légère, côtés assombris).
- **Tri des œuvres** dans la colonne de la fenêtre « Ses travaux » : menus déroulants Trier
  (récents / anciens / longs / courts) et Rôle, liste Discipline (visible dès 2 disciplines).
- Disciplines : Film, Clip, Photo, Musique, Sculpture, Habits, Peinture, Écriture, Performance,
  Site web, Affiche, Modèle 3D. Rôles : Réalisation, Cadrage, Montage, Étalonnage, Son, Musique,
  Jeu, Stylisme, Photographie, Écriture, Graphisme, Développement web, Modélisation 3D.

## Comment ça marche (technique)

- Le musée : `musee/index.html`, `musee.css`, `musee.js` (en tête de `musee.js` : noms de fichiers,
  textes, zones de secours). Il lit `donnees.js`, `data/membres.json`, `data/projets.json`.
- **Une salle = un nom partout** : `3D/salle-x.blend` → `images/musee/salles/salle-x.png`
  → `data/musee/zones-salle-x.json`. Scènes : `salle-hall` (accueil), `salle-<slug membre>`,
  `salle-oeuvre`. Rendu ou zones absents → la salle modèle (`salle-modele`) est utilisée.
- Zones cliquables = objets de la collection « Zones cliquables » dans Blender, reconnus par leur
  nom : `Ecran`, `Pupitre`, `Accueil`, `Plan`, `Presentation` (`Plan.001` compte comme `Plan`).
  `outils/blender/mesurer_zones.py` les mesure et écrit le JSON dans `data/musee/`.
- `outils/blender/salle_modele.py` construit la salle modèle (réglages en tête : VUE, AMBIANCE,
  TUILE_SOL/TUILE_MURS, pupitre…). **Il efface tous les objets de la scène** : ne jamais le relancer
  dans une salle aménagée à la main.
- Titres de fenêtre : `images/musee/interface/titre-salles.png`, `titre-travaux-<slug>.png`
  (sinon `titre-travaux.png` + nom du membre dessous, sinon texte). 1400 × 160, transparent.
- Données des œuvres (`data/projets.json`) : en plus des anciens champs, `disciplines` (liste),
  `duree` (« 3:24 ») et, dans l'équipe, `roles` (liste) à côté de `role` (texte affiché).
  `admin/config.yml` a ces champs. Le site classique n'utilise que les anciens champs.
- **Membres** : `data/membres.json` (`{ membres: [{ id, nom, role, bio, photo, liens, favoris }] }`),
  géré dans `/admin` (rubrique Membres). `id` = `membre1`, `membre2`… stable, utilisé par
  l'équipe des œuvres. `chargerMembres(racine)` dans `donnees.js` ; l'accueil classique
  (`index.html`) génère ses cartes puis charge `transition.js` ; le musée numérote les salles
  dans l'ordre du fichier. L'ancien `membres.js` est supprimé. Dans `/admin`, le choix
  « Membre » d'une œuvre est un widget `relation` vers cette liste (pas encore testé dans
  Sveltia : il faut un accès au `/admin` ; le tester à la mise en ligne).
- Voir le site : `node outils/serveur-local.js` puis http://localhost:5500/musee/
  (dans l'app : `.claude/launch.json`, config « site »). Penser au rechargement forcé (cache CSS).
- Blender en ligne de commande pour vérifier sans rendre :
  `"/c/Program Files (x86)/Steam/steamapps/common/Blender/blender.exe" --background <fichier> --python <script>`
  (toujours travailler sur une **copie** du .blend dans le dossier temporaire).
- Pièges déjà rencontrés : Blender garde l'ancienne version d'un script ouvert (**Alt + R** pour
  recharger) ; l'utilisateur oublie parfois **Ctrl + S** après un rendu ; Blender 5 branche un gris
  0,5 sur le fond du World (le script le débranche) ; Photoshop FR : « Écran » = **Superposition**.

## Où on en est

- Branche **`essais/planche-style`** (5 commits, dernier : tri des œuvres + titres chromés +
  ce carnet). `main` = site en ligne, intact, marqué par le tag `site-simple`.
  Rien n'a jamais été poussé sur GitHub.
- **Pas encore commité** (contrôle du musée fait pendant la nuit du 16 au 17, à valider) :
  fenêtres modales « inert » (le clavier reste dans la fenêtre), focus posé sur la première zone
  en changeant de lieu, nom du lieu annoncé (`aria-live`), menus côte à côte sans débordement sur
  téléphone, plaque compacte et vidéo à la hauteur de l'écran en paysage, vignettes en
  `loading="lazy"`, `GUIDE.md`, et la mise à jour de ce carnet.
  Puis, le 17 : **membres déplacés dans `data/membres.json` + rubrique Membres dans `/admin`**
  (site classique et musée testés, y compris l'ajout d'un faux membre, retiré ensuite).
- **Poids des images** (bilan) : le rendu `salle-modele.png` fait 4,9 Mo ; les couvertures
  d'œuvres font 0,5 à 4,3 Mo chacune (26 Mo au total, PNG de 1000 à 2500 px) ; `membre3.png`
  4,4 Mo ; `logo.png` 3508 px de large pour un affichage à 90 px. Ce sont ses images : lui
  proposer de les réexporter (repères dans `GUIDE.md`, section 2), ne pas les modifier soi-même.
- **Attention `/admin`** : les nouveaux champs ne sont pas en ligne ; tant que la branche n'est pas
  fusionnée, éviter de modifier les œuvres dans le `/admin` en ligne (conflit avec la conversion).

## À faire (dans l'ordre probable)

1. **Titres des travaux** (en cours) : rendus « travaux de garl / niemar / vieille branche »
   → `titre-travaux-<slug>.png`, et `titre-travaux.png` (« ses travaux ») en secours. Puis commiter.
2. Visuels de la fenêtre : `tuile.png` (128 × 128, raccord sur les 4 bords), `puce.png` (32 × 32),
   `fermer.png` (64 × 64, facultatif) dans `images/musee/interface/` — puis les brancher en CSS.
3. Compléter les données : disciplines réelles (tout est « Film » par défaut ; certains sont des
   clips), durées, vérifier les rôles.
4. Pupitre : texture de l'écran (capture de la fenêtre), porte gothique (après la balade photo).
5. L'accueil `3D/salle-hall.blend` (banque d'accueil, logo au fond, plan, plaque de présentation),
   puis les salles des membres et la salle d'œuvre.
6. Alléger les images (couvertures en JPG ~1200 px, rendus en 256 couleurs, logo plus petit) :
   c'est lui qui réexporte ; on peut l'aider étape par étape.

## Questions ouvertes

- **Esthétique de la fenêtre du pupitre** : il trouve qu'« on n'y est pas encore ». Questions
  posées, sans réponse : couleurs (vert fluo / violet / orange), police (Verdana), fenêtre posée
  au milieu ou sélection « sur l'écran de la borne », ambiance plutôt *gallery* ou *Anything Goes*.
  Il peut envoyer des captures de menus qui lui plaisent.
- Garder ou non le tri « Sélection » (favoris) du site classique — ses favoris utilisent d'anciens
  identifiants et ne marchent plus ; c'est connu, ne pas corriger sans qu'il le demande.
- Texte de présentation provisoire (`TEXTE_PRESENTATION` dans `musee.js`) en attendant un manifeste.
- Comment et quand mettre le musée en ligne : pas encore discuté.
