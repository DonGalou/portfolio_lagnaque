# La Gnaque — carnet de bord pour Claude

Ce carnet remplace l'historique des discussions précédentes. Il est volontairement court : le
détail est dans les **skills** (`.claude/skills/`), à charger selon le sujet (liste en bas).
État au **27 décembre 2026**.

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
- **À chaque fin de discussion** : tout ranger de soi-même, sans attendre qu'il le demande (skill `carnet`,
  « Fin de discussion »).
- Il surveille sa consommation : lui donner **de soi-même**, en une ligne et au bon moment, des
  conseils pour économiser des tokens (skill `carnet`). Pas à chaque message.

## Sécurité (toujours)

- `main` = **lagnaque.fr** : tout push sur `main` publie. Ne rien changer sur `main`, ne rien pousser
  sur GitHub sans son accord explicite. Commiter seulement quand il le demande.
- **Les membres écrivent directement sur `main`** par le `/admin` : `git fetch` + avance rapide avant
  de travailler et avant chaque fusion. Jamais de force ; retour en arrière = `git revert`
  (repères : tags `site-simple` et `avant-musee`).
- À chaque retouche d'un `.css` ou `.js`, changer le numéro `?v=AAAAMMJJ` **partout** (actuel : `20270117`).
- Le dépôt est public : aucun mot de passe, clé ou e-mail dans les fichiers.
- `outils/blender/salle_modele.py` **efface toute la scène** : jamais dans une salle aménagée.

## Où on en est

- **En ligne depuis le 19 décembre** : le site classique (sobre, sans rapport avec le musée), l'entrée en
  CD-ROM sur l'accueil, le musée (hall, plan, salles des membres avec la télé Komet et sa télécommande,
  salle d'une œuvre, boutique « BIENTÔT ! »), le son, `404.html`, l'aperçu de partage.
- **`/admin`** : comptes nom + mot de passe (Sveltia CMS Additions, Worker Cloudflare). Lui = `lescrocs`
  (administrateur) ; `garl`, `niemar`, `vieille-branche` éditeurs. **Premier enregistrement d'un membre
  le 23 décembre** : Garl, « Pays Basque et les amis », arrivé en ligne et vérifié.
- **Concept du musée** : il **était dingue** autrefois, **le temps l'a rendu fade et vide** ; la pochette
  du CD-ROM date de la grande époque et vend du rêve, sans ironie.
