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
  - un pupitre de base (lutrin en bois + écran + LED + câble) dans "Mobilier",
    à habiller avec tes textures (AJOUTER_PUPITRE = False pour ne pas l'avoir)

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

RESOLUTION_X = 2880     # plus large que l'écran (2,67:1) : le site recadre les côtés
RESOLUTION_Y = 1080     # selon la forme de l'écran, sans jamais montrer le bord du rendu
                        # (la partie centrale 1920 x 1080 = exactement l'ancien cadrage 16/9)

# --- repères des zones cliquables ---
ECRAN_LARGEUR = 1.6     # taille de l'écran sur le mur du fond (format 16/9 : 1.6 x 0.9)
ECRAN_HAUTEUR = 0.9
ECRAN_CENTRE_Z = 1.8    # hauteur du centre de l'écran
PUPITRE_POSITION = (0.0, 1.0, 0.0)    # au sol (x, y, z), devant le mur du fond
PUPITRE_TAILLE = (0.7, 0.55, 1.15)    # largeur, profondeur, hauteur de la zone cliquable

# --- le meuble pupitre (lutrin en bois + écran + câbles) ---
AJOUTER_PUPITRE = True  # False = seulement la zone cliquable, sans meuble
PUPITRE_INCLINAISON = 20  # pente du plateau, en degrés
COULEUR_BOIS = (0.22, 0.09, 0.04)          # en attendant ta texture
COULEUR_ECRAN_PUPITRE = (0.1, 0.9, 0.5)    # lueur de l'écran (vert)
TUILE_BOIS = 0.5        # une répétition de la texture bois tous les X mètres

TUILE_SOL = 2.4         # le sol : une répétition de texture tous les X mètres
                        # (2.4 avec Tiles074 = carreaux de 40 cm)
TUILE_MURS = 1.0        # les murs : une répétition de texture tous les X mètres

# --- éclairage ---
AMBIANCE = "musee"      # "musee"   : salle bien éclairée, douce et égale
                        #             (le contraste avec le ciel étoilé ouvert, c'est voulu)
                        # "glauque" : une seule ampoule orangée, coins dans l'ombre
AMPOULE_POSITION = (0.0, 0.6, 2.3)    # x, y, z : la source de lumière, au-dessus du pupitre
AMPOULE_VISIBLE = False  # True = on voit l'ampoule et son fil qui monte vers le ciel

if AMBIANCE == "musee":
    COULEUR_AMPOULE = (1.0, 0.85, 0.7)    # blanc chaud
    PUISSANCE_AMPOULE = 150               # watts
    OMBRES_DOUCES = 0.5                   # grande source = ombres floues
    COULEUR_MONDE = (0.5, 0.5, 0.5)       # lumière d'ambiance qui remplit toute la salle
else:
    COULEUR_AMPOULE = (1.0, 0.62, 0.32)   # orangé, vieille ampoule à filament
    PUISSANCE_AMPOULE = 60
    OMBRES_DOUCES = 0.03                  # petite source = ombres nettes
    COULEUR_MONDE = (0.004, 0.004, 0.006) # presque noir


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
def noeud_texture(mat, etiquette, bsdf):
    """Réutilise le nœud de texture s'il existe déjà (script relancé dans le
    même fichier) et supprime les doublons vides, sinon en crée un."""
    noeuds = mat.node_tree.nodes
    existants = [n for n in noeuds if n.type == "TEX_IMAGE"]
    garde = next((n for n in existants if n.image), existants[0] if existants else None)
    for n in existants:
        if n is not garde and n.image is None:
            noeuds.remove(n)
    if garde is None:
        garde = noeuds.new("ShaderNodeTexImage")
        garde.location = (bsdf.location.x - 350, bsdf.location.y)
    garde.label = etiquette
    garde.interpolation = "Closest"
    return garde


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

    tex = noeud_texture(mat, "TA TEXTURE ICI", bsdf)
    if not bsdf.inputs["Base Color"].is_linked:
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
     lambda c: (c.x / TUILE_SOL, c.y / TUILE_SOL), 0)
# mur du fond, en Y+ (normale vers l'intérieur de la pièce)
face([(-L, P, 0), (L, P, 0), (L, P, H), (-L, P, H)],
     lambda c: (c.x / TUILE_MURS, c.z / TUILE_MURS), 1)
# mur de gauche, en X- (normale vers l'intérieur de la pièce)
face([(-L, -P, 0), (-L, P, 0), (-L, P, H), (-L, -P, H)],
     lambda c: (c.y / TUILE_MURS, c.z / TUILE_MURS), 1)
# mur de droite, en X+ (seulement en vue "face")
if VUE == "face":
    face([(L, P, 0), (L, -P, 0), (L, -P, H), (L, P, H)],
         lambda c: (-c.y / TUILE_MURS, c.z / TUILE_MURS), 1)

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
    # la hauteur de l'image est fixe (celle d'un capteur 16/9) : élargir le rendu
    # ajoute du décor sur les côtés sans rien changer au cadrage du centre
    cam_data.sensor_fit = "VERTICAL"
    cam_data.sensor_height = 36 * 9 / 16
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
# 5. Lumière : une ampoule nue, chaude et faible
# ---------------------------------------------------------------
lum_data = bpy.data.lights.new("Ampoule", "POINT")
lum_data.energy = PUISSANCE_AMPOULE
lum_data.color = COULEUR_AMPOULE
lum_data.shadow_soft_size = OMBRES_DOUCES
ampoule = bpy.data.objects.new("Ampoule", lum_data)
ampoule.location = AMPOULE_POSITION
col_salle.objects.link(ampoule)

