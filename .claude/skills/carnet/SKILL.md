---
name: carnet
description: Tenir à jour le carnet de bord du projet La Gnaque (CLAUDE.md et les skills .claude/skills/) et conseiller l'utilisateur sur sa consommation de tokens. À charger quand une étape se termine, quand la discussion s'allonge, avant de proposer une nouvelle discussion, ou quand l'utilisateur demande de « mettre à jour le carnet ».
---

# Mettre à jour le carnet

Le carnet remplace l'historique des discussions : une nouvelle discussion ne sait que ce qui y est
écrit. Il est découpé ainsi :

| Fichier | Contenu | Chargé |
|---|---|---|
| `CLAUDE.md` | le projet, comment travailler avec l'utilisateur, les règles de sécurité, où on en est, à faire | toujours |
| `.claude/skills/musee-blender/` | Blender : décisions visuelles, scripts, zones, pièges | à la demande |
| `.claude/skills/musee-site/` | code, données, `/admin`, parcours, fenêtre du pupitre | à la demande |
| `.claude/skills/musee-son/` | le son du musée : `son.js`, fichiers, droits des sons Myst | à la demande |
| `.claude/skills/mise-en-ligne/` | Git, publication, `/admin` en ligne, poids des images | à la demande |
| `.claude/skills/carnet/` | ce mode d'emploi | à la demande |

`historique.md` (à côté de ce fichier) = l'ancien carnet complet, archivé le 23 décembre 2026 : y ajouter
le détail d'une étape finie au lieu de le garder dans `CLAUDE.md`, qui doit rester sous 10 Ko environ.

Documents pour l'utilisateur (à garder à jour aussi quand une façon de faire change) :
`GUIDE.md` (gestes courants), `ORGANISATION.md` (plan du dossier), `MISE-EN-LIGNE.md` (plan de publication).

## Comment mettre à jour

1. `CLAUDE.md` reste **court** (il coûte des tokens à chaque message) : seulement ce qui sert
   à presque chaque réponse. Mettre à jour « Où on en est » (date, branche, commits, ce qui
   n'est pas commité) et « À faire » (retirer ce qui est fait, garder l'ordre).
2. Le détail va dans le skill du sujet : une décision prise, un piège rencontré, un nouveau
   script, une question ouverte (ou sa réponse). Une information à un seul endroit.
3. Dates en absolu (« le 16 novembre 2026 », jamais « hier »). Vérifier les faits (git log,
   fichiers présents) plutôt que recopier de mémoire.
4. Si un nouveau domaine apparaît (ex. le son du musée), créer un skill
   `.claude/skills/<nom>/SKILL.md` avec un `description` qui dit **quand** le charger, et
   l'ajouter au tableau ci-dessus et à la liste de `CLAUDE.md`.
5. Ne pas commiter le carnet sans qu'il le demande (comme le reste).
6. **Titre de la discussion** (demandé le 22 novembre) : à chaque fin de discussion, renommer la
   discussion en cours (`set_session_title` avec `self`) au format « JJ/MM · sujet » (ex.
   « 22/11 · Rangement du dossier »), d'après ce qui a vraiment été fait, et la ranger dans le
   groupe « La Gnaque » de la barre latérale si elle n'y est pas.

## Fin de discussion : tout ranger (demandé le 23 décembre 2026)

Dès qu'il dit que c'est fini, sans attendre qu'il le demande :

1. Titre et groupe « La Gnaque » (point 6 ci-dessus).
2. Carnet et mémoire à jour : ce qui est fait, ce qui reste.
3. Git : supprimer les branches locales déjà fusionnées dans `main` (`git branch -d`, jamais `-D`), signaler
   ce qui n'est pas commité. Commit et push : toujours avec son accord.
4. Fichiers temporaires créés pendant la discussion : les enlever. Ses fichiers à lui : demander avant.
5. Finir par un bilan de quelques lignes.

## Conseils de consommation (de soi-même, en une ligne, au bon moment, pas à chaque message)

- Proposer une **nouvelle discussion** quand celle-ci s'allonge ou qu'une étape se termine —
  après avoir mis à jour le carnet.
- Une phrase plutôt qu'une capture d'écran quand ça suffit.
- Grouper les demandes dans un seul message.
