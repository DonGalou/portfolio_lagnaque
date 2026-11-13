"""
MESURER LES ZONES — La Gnaque
=============================

Calcule où se trouvent les zones cliquables (Ecran, Pupitre, et tout objet
que tu ajoutes dans la collection "Zones cliquables") dans l'image rendue,
en POURCENTAGES. C'est ce dont le site a besoin pour poser la vidéo et les
zones cliquables exactement au bon endroit, quelle que soit la taille de l'écran.

COMMENT L'UTILISER
  1. Ouvre ta salle (ex. salle-garl.blend) et enregistre-la
  2. Onglet "Scripting" > Ouvrir > ce fichier > ▶
  3. Le résultat apparaît dans l'éditeur de texte sous le nom "zones.json",
     et il est aussi enregistré à côté de ton fichier .blend.
     Envoie-le-moi (copier-coller ou le fichier).

Ce script ne modifie rien dans ta scène.
"""

import json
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

# dans l'éditeur de texte de Blender
texte = bpy.data.texts.get("zones.json") or bpy.data.texts.new("zones.json")
texte.clear()
texte.write(texte_json)

# et à côté du fichier .blend, s'il est enregistré
if bpy.data.filepath:
    chemin = bpy.path.abspath("//zones.json")
    with open(chemin, "w", encoding="utf-8") as f:
        f.write(texte_json)
    print("Enregistré :", chemin)

print(texte_json)