if AMPOULE_VISIBLE:
    # le verre de l'ampoule : une petite sphère qui brille
    mat_verre = bpy.data.materials.get("Ampoule (verre)") or bpy.data.materials.new("Ampoule (verre)")
    if bpy.app.version < (5, 0, 0):
        mat_verre.use_nodes = True
    bsdf_v = next(n for n in mat_verre.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf_v.inputs["Base Color"].default_value = (*COULEUR_AMPOULE, 1)
    bsdf_v.inputs["Emission Color"].default_value = (*COULEUR_AMPOULE, 1)
    bsdf_v.inputs["Emission Strength"].default_value = 15.0
    bm_v = bmesh.new()
    bmesh.ops.create_uvsphere(bm_v, u_segments=10, v_segments=6, radius=0.05)
    me_v = bpy.data.meshes.new("Ampoule (verre)")
    bm_v.to_mesh(me_v)
    bm_v.free()
    me_v.materials.append(mat_verre)
    verre = bpy.data.objects.new("Ampoule (verre)", me_v)
    verre.location = AMPOULE_POSITION
    verre.visible_shadow = False          # le verre ne doit pas bloquer sa propre lumière
    col_salle.objects.link(verre)

    # le fil : il monte tout droit et se perd dans le ciel
    mat_fil = bpy.data.materials.get("Cable") or bpy.data.materials.new("Cable")
    mat_fil.diffuse_color = (0.02, 0.02, 0.02, 1)
    fil_courbe = bpy.data.curves.new("Fil de l'ampoule", "CURVE")
    fil_courbe.dimensions = "3D"
    fil_courbe.bevel_depth = 0.006
    sp = fil_courbe.splines.new("POLY")
    sp.points.add(1)
    x, y, z = AMPOULE_POSITION
    sp.points[0].co = (x, y, z + 0.05, 1)
    sp.points[1].co = (x, y, z + 6.0, 1)
    fil_courbe.materials.append(mat_fil)
    fil = bpy.data.objects.new("Fil de l'ampoule", fil_courbe)
    fil.visible_shadow = False
    col_salle.objects.link(fil)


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
# 5 ter. Le meuble pupitre : lutrin d'église en bois + technologie
#   Tout est rangé sous un objet "Pupitre (meuble)" : déplace-le et
#   tout suit, y compris la zone cliquable.
#   Les sculptures (arc gothique de la porte…) ne sont PAS modélisées :
#   à la façon des jeux PS1, elles se peignent dans la texture "Porte".
# ---------------------------------------------------------------
if VUE == "face" and AJOUTER_PUPITRE:
    col_mobilier = nouvelle_collection("Mobilier")

    def materiau_simple(nom, couleur, emission=None, avec_texture=True):
        """Couleur de base + un nœud de texture (non branché) prêt en mode Closest."""
        mat = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
        if bpy.app.version < (5, 0, 0):
            mat.use_nodes = True
        noeuds = mat.node_tree.nodes
        bsdf = next(n for n in noeuds if n.type == "BSDF_PRINCIPLED")
        bsdf.inputs["Base Color"].default_value = (*couleur, 1)
        bsdf.inputs["Roughness"].default_value = 0.8
        if emission:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1)
            bsdf.inputs["Emission Strength"].default_value = 2.0
        if avec_texture:
            noeud_texture(mat, "TA TEXTURE ICI (relie Color -> Base Color)", bsdf)
        mat.diffuse_color = (*couleur, 1)
        return mat

    mat_bois = materiau_simple("Bois", COULEUR_BOIS)
    mat_porte = materiau_simple("Porte", COULEUR_BOIS)
    mat_ecran_p = materiau_simple("Ecran pupitre", (0.02, 0.05, 0.03), emission=COULEUR_ECRAN_PUPITRE)
    mat_cable = materiau_simple("Cable", (0.02, 0.02, 0.02), avec_texture=False)
    mat_led = materiau_simple("LED", (1, 0.05, 0.02), emission=(1, 0.05, 0.02), avec_texture=False)

    # objet parent : on le déplace, tout le pupitre suit
    racine = bpy.data.objects.new("Pupitre (meuble)", None)
    racine.empty_display_type = "PLAIN_AXES"
    racine.empty_display_size = 0.3
    racine.location = PUPITRE_POSITION
    col_mobilier.objects.link(racine)

    def attacher(obj):
        col_mobilier.objects.link(obj)
        obj.parent = racine

    def boite(nom, taille, centre, mat, rotation_x=0):
        """Une boîte avec des UV projetés face par face (texture répétée tous les TUILE_BOIS m)."""
        bm = bmesh.new()
        bmesh.ops.create_cube(bm, size=1.0)
        for v in bm.verts:
            v.co.x *= taille[0]; v.co.y *= taille[1]; v.co.z *= taille[2]
        couche = bm.loops.layers.uv.new("UVMap")
        for f in bm.faces:
            n = f.normal
            for loop in f.loops:
                c = loop.vert.co
                if abs(n.z) > 0.5:
                    uv_ = (c.x, c.y)
                elif abs(n.x) > 0.5:
                    uv_ = (c.y, c.z)
                else:
                    uv_ = (c.x, c.z)
                loop[couche].uv = (uv_[0] / TUILE_BOIS, uv_[1] / TUILE_BOIS)
        me = bpy.data.meshes.new(nom)
        bm.to_mesh(me)
        bm.free()
        me.materials.append(mat)
        obj = bpy.data.objects.new(nom, me)
        obj.location = centre
        obj.rotation_euler = (math.radians(rotation_x), 0, 0)
        attacher(obj)
        return obj

    def plan(nom, largeur, hauteur, centre, rotation, mat):
        """Un rectangle avec des UV de 0 à 1 : ta texture le couvre exactement."""
        lx, lz = largeur / 2, hauteur / 2
        me = bpy.data.meshes.new(nom)
        me.from_pydata([(-lx, 0, -lz), (lx, 0, -lz), (lx, 0, lz), (-lx, 0, lz)], [], [(0, 1, 2, 3)])
        couche = me.uv_layers.new(name="UVMap")
        for i, uv_ in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]):
            couche.data[i].uv = uv_
        me.materials.append(mat)
        obj = bpy.data.objects.new(nom, me)
        obj.location = centre
        obj.rotation_euler = rotation
        attacher(obj)
        return obj

    # socle en deux marches (la moulure)
    boite("Socle", (0.70, 0.55, 0.10), (0, 0, 0.05), mat_bois)
    boite("Socle marche", (0.62, 0.48, 0.06), (0, 0, 0.13), mat_bois)
    # corps
    boite("Corps", (0.50, 0.38, 0.67), (0, 0, 0.16 + 0.335), mat_bois)
    # chapeau
    boite("Chapeau", (0.60, 0.46, 0.05), (0, 0, 0.855), mat_bois)
    # plateau incliné (le bord avant, côté visiteur, est plus bas)
    incl = PUPITRE_INCLINAISON
    boite("Plateau", (0.64, 0.50, 0.06), (0, 0, 0.98), mat_bois, rotation_x=incl)

    # l'écran du plateau : posé sur le dessus, avec la même pente
    r = math.radians(incl)
    ep = 0.031  # juste au-dessus du plateau
    plan("Ecran du pupitre", 0.50, 0.36,
         (0, -math.sin(r) * ep, 0.98 + math.cos(r) * ep),
         (math.radians(incl) - math.pi / 2, 0, 0), mat_ecran_p)

    # la porte (face avant du corps) : peins-y l'arc gothique dans Photoshop
    plan("Porte", 0.38, 0.52, (0, -0.191, 0.16 + 0.335), (0, 0, 0), mat_porte)

    # une LED rouge sur le chapeau
    led_bm = bmesh.new()
    bmesh.ops.create_uvsphere(led_bm, u_segments=8, v_segments=4, radius=0.012)
    led_me = bpy.data.meshes.new("LED")
    led_bm.to_mesh(led_me)
    led_bm.free()
    led_me.materials.append(mat_led)
    led = bpy.data.objects.new("LED", led_me)
    led.location = (0.22, -0.23, 0.855)
    attacher(led)

    # un câble qui sort de sous le plateau et traîne au sol
    courbe = bpy.data.curves.new("Cable", "CURVE")
    courbe.dimensions = "3D"
    courbe.bevel_depth = 0.012
    courbe.bevel_resolution = 1
    spline = courbe.splines.new("BEZIER")
    points = [(0.24, 0.10, 0.90), (0.27, 0.12, 0.55), (0.28, 0.16, 0.03), (0.55, 0.45, 0.012)]
    spline.bezier_points.add(len(points) - 1)
    for bp, co in zip(spline.bezier_points, points):
        bp.co = co
        bp.handle_left_type = bp.handle_right_type = "AUTO"
    courbe.materials.append(mat_cable)
    cable = bpy.data.objects.new("Cable", courbe)
    attacher(cable)

    # la zone cliquable suit le meuble
    pupitre.parent = racine
    pupitre.location = (0, 0, PUPITRE_TAILLE[2] / 2)


# ---------------------------------------------------------------
# 6. Monde sombre
# ---------------------------------------------------------------
monde = scene.world or bpy.data.worlds.new("Monde")
scene.world = monde
if bpy.app.version < (5, 0, 0):
    monde.use_nodes = True
fond = next((n for n in monde.node_tree.nodes if n.type == "BACKGROUND"), None)
if fond:
    # Blender 5 branche par défaut un nœud "Color" gris (0.5) sur le fond :
    # il éclairait toute la salle uniformément. On le débranche.
    for lien in list(fond.inputs["Color"].links):
        monde.node_tree.links.remove(lien)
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
