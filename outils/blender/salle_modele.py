"""
SALLE MODÈLE — La Gnaque
=========================

Construit la scène de base d'une salle du musée, sans plafond :
  - un sol + trois murs, avec épaisseur
  - une caméra verrouillée à hauteur d'yeux (même cadrage pour toutes les salles)
  - rendu 1920 x 1080 (plein écran), fond transparent, couleurs "Standard"
  - une ampoule chaude + un monde sombre
  - deux matériaux (Sol, Murs) prêts à recevoir tes textures, en mode "Closest"
  - deux repères dans la collection "Zones cliquables" :
      Ecran   : l'emplacement de la vidéo, sur le mur du fond
      Pupitre : une boîte invisible à placer autour de ton pupitre
    (le script mesurer_zones.py donne ensuite leur position exacte pour le site)

Le script ne crée AUCUNE image : il prépare une scène vide.
Le mobilier, les textures et le rendu, c'est toi.

COMMENT L'UTILISER
  1. Ouvre Blender > Fichier > Nouveau > General
     (le script efface tout ce qui est dans la scène !)
  2. Onglet "Scripting" en haut > Ouvrir > choisis ce fichier
  3. Clique sur ▶ (Exécuter le script)
  4. Fichier > Enregistrer sous > "salle-modele.blend"

Pour changer les dimensions de TOUTES les salles, modifie les réglages
ci-dessous puis relance le script dans un fichier neuf.
"""

import math
import bpy
import bmesh

# ---------------------------------------------------------------
# RÉGLAGES (en mètres et en degrés)
# ---------------------------------------------------------------
LARGEUR = 3.5           # le long de l'axe X
PROFONDEUR = 5.5        # le long de l'axe Y
HAUTEUR = 3.5           # hauteur des murs (pas de plafond : le ciel se voit au-dessus)
EPAISSEUR_MURS = 0.15

VUE = "face"            # "face" : on est dans la salle, face au mur du fond (3 murs)
                        # "coin" : vue isométrique en coin, 2 murs (fond, gauche)
                        #          (en "coin", remets des dimensions plus petites, ex. 4 x 3 x 2.5)

# --- réglages de la vue "face" : un visiteur debout à l'entrée de la salle ---
FACE_HAUTEUR_YEUX = 1.6 # hauteur de la caméra, en mètres (1.6 = un humain debout)
FACE_ANGLE_X = 90       # 90 = regard horizontal, plus grand = on lève les yeux (plus de ciel)
FACE_FOCALE = 19        # en mm : plus petit = plus grand angle, mur du fond plus petit
FACE_RECUL = -0.3       # position par rapport à l'entrée : négatif = un pas dans la salle,
                        # positif = devant (on voit alors le bord des murs)
FACE_DECALAGE_HAUT = 0.0   # décale le cadre vers le haut sans pencher la caméra
                           # (plus grand = plus de ciel, les murs restent bien droits)

# --- réglages de la vue "coin" (caméra orthographique) ---
ANGLE_CAMERA_X = 60     # inclinaison (60 = vue "jeu vidéo", 54.74 = isométrie pure)
ANGLE_CAMERA_Z = 45     # rotation autour de la pièce
CADRAGE = 8.0           # "Orthographic Scale" : plus grand = pièce plus petite dans l'image

RESOLUTION_X = 1920     # plein écran, format 16/9
RESOLUTION_Y = 1080

# --- repères des zones cliquables ---
ECRAN_LARGEUR = 1.6     # taille de l'écran sur le mur du fond (format 16/9 : 1.6 x 0.9)
ECRAN_HAUTEUR = 0.9
ECRAN_CENTRE_Z = 1.8    # hauteur du centre de l'écran
PUPITRE_POSITION = (0.0, 1.0, 0.0)    # au sol (x, y, z), devant le mur du fond
PUPITRE_TAILLE = (0.7, 0.5, 1.1)      # largeur, profondeur, hauteur

TUILE = 1.0             # une répétition de texture tous les X mètres

COULEUR_AMPOULE = (1.0, 0.78, 0.55)
PUISSANCE_AMPOULE = 150  # watts
COULEUR_MONDE = (0.02, 0.02, 0.025)


# ---------------------------------------------------------------
# 1. On vide la scène
# ---------------------------------------------------------------
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj, do_unlink=True)

scene = bpy.context.scene

def nouvelle_collection(nom):
    col = bpy.data.collections.get(nom) or bpy.data.collections.new(nom)
    if col.name not in scene.collection.children:
        scene.collection.children.link(col)
    return col

# la collection vide créée par défaut ne sert à rien
vide = bpy.data.collections.get("Collection")
if vide and not vide.objects and not vide.children:
    bpy.data.collections.remove(vide)

