"""
MESURER LES ZONES — La Gnaque
=============================

Calcule où se trouvent les zones cliquables (Ecran, Pupitre, et tout objet
que tu ajoutes dans la collection "Zones cliquables") dans l'image rendue,
en POURCENTAGES. C'est ce dont le site a besoin pour poser la vidéo et les
zones cliquables exactement au bon endroit, quelle que soit la taille de l'écran.

COMMENT L'UTILISER
  1. Ouvre ta salle (ex. travail/blender/salle-garl.blend) et enregistre-la
  2. Onglet "Scripting" > Ouvrir > ce fichier > ▶
  3. Le résultat est enregistré dans data/musee/ du site, sous le nom
     "zones-<nom du fichier>.json" (ex. salle-hall.blend -> zones-salle-hall.json).
     Le site le trouve tout seul : rien à copier.
     (les fichiers .blend doivent être rangés dans le dossier travail/blender/ du site)

LES NOMS DE ZONES QUE LE SITE RECONNAÎT (nom de l'objet dans la collection) :
  Ecran        l'écran du mur (image de l'œuvre)
  Pupitre      ouvre le choix (des salles dans l'accueil, des œuvres chez un membre)
  Accueil      la banque d'accueil : comme le pupitre
  Plan         le plan du musée : ouvre aussi le choix des salles
  Presentation la plaque de présentation du collectif
  (un nom peut finir par .001, .002… : "Plan.001" compte comme "Plan")

Ce script ne modifie rien dans ta scène.
"""

import json
import os
import bpy
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

scene = bpy.context.scene
camera = scene.camera
bpy.context.view_layer.update()
depsgraph = bpy.context.evaluated_depsgraph_get()


def coins_dans_le_monde(obj):
    """Les 8 coins de la boîte qui entoure l'objet."""
    if obj.type == "EMPTY":
        t = obj.empty_display_size
        locaux = [Vector((x, y, z)) for x in (-t, t) for y in (-t, t) for z in (-t, t)]
    else:
        evalue = obj.evaluated_get(depsgraph)
        locaux = [Vector(c) for c in evalue.bound_box]
    return [obj.matrix_world @ c for c in locaux]


def mesurer(obj):
    points = [world_to_camera_view(scene, camera, c) for c in coins_dans_le_monde(obj)]
    derriere = any(p.z <= 0 for p in points)
    xs = [p.x for p in points]
    ys = [1 - p.y for p in points]            # le site compte depuis le HAUT de l'image
    gauche, droite = max(0, min(xs)), min(1, max(xs))
    haut, bas = max(0, min(ys)), min(1, max(ys))
    zone = {
        "gauche": round(gauche * 100, 2),
        "haut": round(haut * 100, 2),
        "largeur": round((droite - gauche) * 100, 2),
        "hauteur": round((bas - haut) * 100, 2),
    }
    if derriere:
        zone["attention"] = "une partie de l'objet est derrière la caméra"
    return zone


collection = bpy.data.collections.get("Zones cliquables")
objets = list(collection.all_objects) if collection else []
if not objets:
    raise SystemExit("Aucune collection 'Zones cliquables' (ou elle est vide).")

resultat = {
    "image": {"largeur": scene.render.resolution_x, "hauteur": scene.render.resolution_y},
    "zones": {obj.name: mesurer(obj) for obj in sorted(objets, key=lambda o: o.name)},
}
texte_json = json.dumps(resultat, indent=2, ensure_ascii=False)

# le nom du fichier suit celui de la scène : salle-hall.blend -> zones-salle-hall.json
if not bpy.data.filepath:
    raise SystemExit("Enregistre d'abord ton fichier .blend (Ctrl + S), puis relance.")
nom_scene = bpy.path.display_name_from_filepath(bpy.data.filepath)
nom_fichier = f"zones-{nom_scene}.json"

# dans l'éditeur de texte de Blender
texte = bpy.data.texts.get(nom_fichier) or bpy.data.texts.new(nom_fichier)
texte.clear()
texte.write(texte_json)

# et dans data/musee/ du site (le .blend est dans travail/blender/, le site est deux dossiers au-dessus)
dossier_site = os.path.dirname(os.path.dirname(os.path.dirname(bpy.data.filepath)))
dossier_zones = os.path.join(dossier_site, "data", "musee")
os.makedirs(dossier_zones, exist_ok=True)
chemin = os.path.join(dossier_zones, nom_fichier)
with open(chemin, "w", encoding="utf-8") as f:
    f.write(texte_json)
print("Enregistré :", chemin)

print(texte_json)
