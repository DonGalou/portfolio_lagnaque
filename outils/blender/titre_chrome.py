"""
TITRE CHROMÉ — La Gnaque
========================

Donne au texte de ta scène un chrome façon page perso des années 90
(comme le titre "gallery") et prépare le rendu :
  - des BANDES de couleur sur toute la hauteur des lettres (même sur la face plate)
  - de vrais reflets métalliques sur les bords biseautés
  - un environnement contrasté (bandes sombres) pour les reflets
  - une caméra orthographique, pile de face, cadrée automatiquement sur le texte
  - rendu 1400 x 160, fond transparent, couleurs "Standard"

Le script ne touche pas à ta police ni à ton texte.

COMMENT L'UTILISER
  1. Ouvre travail/blender/titre.blend (ton texte doit déjà exister)
  2. Onglet "Scripting" > Ouvrir > ce fichier > ▶
  3. Regarde à travers la caméra, puis F12
  4. Image > Save As > images/musee/interface/titre-salles.png

Pour changer les couleurs ou le relief : modifie les RÉGLAGES ci-dessous et relance.
"""

import math
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------
# RÉGLAGES
# ---------------------------------------------------------------
EPAISSEUR = 0.07         # Extrude : l'épaisseur des lettres (plus grand = côtés plus visibles)
BISEAU = 0.02            # Bevel Depth : l'arrondi des bords
BISEAU_RESOLUTION = 6
OMBRE_COTES = 0.3        # luminosité des côtés des lettres : 1 = comme la face, 0 = noir
                         # (des côtés plus sombres = la face avant reste bien lisible)

# --- la caméra ---
VUE = "perspective"      # "perspective" : en biais, on voit le volume des lettres
                         # "face"        : orthographique, pile de face, tout plat
FOCALE = 35              # en mm : plus petit = grand angle plus marqué (déformation des bords)
ANGLE_HAUT = 8           # degrés : la caméra regarde le texte un peu d'en haut (on voit le dessus)
ANGLE_COTE = 0           # degrés : décalage sur le côté (ex. 12 = on voit le flanc droit des lettres)

# Bandes peintes sur la hauteur des lettres, du BAS (0) vers le HAUT (1)
BANDES = [
    (0.00, "1E1B4B"),    # bleu nuit, tout en bas
    (0.22, "6D28D9"),    # violet
    (0.40, "EA580C"),    # orange
    (0.52, "FDE68A"),    # ligne claire (l'éclat)
    (0.58, "F59E0B"),    # jaune orangé
    (0.80, "C2410C"),    # orange foncé
    (1.00, "7C2D12"),    # brun-orange, tout en haut
]
FORCE_BANDES = 0.7       # 0 = que des reflets ; 1 = que les bandes peintes

# Environnement reflété par les bords (du bas vers le haut)
ENVIRONNEMENT = [
    (0.00, "0A0A14"),
    (0.25, "6D28D9"),
    (0.42, "0A0A14"),
    (0.50, "FBBF24"),
    (0.58, "EA580C"),
    (0.75, "0A0A14"),
    (1.00, "2563EB"),
]

RESOLUTION = (1400, 160)
MARGE = 1.06             # un peu d'air autour du texte dans l'image


# ---------------------------------------------------------------
def couleur(hexa):
    """'EA580C' -> couleur linéaire (r, g, b, 1) pour Blender."""
    def lin(c):
        c = c / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(int(hexa[0:2], 16)), lin(int(hexa[2:4], 16)), lin(int(hexa[4:6], 16)), 1)


def remplir_rampe(rampe, arrets):
    elements = rampe.color_ramp.elements
    while len(elements) > 1:
        elements.remove(elements[-1])
    elements[0].position, elements[0].color = arrets[0][0], couleur(arrets[0][1])
    for pos, hexa in arrets[1:]:
        e = elements.new(pos)
        e.color = couleur(hexa)


scene = bpy.context.scene

# --- 1. le texte -------------------------------------------------
texte = bpy.context.active_object
if not texte or texte.type != "FONT":
    texte = next((o for o in scene.objects if o.type == "FONT"), None)
if texte is None:
    raise SystemExit("Aucun texte dans la scène : ajoute-en un (Add > Text).")

