# Guide — Comment faire…

Les gestes courants pour faire vivre le musée de La Gnaque.
Blender : menus en anglais. Photoshop : menus en français.

---

## 1. Voir le site sur ton ordinateur

1. Ouvre un terminal dans le dossier du site (`Site/Site`).
2. Tape : `node outils/serveur-local.js`
3. Ouvre dans ton navigateur : **http://localhost:5500/musee/** (le site classique : http://localhost:5500/)
4. Après une modification, recharge avec **Ctrl + F5** (rechargement complet, sinon le navigateur
   peut garder l'ancienne version des styles).
5. Pour arrêter le serveur : **Ctrl + C** dans le terminal.

Ouvrir directement `musee/index.html` par un double-clic ne marche pas : le navigateur refuse
de lire les données (zones, œuvres) depuis le disque. Il faut passer par le serveur.

---

## 2. Préparer une image pour le site

Plus une image est lourde, plus le site est lent sur téléphone. Repères :

| Image | Format | Taille | Poids visé |
|---|---|---|---|
| Couverture d'œuvre | **JPG**, qualité 80 % | 1200 px de large | 150 à 300 Ko |
| Photo de membre | **JPG**, qualité 80 % | 800 px de large | moins de 150 Ko |
| Rendu de salle | **PNG** (transparence du ciel) | 2880 × 1080 | le plus léger possible (voir ci-dessous) |
| Titre chromé | **PNG** transparent | 1400 × 160 | — |
| Calques du ciel | **PNG** | 2048 × 1152 | — |

**Voir ce que montrera le site (rendu de salle) :** sur un écran normal, le site ne montre que la
partie 16/9 du milieu. Dans Blender, *Camera Properties > Viewport Display > Safe Areas* l'encadre
dans la vue caméra. Pour un rendu de contrôle : *Output Properties > Resolution X* à **1920**,
F12… puis **remettre 2880** avant le vrai rendu. Sur téléphone tenu droit, la salle entière
tient dans un petit écran, en haut.

**Dans Photoshop :** *Fichier > Exporter > Exporter sous…* → format JPG, qualité 80 %, et règle la
largeur dans « Taille de l'image ». Le poids final s'affiche en bas à gauche de la fenêtre.

**Alléger un rendu de salle (PNG) :** *Image > Mode > Couleurs indexées*, 256 couleurs, avec
tramage, puis repasse en RVB avant d'exporter. Le fichier devient beaucoup plus léger, et le
rendu « 256 couleurs » colle à l'esthétique années 90. Vérifie que la transparence du ciel est
conservée (option *Transparence* cochée).

---

## 3. Fabriquer une nouvelle salle

**Règle d'or : une salle = un même nom partout.** Exemple pour la salle de Garl :

| Étape | Fichier |
|---|---|
| La scène Blender | `travail/blender/salle-garl.blend` |
| Le rendu | `images/musee/salles/salle-garl.png` |
| Les zones cliquables | `data/musee/zones-salle-garl.json` (créé par le script) |

Noms des lieux : `salle-hall` (l'accueil), `salle-<nom du membre en minuscules, tirets à la place
des espaces>` (ex. `salle-vieille-branche`), `salle-oeuvre` (la salle des œuvres).

**Étapes :**
1. Ouvre `travail/blender/salle-modele.blend`, puis **File > Save As** → `travail/blender/salle-garl.blend`.
2. Aménage la salle (meubles, textures, objets). **Ne touche pas à la caméra.**
   ⚠️ Ne relance **jamais** `salle_modele.py` dans une salle déjà aménagée : il efface tout.
3. **Les zones cliquables** : pour chaque objet cliquable, **Shift + A > Empty > Cube**, **F2** pour
   le nommer, **S** pour l'agrandir autour de l'objet, **M** pour le ranger dans la collection
   *Zones cliquables*. Noms reconnus : `Ecran`, `Pupitre`, `Accueil`, `Plan`, `Presentation`
   (`Plan.001` compte comme `Plan`). L'écran est un rectangle plat sur le mur, face à la caméra.
4. **F12**, puis dans la fenêtre du rendu : **Image > Save As** → `images/musee/salles/salle-garl.png`.
5. **Ctrl + S** (sinon, au prochain rendu, tes réglages sont perdus).
6. Onglet **Scripting > Open** → `outils/blender/mesurer_zones.py` → **▶**.
   Le fichier des zones est écrit tout seul dans `data/musee/`.
7. Recharge le musée : la salle apparaît avec ses zones.

Tant qu'une salle n'a pas de rendu, le musée affiche la salle modèle à la place : rien ne casse.

**L'accueil (`salle-hall`)** a son propre script, qui pose tout le mobilier d'un coup :
1. Ouvre `travail/blender/salle-modele.blend`, puis **File > Save As** → `travail/blender/salle-hall.blend`.
2. Onglet **Scripting > Open** → `outils/blender/salle_hall.py` → **▶**, puis **Ctrl + S**.
   Il agrandit la pièce (6 × 6 m), pose la banque d'accueil (zone `Accueil`), le logo au fond,
   le panneau du plan (zone `Plan`), la stèle de présentation (zone `Presentation`), des
   potelets à cordon rouge et deux plantes. Le pupitre et l'écran sont rangés dans la
   collection *Rangé (hors rendu)* (pas effacés).
3. Les réglages sont en haut du script (tailles, positions, avec ou sans sonnette, plantes…).
   Le relancer refait **seulement** ses propres meubles : ce que tu as ajouté toi-même reste.
4. Habille (façade de la banque, affiche du plan, plaque en laiton : nœuds « TA TEXTURE ICI »),
   puis reprends à l'étape 4 ci-dessus (F12, Ctrl + S, `mesurer_zones.py`).

---

## 4. Faire un titre chromé

1. Ouvre `travail/blender/titre.blend`.
2. Clique sur le texte, **Tab**, tape le nouveau texte (en minuscules), **Tab**.
3. Onglet **Scripting** → `outils/blender/titre_chrome.py` → **▶** (il recadre tout seul).
   Si le script était déjà ouvert : **Alt + R** pour le recharger d'abord.
4. **F12** → **Image > Save As** → `images/musee/interface/<nom>.png`.
5. **Ctrl + S**.

| Titre | Nom du fichier |
|---|---|
| qui sommes-nous (titre « La Gnaque ») | `titre-presentation.png` |
| plan du musée | `titre-plan.png` |
| travaux de garl | `titre-travaux-garl.png` |
| ses travaux (secours pour un nouveau membre) | `titre-travaux.png` |

Les réglages (couleurs, épaisseur, angle, ombre des côtés) sont en haut du script.

---

## 5. Ajouter ou changer une texture de salle

1. Prends l'image d'origine (photo perso, ou ambientCG : le fichier `_Color.jpg`).
2. Photoshop : réduis à **256 × 256**, et si elle doit se répéter, *Filtre > Autre > Translation*
   (moitié de la taille, *Répartir sur les bords*) pour effacer les raccords.
3. Enregistre en PNG dans `travail/blender/textures/` (et le `.psd`, si tu as des calques, dans `travail/photoshop/`).
4. Blender, onglet **Shading** : clique sur l'objet, choisis le matériau (menu **Slot**),
   **Open** dans le nœud « TA TEXTURE ICI », et relie **Color** à **Base Color** si ce n'est pas fait.
5. **Ctrl + S**.

---

## 6. Ajouter une œuvre

Dans `/admin` (le tableau de bord du site) : *Projets > ajouter*. Remplis :
- **Titre**, **Année**, **Date de tri** (ex. `2026-05`), **Description**, **Image de couverture** ;
- **Disciplines** (une ou plusieurs) et **Durée** (ex. `3:24`, films et musique seulement) ;
- **Équipe** : pour chaque membre, le **Rôle (texte affiché)** et les **Rôles** à cocher.

Enregistrer = c'est publié sur lagnaque.fr une ou deux minutes après.

---

## 7. Ajouter un membre

Dans `/admin` : *Membres > ajouter*. Remplis :
- **Identifiant** : `membre4`, puis `membre5`… **Unique, et à ne jamais changer ensuite** :
  les œuvres s'en servent pour savoir qui a participé.
- **Nom**, **Disciplines** (ex. « Vidéo, photo »), **Présentation**, **Photo** (JPG ~800 px, voir 2),
  **Liens** (Instagram…).

Le nouveau membre apparaît **tout seul** : carte sur l'accueil du site classique, sa page,
sa salle dans le musée (numérotée dans l'ordre de la liste), et dans le choix « Membre »
de l'équipe des œuvres. Ensuite, quand tu veux :
- sa salle en 3D : `travail/blender/salle-<son nom>.blend` (voir 3) ;
- son titre chromé : `titre-travaux-<son nom>.png` (voir 4).

---

## 7 bis. Le son du musée

- **Régler** (volumes, nombre de pas, vitesse de marche, durée du noir à la porte…) : tout est
  en haut de `musee/son.js`, avec une explication à côté de chaque chiffre. Change, enregistre,
  recharge le musée (Ctrl + F5) et **clique une fois** : le son ne démarre qu'au premier clic.
- **Ajouter ou changer un son** : dépose l'original dans `travail/sources/sons/` et dis à Claude
  ce qu'il doit faire (porte, clic, ambiance d'une salle…) : il le convertit en `.mp3` dans
  `sons/musee/`. Plusieurs fichiers pour un même rôle = le site en tire un au hasard.
- **« Son : oui / non »**, en bas du menu de gauche des fenêtres, coupe tout ; le navigateur
  s'en souvient.

- **Le bruit du lecteur de CD-ROM** (l'écran noir juste après l'intro) : il suffit de déposer un
  son nommé `lecteur-cd.mp3` dans `sons/musee/` (ou un `.wav` dans `travail/sources/sons/`, Claude le
  convertit) ; il se branche tout seul. La durée du noir se règle dans `LECTEUR`, en bas de `musee/musee.js`.
- **Les souris d'époque** (flèche, main, sablier) : les trois règles en haut de `musee/musee.css`.
  Pour retoucher la main : `images/musee/main.png` dans Photoshop, Crayon 1 px, noir et blanc seulement.

Les `.mp3` de `sons/musee/` partent en ligne avec le site ; les originaux `.wav` restent sur ton ordinateur.

---

## 7 ter. La boutique (le portant de l'accueil)

Tout se règle en haut de `musee/musee.js`, dans la liste `BOUTIQUE`.

1. **Les photos** des t-shirts : carrées (environ 1000 × 1000), en `.jpg`, dans
   `images/musee/boutique/`. Une série de photos par couleur (face, dos…).
2. **Le t-shirt** : remplace « T-shirt exemple » par le vrai nom, le prix (ex. `"20 €"` ;
   vide = « Prix sur demande »), les tailles, le texte, et pour chaque couleur les noms des photos.
   Pour un 2e t-shirt, copie tout le bloc `{ … },` (la grille apparaît dès 2 t-shirts).
3. **« NOUVEAU ! »** : `nouveau: true` dans le t-shirt ; efface-le pour retirer l'étiquette.
4. **Ouvrir la boutique** : dans `data/boutique.json`, `"ouverte": false` → `true` (sinon elle affiche « BIENTÔT ! »).

Les commandes arrivent par mail sur contact@lagnaque.fr (pas de paiement sur le site).

## 7 quater. L'ouverture de l'accueil (le coup de mâchoire)

Les réglages sont en haut de `accueil.js`, dans `FOND` :

- `force` : le logo plus ou moins clair en haut de page (0 = invisible, 1 = blanc), `forceBas` : quand on descend ;
- `vitesse` : la vitesse des nuages qui remplissent et vident les dents ;
- `eclat` : la durée de l'éclatement, en millisecondes ;
- `souris` : la taille de la lueur autour de la souris (0 = sans) ;
- `largeur` et `hauteur` : la taille des caractères.

L'ouverture ne se joue qu'une fois par visite : pour la revoir, ouvre le site dans un **nouvel onglet**.

Le nom des membres s'écrit dans le logo : leur place se règle en haut de `noms-logo.js`, dans `NOM`.
Nouveau membre : son nom s'écrit tout seul avec des lettres de secours ; pour avoir l'écriture du logo, l'ajouter dans
`outils/noms_logo.ps1` et lancer ce script (ou me le demander).
« LA GNAQUE » reste affichée ; un nom ne s'écrit dans le logo que quand la souris est dessus.

Au clic sur un nom, les lettres avalent l'écran : réglages en haut de `vague.js`, dans `VAGUE`
(`aller` et `retour` = les durées en millisecondes, `bord` = la largeur du bord effiloché).

Le fond des pages membre, projet et boutique : réglages en haut de `fond.js`, dans `FOND`
(`force` = le nom en grand, `forceImage` = l'image d'un projet, plus petit = plus discret).

Sur ordinateur, les photos sont tout en lettres et se révèlent au survol : réglages `LETTRES` dans `photos.js`.
Sur téléphone, les photos arrivent écrites en lettres : réglages en haut de `photos.js`, dans `PHOTOS`
(`ligne` = la hauteur de l'écran où la photo se révèle, `force` = plus petit, plus discret).

## 8. Quand quelque chose ne marche pas

| Ce que tu vois | La cause habituelle |
|---|---|
| Blender lance « l'ancien » script | Il garde sa copie : **Alt + R** (ou résoudre le conflit) |
| Mes réglages Blender ont disparu | Oubli de **Ctrl + S** après le rendu |
| Une image n'apparaît pas sur le site | Nom de fichier ou dossier différent (minuscules, tirets) |
| Le site n'a pas changé | Recharge avec **Ctrl + F5** |
| Les zones sont décalées | Relancer `mesurer_zones.py` après le dernier rendu |
| Le site ne s'ouvre pas | Le serveur n'est pas lancé (voir 1) |
| Photoshop : où est le mode « Écran » ? | Il s'appelle **Superposition** en français |

Plan du dossier : `ORGANISATION.md`. Carnet de bord pour Claude : `CLAUDE.md`.