col_salle = nouvelle_collection("Salle (ne pas toucher)")
nouvelle_collection("Mobilier")   # range ici tout ce que tu ajoutes


# ---------------------------------------------------------------
# 2. Matériaux : Sol et Murs, texture en "Closest" (pixels nets)
# ---------------------------------------------------------------
def materiau(nom):
    mat = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    if bpy.app.version < (5, 0, 0):  # avant Blender 5, il fallait activer les nœuds
        mat.use_nodes = True
    noeuds = mat.node_tree.nodes
    liens = mat.node_tree.links
    bsdf = next((n for n in noeuds if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf is None:
        bsdf = noeuds.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.9   # mat, pas brillant
    if "Specular IOR Level" in bsdf.inputs:
        bsdf.inputs["Specular IOR Level"].default_value = 0.1

    tex = noeuds.new("ShaderNodeTexImage")
    tex.name = tex.label = "TA TEXTURE ICI"
    tex.interpolation = "Closest"
    tex.location = (bsdf.location.x - 350, bsdf.location.y)
    liens.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat

mat_sol = materiau("Sol")
mat_murs = materiau("Murs")


# ---------------------------------------------------------------
# 3. La pièce : sol + mur du fond + mur de gauche (+ mur de droite en vue "face")
#    (le côté tourné vers la caméra est ouvert)
# ---------------------------------------------------------------
L, P, H = LARGEUR / 2, PROFONDEUR / 2, HAUTEUR

maillage = bpy.data.meshes.new("Salle")
bm = bmesh.new()
uv = bm.loops.layers.uv.new("UVMap")

def face(coins, uv_de, index_mat):
    verts = [bm.verts.new(c) for c in coins]
    f = bm.faces.new(verts)
    f.material_index = index_mat
    for loop in f.loops:
        loop[uv].uv = uv_de(loop.vert.co)
    return f

# sol (normale vers le haut)
face([(-L, -P, 0), (L, -P, 0), (L, P, 0), (-L, P, 0)],
     lambda c: (c.x / TUILE, c.y / TUILE), 0)
# mur du fond, en Y+ (normale vers l'intérieur de la pièce)
face([(-L, P, 0), (L, P, 0), (L, P, H), (-L, P, H)],
     lambda c: (c.x / TUILE, c.z / TUILE), 1)
# mur de gauche, en X- (normale vers l'intérieur de la pièce)
face([(-L, -P, 0), (-L, P, 0), (-L, P, H), (-L, -P, H)],
     lambda c: (c.y / TUILE, c.z / TUILE), 1)
# mur de droite, en X+ (seulement en vue "face")
if VUE == "face":
    face([(L, P, 0), (L, -P, 0), (L, -P, H), (L, P, H)],
         lambda c: (-c.y / TUILE, c.z / TUILE), 1)

bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0001)
bm.to_mesh(maillage)
bm.free()

maillage.materials.append(mat_sol)
maillage.materials.append(mat_murs)

salle = bpy.data.objects.new("Salle", maillage)
col_salle.objects.link(salle)

epaisseur = salle.modifiers.new("Epaisseur des murs", "SOLIDIFY")
epaisseur.thickness = EPAISSEUR_MURS
epaisseur.offset = -1          # l'épaisseur part vers l'extérieur
epaisseur.use_even_offset = True


# ---------------------------------------------------------------
# 4. Caméra, verrouillée
#    - vue "face" : avec perspective (sinon les murs de côté seraient
#      vus pile de profil et disparaîtraient)
#    - vue "coin" : orthographique (isométrie)
# ---------------------------------------------------------------
cam_data = bpy.data.cameras.new("Camera")
cam_data.clip_end = 200

if VUE == "face":
    cam_data.type = "PERSP"
    cam_data.lens = FACE_FOCALE
    cam_data.shift_y = FACE_DECALAGE_HAUT
    rx, rz = math.radians(FACE_ANGLE_X), 0
    recul = FACE_RECUL
else:
    cam_data.type = "ORTHO"
    cam_data.ortho_scale = CADRAGE
    rx, rz = math.radians(ANGLE_CAMERA_X), math.radians(ANGLE_CAMERA_Z)
    recul = 30

camera = bpy.data.objects.new("Camera", cam_data)
col_salle.objects.link(camera)
camera.rotation_euler = (rx, 0, rz)

if VUE == "face":
    # le visiteur se tient debout à l'entrée de la salle, au milieu, et regarde le fond
    camera.location = (0, -P - recul, FACE_HAUTEUR_YEUX)
else:
    # on recule la caméra dans l'axe de son regard, vers le centre de la pièce
    dir_x = -math.sin(rz) * math.sin(rx)
    dir_y = math.cos(rz) * math.sin(rx)
    dir_z = -math.cos(rx)
    cible = (0, 0, H * 0.45)  # point visé : un peu au-dessus du sol pour centrer la pièce
    camera.location = (cible[0] - dir_x * recul,
                       cible[1] - dir_y * recul,
                       cible[2] - dir_z * recul)

camera.lock_location = (True, True, True)
camera.lock_rotation = (True, True, True)
scene.camera = camera


# ---------------------------------------------------------------
# 5. Lumière : une ampoule chaude sous le plafond
# ---------------------------------------------------------------
lum_data = bpy.data.lights.new("Ampoule", "POINT")
lum_data.energy = PUISSANCE_AMPOULE
lum_data.color = COULEUR_AMPOULE
lum_data.shadow_soft_size = 0.1
ampoule = bpy.data.objects.new("Ampoule", lum_data)
ampoule.location = (0, 0, H - 0.4)
col_salle.objects.link(ampoule)


# ---------------------------------------------------------------
# 5 bis. Zones cliquables (seulement en vue "face")
#   - Ecran : un rectangle noir collé au mur du fond. Le site posera la
#     vidéo YouTube exactement dessus. Tu peux construire une télé autour,
#     mais garde ce rectangle bien à plat, face à la caméra.
#   - Pupitre : une boîte invisible au rendu (simple repère). Modélise ton
#     pupitre dans "Mobilier", puis redimensionne cette boîte pour qu'elle
#     l'entoure : elle deviendra la zone cliquable sur le site.
# ---------------------------------------------------------------
if VUE == "face":
    col_zones = nouvelle_collection("Zones cliquables")

    # l'écran (un plan noir, légèrement décollé du mur pour éviter qu'ils se mélangent)
    ecran_mesh = bpy.data.meshes.new("Ecran")
    lx, lz = ECRAN_LARGEUR / 2, ECRAN_HAUTEUR / 2
    y_ecran = P - 0.01
    ecran_mesh.from_pydata(
        [(-lx, y_ecran, ECRAN_CENTRE_Z - lz), (lx, y_ecran, ECRAN_CENTRE_Z - lz),
         (lx, y_ecran, ECRAN_CENTRE_Z + lz), (-lx, y_ecran, ECRAN_CENTRE_Z + lz)],
        [], [(0, 1, 2, 3)])
    mat_ecran = bpy.data.materials.get("Ecran") or bpy.data.materials.new("Ecran")
    mat_ecran.diffuse_color = (0, 0, 0, 1)
    if bpy.app.version < (5, 0, 0):
        mat_ecran.use_nodes = True
    bsdf_ecran = next((n for n in mat_ecran.node_tree.nodes if n.type == "BSDF_PRINCIPLED"), None)
    if bsdf_ecran:
        bsdf_ecran.inputs["Base Color"].default_value = (0, 0, 0, 1)
        bsdf_ecran.inputs["Roughness"].default_value = 0.3
    ecran_mesh.materials.append(mat_ecran)
    ecran = bpy.data.objects.new("Ecran", ecran_mesh)
    col_zones.objects.link(ecran)

    # le pupitre (boîte vide, visible seulement dans l'éditeur)
    pupitre = bpy.data.objects.new("Pupitre", None)
    pupitre.empty_display_type = "CUBE"
    pupitre.empty_display_size = 0.5        # le cube fait 1 x 1 x 1 avant mise à l'échelle
    pupitre.scale = PUPITRE_TAILLE
    pupitre.location = (PUPITRE_POSITION[0], PUPITRE_POSITION[1],
                        PUPITRE_POSITION[2] + PUPITRE_TAILLE[2] / 2)
    pupitre.show_name = True
    col_zones.objects.link(pupitre)


# ---------------------------------------------------------------
# 6. Monde sombre
# ---------------------------------------------------------------
monde = scene.world or bpy.data.worlds.new("Monde")
scene.world = monde
if bpy.app.version < (5, 0, 0):
    monde.use_nodes = True
fond = next((n for n in monde.node_tree.nodes if n.type == "BACKGROUND"), None)
if fond:
    fond.inputs["Color"].default_value = (*COULEUR_MONDE, 1)
    fond.inputs["Strength"].default_value = 1.0


# ---------------------------------------------------------------
# 7. Réglages de rendu
# ---------------------------------------------------------------
for moteur in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = moteur
        break
    except TypeError:
        pass

scene.render.resolution_x = RESOLUTION_X
scene.render.resolution_y = RESOLUTION_Y
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"

print("Salle modèle prête. Clique sur l'icône caméra pour voir à travers la caméra.")
