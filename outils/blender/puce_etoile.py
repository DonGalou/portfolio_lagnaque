"""
PUCE ÉTOILE CHROMÉE — La Gnaque
===============================

Fabrique une étoile à 5 branches en relief, lui donne LE MÊME chrome que tes titres
(matériau "Chrome titre" et environnement repris tels quels dans travail/blender/titre.blend)
et prépare le rendu : 256 x 256, fond transparent, couleurs "Standard".
Tu la réduis ensuite à 48 x 48 dans Photoshop (affichée en 24 x 24 sur le site).

Le script n'efface que l'étoile et la caméra qu'il a lui-même créées.

COMMENT L'UTILISER
  1. Dans Blender : File > New > General, supprime le cube (X), puis
     File > Save As > travail/blender/puce.blend (dans le même dossier que titre.blend)
  2. Onglet "Scripting" > Open > ce fichier > ▶ (Run Script)
  3. Regarde à travers la caméra (icône caméra), puis F12
  4. Image > Save As > travail/photoshop/puce-grande.png
     (la grande version ; la petite puce.png se fait dans Photoshop)

Pour changer la forme ou l'angle : modifie les RÉGLAGES ci-dessous et relance (▶).
"""

import math
import os
import bpy
from mathutils import Vector

# ---------------------------------------------------------------
# RÉGLAGES
# ---------------------------------------------------------------
BRANCHES = 5
CREUX = 0.55             # rayon intérieur / rayon extérieur : plus petit = branches plus fines
                         # (0.55 = étoile trapue, qui reste lisible une fois réduite en 48 px)
EPAISSEUR = 0.15         # Extrude : l'épaisseur de l'étoile
BISEAU = 0.12            # Bevel Depth : les bords arrondis qui attrapent les reflets
                         # (large exprès : un biseau fin disparaît à la réduction)
BISEAU_RESOLUTION = 4
INCLINAISON = 0          # degrés : fait pencher l'étoile (ex. -12 = penchée vers la droite)

ANGLE_HAUT = 12          # degrés : la caméra regarde un peu d'en haut (on voit l'épaisseur)
ANGLE_COTE = 10          # degrés : un peu de côté (on voit un flanc)
FOCALE = 50
RESOLUTION = 256
MARGE = 1.12             # un peu d'air autour de l'étoile

MARQUE = "puce_etoile"   # pour reconnaître (et ne remplacer que) ce que ce script a créé


# ---------------------------------------------------------------
scene = bpy.context.scene

if not bpy.data.filepath:
    raise SystemExit("Enregistre d'abord ce fichier sous travail/blender/puce.blend (File > Save As).")
if os.path.basename(bpy.data.filepath).lower() != "puce.blend":
    raise SystemExit("Ce script se lance dans travail/blender/puce.blend seulement (pas dans un titre ni une salle).")

chemin_titre = os.path.join(os.path.dirname(bpy.data.filepath), "titre.blend")
if not os.path.exists(chemin_titre):
    raise SystemExit("titre.blend introuvable : puce.blend doit être dans le dossier travail/blender/.")

# --- 0. on retire l'étoile et la caméra d'un lancement précédent ----
for o in [o for o in scene.objects if o.get("la_gnaque") == MARQUE]:
    bpy.data.objects.remove(o, do_unlink=True)

# --- 1. le chrome des titres, repris dans titre.blend ---------------
mat = bpy.data.materials.get("Chrome titre")
monde = next((w for w in bpy.data.worlds if w.get("la_gnaque") == MARQUE), None)
with bpy.data.libraries.load(chemin_titre, link=False) as (source, ici):
    if mat is None:
        if "Chrome titre" not in source.materials:
            raise SystemExit("Pas de matériau 'Chrome titre' dans titre.blend : relance titre_chrome.py dedans.")
        ici.materials = ["Chrome titre"]
    if monde is None:
        ici.worlds = list(source.worlds[:1])
mat = bpy.data.materials.get("Chrome titre")
if monde is None and ici.worlds:
    monde = ici.worlds[0]
    monde["la_gnaque"] = MARQUE
if monde:
    scene.world = monde

# --- 2. l'étoile : un contour plat, extrudé et biseauté --------------
courbe = bpy.data.curves.new("Étoile", "CURVE")
courbe.dimensions = "2D"
courbe.fill_mode = "BOTH"
courbe.extrude = EPAISSEUR
courbe.bevel_depth = BISEAU
courbe.bevel_resolution = BISEAU_RESOLUTION
ligne = courbe.splines.new("POLY")
pointes = BRANCHES * 2
ligne.points.add(pointes - 1)
for i in range(pointes):
    angle = math.pi / 2 + i * math.pi / BRANCHES        # une pointe en haut
    r = 1.0 if i % 2 == 0 else CREUX
    ligne.points[i].co = (r * math.cos(angle), r * math.sin(angle), 0, 1)
ligne.use_cyclic_u = True
courbe.materials.append(mat)

etoile = bpy.data.objects.new("Étoile", courbe)
etoile["la_gnaque"] = MARQUE
etoile.rotation_euler = (0, 0, math.radians(INCLINAISON))
scene.collection.objects.link(etoile)

# --- 3. la caméra : devant l'étoile, un peu au-dessus et de côté ------
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
# les vrais sommets (la boîte englobante d'une courbe n'est pas fiable)
maillage = etoile.evaluated_get(deps).to_mesh()
points = [etoile.matrix_world @ v.co for v in maillage.vertices]
centre = sum(points, Vector()) / len(points)
rayon = max((p - centre).length for p in points)

camera = bpy.data.objects.new("Caméra étoile", bpy.data.cameras.new("Caméra étoile"))
camera["la_gnaque"] = MARQUE
scene.collection.objects.link(camera)
scene.camera = camera
camera.data.lens = FOCALE
camera.data.sensor_fit = "HORIZONTAL"
camera.data.sensor_width = 36

th, tc = math.radians(ANGLE_HAUT), math.radians(ANGLE_COTE)
direction = Vector((math.cos(th) * math.sin(tc), math.sin(th), math.cos(th) * math.cos(tc)))
scene.render.resolution_x = scene.render.resolution_y = RESOLUTION   # avant de cadrer
from bpy_extras.object_utils import world_to_camera_view


def placer(distance):
    camera.location = centre + direction * distance
    camera.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
    bpy.context.view_layer.update()


def mesurer():
    """Où tombe l'étoile dans l'image : (gauche, droite, bas, haut), de 0 à 1."""
    pts = [world_to_camera_view(scene, camera, p) for p in points]
    return (min(p.x for p in pts), max(p.x for p in pts),
            min(p.y for p in pts), max(p.y for p in pts))


# première estimation, puis on recentre et on avance jusqu'à remplir l'image
distance = rayon / math.tan(math.atan(18 / FOCALE))
camera.data.shift_x = camera.data.shift_y = 0
for _ in range(12):
    placer(distance)
    g, d, b, h = mesurer()
    camera.data.shift_x += (g + d) / 2 - 0.5
    camera.data.shift_y += (b + h) / 2 - 0.5
    bpy.context.view_layer.update()
    g, d, b, h = mesurer()
    distance *= max(d - g, h - b) * MARGE
placer(distance)
etoile.evaluated_get(deps).to_mesh_clear()

# --- 4. le rendu ----------------------------------------------------
for moteur in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = moteur
        break
    except TypeError:
        pass
scene.render.resolution_x = scene.render.resolution_y = RESOLUTION
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"

print("Étoile prête : regarde à travers la caméra, puis F12.")