- **Teaser** (`..\teaser\`, hors du dépôt) : boîtier 3D, jaquette, « économiseur DVD » After Effects.
- **Rangement du 23 décembre** (branche `rangement/decembre`) : ce carnet raccourci, `_redirects`
  (cache les fichiers de travail aux visiteurs de lagnaque.fr), discussions renommées et rangées.
- **Enregistrement par le `/admin` revérifié le 23 décembre** après la sécurité : en ligne en 2 minutes environ.
- **Sécurité, 23 décembre** (en ligne `5397752`) : audit, corrections, `main` protégée sur GitHub (ni suppression
  ni écrasement). Règles à suivre dans le skill `mise-en-ligne`. Suite notée hors du dépôt, qui est public.
- **Plan du site pour Google, 23 décembre** (en ligne `ce6a11c`, vérifié) : `/sitemap.xml` fabriqué tout seul
  d'après `data/`, et `robots.txt` (skill `mise-en-ligne`).
- **24 décembre, en ligne (`a4bf49f`), validé par lui sur son téléphone** (skill `musee-site`) : accueil classique (coup de
  mâchoire, logo en lettres, vague de lettres au lieu du câble blanc) ; un seul appui suffit sur téléphone ; musée sur
  téléphone (petit écran en haut, boutons ou projets en bas, vidéos dans YouTube, mot « mieux sur ordinateur »).

- **Pages membre, projet et boutique, 24 décembre** (en ligne `4240088`, vérifié ; skill `musee-site`) : fond en petites
  lettres (`fond.js`) : nom du membre, image du projet, « Bientôt ». Mentions inchangées. Vu par lui sur son
  téléphone le 27 décembre (« pas mal »). Si le fond qui bouge pendant une vidéo le gêne un jour : le figer sur les pages projet.
- **Musée en fenêtre étroite sur ordinateur, 24 décembre** : hall entier, télécommande réduite (en ligne `08780ec`, vérifié ; skill `musee-site`).
- **Site classique sur téléphone, 24 décembre** (en ligne `491721e`, vérifié ; skill `musee-site`) : les photos arrivent écrites
  en lettres (`photos.js`), nouvelle disposition des pages accueil, membre et projet. Vu par lui sur son téléphone le 27 décembre : « pas mal ».
- **Photos en noir et blanc, 24 décembre** (skill `musee-site`) : couleur au survol, ou au milieu de l'écran sur téléphone. Phrase d'accueil raccourcie à sa demande (« le faire avec la gnaque » : gênant). En ligne (`494c1a9`, vérifié).
- **Photos tout en lettres sur ordinateur, 24 décembre** (skill `musee-site`) : lettres grises, la photo au survol ; portrait de Garl
  éclairci. En ligne.

- **Noms des membres dans le logo, 26 décembre** (en ligne ; skill `musee-site`) :
  les noms sous le logo, façon terminal, plus de photos des membres, « LA GNAQUE » devient le nom au survol (« c'est bien »).

- **Fluidité, 27 décembre** (en ligne ; skill `musee-site`) : lettres des fonds recopiées en pixels (`lettres.js`) ; arrivée sur un membre : son grand nom seul, puis les photos une fois chargées.
- **Google et partage, 27 décembre** : Search Console validé par lui, sitemap lu (24 pages) ; les 24 pages vérifiées en ligne (titre,
  description, adresse officielle) ; aperçu WhatsApp d'un projet vu par lui, « c bon » (skill `mise-en-ligne`).
- **Relais de connexion du `/admin`, 27 décembre** : passé en 1.5.0, en service ; connexion confirmée par lui.
- **Story Instagram, 27 décembre** (validée par lui) : une seule ligne de symboles qui devient `www.lagnaque.fr`, 7 s, sans son. Vidéo `..\teaser\story-ligne.mp4`,
  page `essais/story.html`, export `node outils/story_video.js ../teaser/nom.mp4`. Refusés : mâchoire et photos du site, adresse géante en symboles : il veut **simple**.

## Choix faits : ne pas les reproposer

- Accueil classique : pas de liste numérotée des projets (carrousel gardé), **pas de photos des membres**, leurs noms sous le logo (26 décembre).
- Accueil : LA GNAQUE reste affichée, un nom seulement au survol ; **pas de défilement automatique des noms** (26 décembre).
- Pas de bloc « Travailler avec nous / nous rejoindre » : ils préfèrent d'abord rencontrer les gens, et voir si ça matche.
  Pas de champ « Avec / merci à » (27 décembre).
- Grain animé : sans. Komet : images fixes, pas d'extraits vidéo. Fenêtre YouTube en grand : gardée.
- Écran pixellisé de la borne : gardé. Tableaux du hall : pas cliquables. Tri « Sélection » : retiré.
- Par-dessus la scène, seulement « ◀ Retour » et le cartel. Télécommande toujours à l'écran, sauf sur téléphone (24 décembre).
- Flèches vertes ▼ qui clignotent dans le musée : retirées, ne pas les remettre.
- Sons de *Myst / Uru* gardés (droits de Cyan : risque dit une fois, ne pas insister) ; idem « Garl »
  comme responsable de publication. Le malaise vient du **surnaturel**, hall clair.
- Pas de montage mêlant photo floue, tableau et rendu 3D (« fait photomontage »).

## À faire

1. **Textes** : 3 bios et 16 descriptions d'œuvres, à écrire **par les membres** dans le `/admin` (les
   textes provisoires sont masqués en ligne). Rôles et titre de la série photo de Vieille Branche à confirmer.
2. **Boutique**, quand les t-shirts existeront : photos des deux couleurs, nom, prix, puis
   `"ouverte": true` dans `data/boutique.json` (sert au musée et au site classique).
3. **Bruit du lecteur de CD-ROM** (Freesound, CC0, trouvé par lui) → `sons/musee/lecteur-cd.mp3`,
   se branche tout seul. Si envie : `fermer.mp3`, ambiances par salle.
4. Images ajoutées par le `/admin` : souvent lourdes (celle de Garl, allégée le 23 décembre), les passer dans
   `outils/alleger_images.ps1` puis changer leur chemin dans `data/projets.json`.
5. Plus tard : porte gothique (après la balade photo), poussières de la jaquette, textes du rond du CD,
   disciplines sous les cartes des membres.
6. **Search Console** : regarder avec lui « Indexation → Pages » vers le 3 janvier 2027. Lien lagnaque.fr à mettre dans les bios Instagram et YouTube.
7. **Navigateurs** : Safari testé par lui sur un Mac (dit le 27 décembre). Firefox 162 : testé le 27 décembre, tout marche ;
   seul le ciel des salles du musée y est moins fluide (mesuré en mode invisible, à confirmer à l'œil).

Questions ouvertes : esthétique de la fenêtre du pupitre, texte de présentation (skill `musee-site`).
Détail et raisons des décisions passées : `.claude/skills/carnet/historique.md` (à ouvrir si besoin seulement).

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
