---
name: musee-son
description: Le son du musée La Gnaque — ambiance en boucle, clics, ouverture des fenêtres, porte et marche entre les salles, détails surnaturels, bouton Son (musee/son.js), fichiers dans sons/musee/ et travail/sources/sons/, conversion avec ffmpeg, droits des sons (Myst). À charger dès qu'on parle de son, de bruit, d'ambiance, de musique ou de pas dans le musée.
---

# Le son du musée

Fait le 24 novembre 2026, commité (`1775faf`, branche `essais/planche-style`).

## Comment ça marche

- **`musee/son.js`**, chargé avant `musee.js`. Tous les réglages sont **en haut** (noms de
  fichiers, volumes, timings) : l'utilisateur peut les changer lui-même. Moteur : Web Audio
  (`AudioContext`), créé au **premier geste** du visiteur (clic, touche) : avant, les navigateurs
  interdisent le son. Un fichier absent = ce son reste muet, sans erreur (juste un 404 en console).
- Ce que `musee.js` appelle : `Son.lieu(scene)` à chaque lieu (choix de l'ambiance) ;
  `Son.marcher(sens)` et `Son.noir(sens)` au changement de lieu ; `Son.jouer("ouvrir"/"fermer")`
  dans `ouvrir()` / `fermer()` (pas de « fermer » quand `toutFermer` change de lieu) ;
  `Son.baisser(true/false)` à l'ouverture et à la fermeture d'une vidéo YouTube (l'ambiance s'efface).
- **Ambiance** : `AMBIANCES` (une boucle par nom de scène, sinon `defaut`), fondu de 1,5 s
  entre deux ambiances. Le silence que le `.mp3` ajoute au début et à la fin est sauté
  automatiquement (`bornes`) pour que la boucle ne fasse pas de « trou ».
- **Clic** : un écouteur global joue `clic` sur `.zone-bouton`, liens et boutons des fenêtres
  (sauf la croix) et liens de la barre.
- **Porte + marche** (son idée) : au changement de lieu, la porte sonne **dans le noir**, puis
  4 pas (`MARCHE`), tirés au hasard parmi 5, jamais deux fois le même, avec une légère variation
  de hauteur, de volume et de rythme ; le dernier est plus doux. **Sens** (sa correction) :
  `entrer` = porte qui s'**ouvre** (hall → salle → œuvre, et salle → autre salle), `sortir` =
  porte qui se **ferme** (retour en arrière). Profondeur calculée dans `aller()` : hall 0,
  salle 1, œuvre 2 (`profondeurPrecedente`).
- **Noir pendant la porte** (sa demande) : `PORTE.noir` (1,2 s) ; `aller()` garde le voile noir
  jusqu'à `finDuNoir`, la salle se prépare dessous. Son coupé : fondu normal de 0,25 s.
- **Surnaturel** : un son au hasard toutes les 30 à 90 s, très bas, un peu à gauche ou à
  droite (`StereoPanner`), jamais pendant une vidéo ni onglet caché.
- **« Son : oui / Son : non »** : dernière entrée du menu des fenêtres (`MENU` dans `musee.js`,
  `Son.basculer()` / `Son.etiquette()`) ; plus de bouton dans la barre depuis le 24 novembre
  (le moins possible par-dessus la scène). Mémorisé dans `localStorage` (`musee-son`).
  Onglet caché = moteur suspendu.

## Les fichiers

Originaux (WAV) dans `travail/sources/sons/`, versions du site en `.mp3` dans `sons/musee/`,
converties par Claude avec **ffmpeg** (installé, par WinGet) :

| Site (`sons/musee/`) | Original |
|---|---|
| `ambiance-hall.mp3` (45 s, stéréo, 128k) | `psnlAmbNight_Loop-Left` + `-Right` réunis (`join` ffmpeg) |
| `pas-1` à `pas-5.mp3` | `DirtWalk01` à `05` |
| `clic-1`, `clic-2.mp3` | `main_menu_click1`, `2` |
| `ouvrir.mp3` (ouverture des fenêtres) | `mystDoor-Button_Press` |
| `porte-ouvrir.mp3` / `porte-fermer.mp3` | `tldnSlaveOfficeDoorOpen01` / `Close01` |
| `surnaturel-1.mp3` (grenouilles), `surnaturel-2.mp3` (créature) | `tldnExteriorRandomFrogs04`, `xBahroTimid16` |

Pas encore de son pour la fermeture des fenêtres (`fermer.mp3`), ni d'ambiance propre aux salles.

**Bruit du lecteur de CD-ROM** (20 décembre 2026, code en ligne, **fichier pas encore trouvé**) :
`BRUITS.lecteur` → `lecteur-cd.mp3` (volume 0.7), joué par l'écran du lecteur juste après l'intro
(skill `musee-site`). À chercher **par lui** sur Freesound (« cd-rom drive », « cd drive spin up »,
filtre Creative Commons 0), 3 à 5 s : moteur qui démarre + clics de la tête. Comme on arrive d'un clic
sur le boîtier (même site), `Son.essayerSansGeste()` crée le moteur sans attendre de geste : Chrome et
Edge devraient jouer (pas encore vérifié), Safari / Firefox restent muets jusqu'au premier clic.
Conséquence voulue : sur Chrome, l'ambiance de nuit démarre aussi sous l'écran noir.

## Droits : à savoir

Ces sons viennent des jeux **Myst / Uru (Cyan)**, trouvés via sounds.spriters-resource.com
(sons extraits de jeux du commerce, sans licence). L'utilisateur les aime et veut les garder pour
le vrai site (« qqn les mettra dans le site »). Claude lui a dit honnêtement le risque, une fois
et sans insister, et proposé de demander l'accord de Cyan par mail (aide à la rédaction possible)
ou de trouver des équivalents CC0 (Freesound, filtre « Creative Commons 0 ») sous les mêmes
noms de fichiers. **Le 24 novembre, à sa demande explicite, les `.mp3` de `sons/musee/` ont
été commités et poussés** sur la branche d'essai (aperçu Cloudflare avec le son). Les `.wav`
d'origine (`travail/sources/sons/`) restent hors de Git (lourds). Sujet clos : ne plus en reparler
sauf s'il le demande ; rappel avant toute fusion dans `main` seulement s'il pose la question.

## Vérifier sans entendre

Claude n'entend rien : dans l'aperçu, remplacer `AudioBufferSourceNode.prototype.start` par une
version qui note la durée du son et son départ (`w - context.currentTime`), puis changer
`location.hash`. Il faut d'abord un **vrai clic** (outil `computer`) pour réveiller le moteur.
L'utilisateur laisse souvent le son **coupé** dans l'aperçu : le remettre pour le test, puis le
recouper.