texte.data.extrude = EPAISSEUR
texte.data.bevel_depth = BISEAU
texte.data.bevel_resolution = BISEAU_RESOLUTION
texte.data.offset = 0

# --- 2. le matériau : bandes peintes + reflets métalliques ---------
mat = bpy.data.materials.get("Chrome titre") or bpy.data.materials.new("Chrome titre")
if bpy.app.version < (5, 0, 0):
    mat.use_nodes = True
nt = mat.node_tree
nt.nodes.clear()
n = nt.nodes.new
coord = n("ShaderNodeTexCoord");      coord.location = (-900, 0)
sep = n("ShaderNodeSeparateXYZ");     sep.location = (-700, 0)
rampe = n("ShaderNodeValToRGB");      rampe.location = (-500, 0)
bsdf = n("ShaderNodeBsdfPrincipled"); bsdf.location = (-150, 0)
sortie = n("ShaderNodeOutputMaterial"); sortie.location = (200, 0)
remplir_rampe(rampe, BANDES)
# "Generated" va de 0 à 1 sur la boîte du texte ; Y = la hauteur des lettres
nt.links.new(coord.outputs["Generated"], sep.inputs["Vector"])
nt.links.new(sep.outputs["Y"], rampe.inputs["Fac"])
# les côtés plus sombres : la normale "Z" (dans le repère du texte) vaut 1 sur la face
# avant et 0 sur les côtés ; on assombrit d'autant plus qu'on s'éloigne de la face
sepn = n("ShaderNodeSeparateXYZ");    sepn.location = (-700, -250)
absz = n("ShaderNodeMath");           absz.location = (-500, -250)
absz.operation = "ABSOLUTE"
cotes = n("ShaderNodeMapRange");      cotes.location = (-350, -250)
cotes.inputs["To Min"].default_value = 1      # face avant (Z = 1) -> pas d'assombrissement
cotes.inputs["To Max"].default_value = 0
cotes.inputs["From Min"].default_value = 0
cotes.inputs["From Max"].default_value = 1
nt.links.new(coord.outputs["Normal"], sepn.inputs["Vector"])
nt.links.new(sepn.outputs["Z"], absz.inputs[0])
nt.links.new(absz.outputs["Value"], cotes.inputs["Value"])
ombre = n("ShaderNodeMix");           ombre.location = (-300, 0)
ombre.data_type = "RGBA"
ombre.blend_type = "MULTIPLY"
entree = lambda nom: next(s for s in ombre.inputs if s.identifier == nom)
sortie_ombre = next(s for s in ombre.outputs if s.identifier == "Result_Color")
entree("B_Color").default_value = (OMBRE_COTES, OMBRE_COTES, OMBRE_COTES, 1)
nt.links.new(cotes.outputs["Result"], entree("Factor_Float"))
nt.links.new(rampe.outputs["Color"], entree("A_Color"))
nt.links.new(sortie_ombre, bsdf.inputs["Base Color"])
nt.links.new(sortie_ombre, bsdf.inputs["Emission Color"])
bsdf.inputs["Emission Strength"].default_value = FORCE_BANDES
bsdf.inputs["Metallic"].default_value = 1.0
bsdf.inputs["Roughness"].default_value = 0.12
nt.links.new(bsdf.outputs["BSDF"], sortie.inputs["Surface"])
texte.data.materials.clear()
texte.data.materials.append(mat)

# --- 3. l'environnement contrasté (du bas vers le haut) ------------
monde = scene.world or bpy.data.worlds.new("Monde")
scene.world = monde
if bpy.app.version < (5, 0, 0):
    monde.use_nodes = True
wt = monde.node_tree
wt.nodes.clear()
w = wt.nodes.new
wcoord = w("ShaderNodeTexCoord");      wcoord.location = (-900, 0)
wsep = w("ShaderNodeSeparateXYZ");     wsep.location = (-700, 0)
wmap = w("ShaderNodeMapRange");        wmap.location = (-500, 0)
wrampe = w("ShaderNodeValToRGB");      wrampe.location = (-300, 0)
fond = w("ShaderNodeBackground");      fond.location = (0, 0)
wsortie = w("ShaderNodeOutputWorld");  wsortie.location = (200, 0)
wmap.inputs["From Min"].default_value = -1
wmap.inputs["From Max"].default_value = 1
remplir_rampe(wrampe, ENVIRONNEMENT)
wt.links.new(wcoord.outputs["Generated"], wsep.inputs["Vector"])
wt.links.new(wsep.outputs["Z"], wmap.inputs["Value"])
wt.links.new(wmap.outputs["Result"], wrampe.inputs["Fac"])
wt.links.new(wrampe.outputs["Color"], fond.inputs["Color"])
wt.links.new(fond.outputs["Background"], wsortie.inputs["Surface"])

# --- 4. la caméra : orthographique, face au texte, cadrée -----------
bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
evalue = texte.evaluated_get(deps)
coins = [texte.matrix_world @ Vector(c) for c in evalue.bound_box]
centre = sum(coins, Vector()) / 8
# la direction vers laquelle regarde la face avant du texte
avant = (texte.matrix_world.to_3x3() @ Vector((0, 0, 1))).normalized()
droite = (texte.matrix_world.to_3x3() @ Vector((1, 0, 0))).normalized()
haut = (texte.matrix_world.to_3x3() @ Vector((0, 1, 0))).normalized()
largeur = max((c - centre).dot(droite) for c in coins) * 2
hauteur = max((c - centre).dot(haut) for c in coins) * 2

camera = scene.camera
if camera is None:
    camera = bpy.data.objects.new("Camera", bpy.data.cameras.new("Camera"))
    scene.collection.objects.link(camera)
    scene.camera = camera
# le format de l'image doit être réglé AVANT de cadrer (le cadrage en dépend)
scene.render.resolution_x, scene.render.resolution_y = RESOLUTION
scene.render.resolution_percentage = 100

camera.data.sensor_fit = "HORIZONTAL"
camera.data.sensor_width = 36
camera.data.clip_end = 1000
rapport = RESOLUTION[0] / RESOLUTION[1]

if VUE == "face":
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = max(largeur, hauteur * rapport) * MARGE
    camera.location = centre + avant * 20
    # sa droite = la droite du texte, son haut = le haut du texte ; elle regarde vers son -Z
    camera.rotation_euler = Matrix((droite, haut, avant)).transposed().to_euler()
else:
    camera.data.type = "PERSP"
    camera.data.lens = FOCALE
    # la direction texte -> caméra : devant, un peu au-dessus, éventuellement sur le côté
    th, tc = math.radians(ANGLE_HAUT), math.radians(ANGLE_COTE)
    direction = (avant * math.cos(th) * math.cos(tc) + haut * math.sin(th)
                 + droite * math.cos(th) * math.sin(tc)).normalized()

    def placer(distance):
        camera.location = centre + direction * distance
        camera.rotation_euler = (-direction).to_track_quat("-Z", "Y").to_euler()
        bpy.context.view_layer.update()

    from bpy_extras.object_utils import world_to_camera_view

    def mesurer():
        """Où tombe le texte dans l'image : (gauche, droite, bas, haut), de 0 à 1."""
        pts = [world_to_camera_view(scene, camera, c) for c in coins]
        return (min(p.x for p in pts), max(p.x for p in pts),
                min(p.y for p in pts), max(p.y for p in pts))

    # première estimation, puis on ajuste : on recentre (décalage de l'objectif),
    # et on recule ou on avance jusqu'à ce que le texte remplisse l'image
    demi_angle_h = math.atan(18 / FOCALE)
    distance = max(largeur / 2 / math.tan(demi_angle_h),
                   hauteur / 2 / (math.tan(demi_angle_h) / rapport)) * MARGE
    camera.data.shift_x = camera.data.shift_y = 0
    for _ in range(12):
        placer(distance)
        g, d, b, h = mesurer()
        camera.data.shift_x += ((g + d) / 2 - 0.5)
        camera.data.shift_y += ((b + h) / 2 - 0.5) / rapport
        bpy.context.view_layer.update()
        g, d, b, h = mesurer()
        distance *= max(d - g, h - b) * MARGE
    placer(distance)

# --- 5. le rendu ----------------------------------------------------
for moteur in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = moteur
        break
    except TypeError:
        pass
scene.render.resolution_x, scene.render.resolution_y = RESOLUTION
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"

print("Titre prêt : regarde à travers la caméra, puis F12.")
