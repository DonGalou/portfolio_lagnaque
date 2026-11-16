"""
SALLE D'ACCUEIL (HALL) — La Gnaque
==================================

Transforme une COPIE de la salle modèle en hall d'accueil du musée :
  - la pièce est agrandie (réglages HALL_* ci-dessous), la caméra garde
    exactement son réglage (même hauteur d'yeux, même focale, même recul)
  - une BANQUE D'ACCUEIL au fond, avec sa façade à peindre, une sonnette
    en laiton et un vieil ordinateur beige vu de dos
  - le LOGO de La Gnaque sur le mur du fond (images/logo.png, chargé tout seul)
  - le PLAN DU MUSÉE sur un panneau à pieds, à gauche (l'affiche, c'est toi)
  - la PLAQUE DE PRÉSENTATION sur une stèle, à droite
  - un couloir de potelets en laiton et cordons de velours rouge qui mène
    à la banque (comme une file d'attente de banque), deux plantes en pot
  - les zones cliquables Accueil, Plan, Presentation, rangées dans
    "Zones cliquables" et attachées à leur meuble (déplace le meuble,
    la zone suit)
  - le pupitre et l'écran de la salle modèle sont RANGÉS dans la collection
    "Rangé (hors rendu)" : invisibles, pas mesurés, mais pas effacés
    (voir GARDER_PUPITRE et ECRAN ci-dessous pour les garder)

Le script ne crée AUCUNE image et ne lance pas de rendu. Les textures
(façade, affiche du plan, plaque, feuillage…) et le rendu, c'est toi.
Chaque matériau neuf a un nœud "TA TEXTURE ICI" en mode Closest.

SANS DANGER POUR TON TRAVAIL
  - Il refuse de tourner dans salle-modele.blend lui-même.
  - Il n'efface QUE les objets qu'il a créés lui-même (ils portent la
    propriété "la_gnaque" = "salle_hall"). Tes propres ajouts ne sont
    jamais touchés. Les matériaux sont gardés : tes textures restent.
  - Le relancer refait donc les meubles du script : si tu as retouché
    un de ces meubles à la main, change plutôt les réglages ci-dessous.
    Pour qu'un meuble ne soit plus jamais refait : sélectionne-le,
    panneau Object Properties > Custom Properties, supprime "la_gnaque".

COMMENT L'UTILISER
  1. Ouvre 3D/salle-modele.blend
  2. File > Save As > 3D/salle-hall.blend   (le nom compte : c'est le nom de la scène)
  3. Onglet "Scripting" > Open > ce fichier > ▶ (Run Script)
     (si le script était déjà ouvert dans Blender : Alt + R pour le recharger)
  4. Ctrl + S
  5. Habille les meubles (onglet Shading, nœuds "TA TEXTURE ICI"), puis F12
     > Image > Save As > images/musee/salles/salle-hall.png, puis Ctrl + S
  6. Scripting > Open > outils/blender/mesurer_zones.py > ▶
     (écrit data/musee/zones-salle-hall.json : le site trouve tout seul)
"""

import math
import os
import bpy
import bmesh

# ---------------------------------------------------------------
# RÉGLAGES (en mètres et en degrés)
# ---------------------------------------------------------------
HALL_LARGEUR = 6.0       # la salle modèle fait 3.5 : le hall est plus grand
HALL_PROFONDEUR = 6.0    # (salle modèle : 5.5) — plus profond, tout paraît plus petit
HALL_HAUTEUR = 4.0       # (salle modèle : 3.5) — pas de plafond, le ciel reste visible
TUILE_SOL = 2.4          # comme dans salle_modele.py (2.4 = carreaux de 40 cm)
TUILE_MURS = 1.0

# --- la banque d'accueil (au fond, au milieu) ---
BANQUE_DISTANCE_MUR = 1.2   # distance entre le mur du fond et le milieu de la banque
BANQUE_LARGEUR = 2.6
BANQUE_PROFONDEUR = 0.7
BANQUE_HAUTEUR = 1.05       # hauteur du comptoir
AVEC_SONNETTE = True
AVEC_ORDINATEUR = True      # un vieil écran beige posé sur le comptoir, vu de dos

# --- le logo sur le mur du fond ---
LOGO_FICHIER = "images/logo.png"   # chemin depuis le dossier du site
LOGO_TAILLE = 2.4           # le plus grand côté du logo, en mètres
LOGO_CENTRE_Z = 2.55        # hauteur du centre du logo

# --- le plan du musée (panneau sur pieds, à gauche) ---
PLAN_POSITION = (-1.9, 0.8)     # x, y au sol
PLAN_TOURNE = 15                # tourné de X degrés vers le milieu de la salle
PLAN_AFFICHE = (0.92, 0.67)     # largeur, hauteur de l'affiche (format paysage)
PLAN_HAUTEUR_CENTRE = 1.35

# --- la plaque de présentation (sur une stèle, à droite) ---
PRESENTATION_POSITION = (1.9, 0.8)
PRESENTATION_TOURNE = 15
PLAQUE_TAILLE = (0.40, 0.28)    # largeur, hauteur de la plaque en laiton

# --- le décor ---
AVEC_POTELETS = True        # le couloir de cordons rouges vers la banque
POTELETS_ECART = 1.0        # distance entre le milieu et chaque rangée de potelets
POTELETS_Y = (0.5, 1.25)    # où commencent et finissent les cordons (y)
AVEC_PLANTES = True         # une plante en pot dans chaque coin du fond

# --- ce que le script fait de la salle modèle ---
GARDER_PUPITRE = False      # False = le pupitre est rangé (la banque le remplace)
PUPITRE_POSITION = (1.2, 1.3)   # si GARDER_PUPITRE = True : où le poser (x, y)
ECRAN = "ranger"            # "ranger" : pas d'écran dans le hall
                            # "mur"    : l'écran reste sur le mur du fond, à ECRAN_X / ECRAN_Z
ECRAN_X = 0.0               # (attention : au milieu, il passe sous le logo, baisse
ECRAN_Z = 1.8               #  LOGO_CENTRE_Z ou décale l'un des deux)

# --- la lumière ---
AMPOULE_POSITION = (0.0, 0.5, 3.0)
AMPOULE_PUISSANCE = 350     # watts (la salle modèle : 150, pour une pièce plus petite)

ETIQUETTE = "salle_hall"    # marque des objets créés par ce script


# ---------------------------------------------------------------
# 0. Vérifications : on travaille bien sur une copie de la salle modèle
# ---------------------------------------------------------------
scene = bpy.context.scene
nom_fichier = bpy.path.display_name_from_filepath(bpy.data.filepath) if bpy.data.filepath else ""

if not bpy.data.filepath:
    raise SystemExit("Enregistre d'abord ce fichier sous 3D/salle-hall.blend "
                     "(File > Save As), à partir de salle-modele.blend.")
if nom_fichier == "salle-modele":
    raise SystemExit("Ceci est la salle modèle : File > Save As > salle-hall.blend d'abord, "
                     "puis relance le script dans la copie.")

salle = bpy.data.objects.get("Salle")
camera = scene.camera
if salle is None or salle.type != "MESH" or camera is None:
    raise SystemExit("Il manque l'objet 'Salle' ou la caméra : pars d'une copie de "
                     "3D/salle-modele.blend.")


def nouvelle_collection(nom):
    col = bpy.data.collections.get(nom) or bpy.data.collections.new(nom)
    if col.name not in scene.collection.children:
        scene.collection.children.link(col)
    return col


# ---------------------------------------------------------------
# 1. On efface les objets créés par une exécution précédente (et rien d'autre)
# ---------------------------------------------------------------
for obj in list(bpy.data.objects):
    if obj.get("la_gnaque") == ETIQUETTE:
        bpy.data.objects.remove(obj, do_unlink=True)
for donnees in (bpy.data.meshes, bpy.data.curves):
    for d in list(donnees):
        if d.users == 0:
            donnees.remove(d)

col_mobilier = nouvelle_collection("Mobilier")
col_zones = nouvelle_collection("Zones cliquables")
col_range = nouvelle_collection("Rangé (hors rendu)")
col_range.hide_render = True
col_range.hide_viewport = True


# ---------------------------------------------------------------
# 2. On agrandit la pièce (même construction que salle_modele.py)
#    La caméra garde son recul par rapport à l'entrée.
# ---------------------------------------------------------------
ancien_P = max(v.co.y for v in salle.data.vertices)
recul_camera = camera.location.y + ancien_P      # -0.3 dans la salle modèle → +0.3 ici

L, P, H = HALL_LARGEUR / 2, HALL_PROFONDEUR / 2, HALL_HAUTEUR
bm = bmesh.new()
uv = bm.loops.layers.uv.new("UVMap")


def face(coins, uv_de, index_mat):
    f = bm.faces.new([bm.verts.new(c) for c in coins])
    f.material_index = index_mat
    for loop in f.loops:
        loop[uv].uv = uv_de(loop.vert.co)


face([(-L, -P, 0), (L, -P, 0), (L, P, 0), (-L, P, 0)],
     lambda c: (c.x / TUILE_SOL, c.y / TUILE_SOL), 0)
face([(-L, P, 0), (L, P, 0), (L, P, H), (-L, P, H)],
     lambda c: (c.x / TUILE_MURS, c.z / TUILE_MURS), 1)
face([(-L, -P, 0), (-L, P, 0), (-L, P, H), (-L, -P, H)],
     lambda c: (c.y / TUILE_MURS, c.z / TUILE_MURS), 1)
face([(L, P, 0), (L, -P, 0), (L, -P, H), (L, P, H)],
     lambda c: (-c.y / TUILE_MURS, c.z / TUILE_MURS), 1)
bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0001)

ancien_maillage = salle.data
nouveau_maillage = bpy.data.meshes.new("Salle")
bm.to_mesh(nouveau_maillage)
bm.free()
for mat in ancien_maillage.materials:          # mêmes matériaux Sol / Murs, mêmes textures
    nouveau_maillage.materials.append(mat)
salle.data = nouveau_maillage
if ancien_maillage.users == 0:
    bpy.data.meshes.remove(ancien_maillage)

verrou = tuple(camera.lock_location)
camera.lock_location = (False, False, False)
camera.location.y = -P + recul_camera
camera.lock_location = verrou

ampoule = bpy.data.objects.get("Ampoule")
if ampoule and ampoule.type == "LIGHT":
    ampoule.location = AMPOULE_POSITION
    ampoule.data.energy = AMPOULE_PUISSANCE


# ---------------------------------------------------------------
# 3. Matériaux (réutilisés s'ils existent déjà : tes textures restent)
# ---------------------------------------------------------------
def noeud_texture(mat, etiquette, bsdf):
    noeuds = mat.node_tree.nodes
    existants = [n for n in noeuds if n.type == "TEX_IMAGE"]
    garde = next((n for n in existants if n.image), existants[0] if existants else None)
    if garde is None:
        garde = noeuds.new("ShaderNodeTexImage")
        garde.location = (bsdf.location.x - 350, bsdf.location.y)
        garde.label = etiquette
        garde.interpolation = "Closest"
    return garde


def materiau(nom, couleur, rugosite=0.8, metal=0.0, emission=None, avec_texture=True):
    """Couleur d'attente + un nœud de texture (non branché) en mode Closest.
    Si le matériau existe déjà, on ne change pas sa couleur (tu l'as peut-être réglée)."""
    existe = bpy.data.materials.get(nom)
    mat = existe or bpy.data.materials.new(nom)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    if not existe:
        bsdf.inputs["Base Color"].default_value = (*couleur, 1)
        bsdf.inputs["Roughness"].default_value = rugosite
        bsdf.inputs["Metallic"].default_value = metal
        if emission:
            bsdf.inputs["Emission Color"].default_value = (*emission, 1)
            bsdf.inputs["Emission Strength"].default_value = 2.0
        mat.diffuse_color = (*couleur, 1)
    if avec_texture:
        noeud_texture(mat, "TA TEXTURE ICI (relie Color -> Base Color)", bsdf)
    return mat


COULEUR_BOIS = (0.22, 0.09, 0.04)
mat_bois = materiau("Bois", COULEUR_BOIS)               # existe déjà, avec ta texture bois
mat_facade = materiau("Facade banque", COULEUR_BOIS)
mat_affiche = materiau("Plan du musee", (0.85, 0.8, 0.65))
mat_plaque = materiau("Plaque presentation", (0.8, 0.55, 0.2), rugosite=0.35, metal=1.0)
mat_laiton = materiau("Laiton", (0.8, 0.55, 0.2), rugosite=0.3, metal=1.0, avec_texture=False)
mat_velours = materiau("Velours rouge", (0.45, 0.01, 0.03), rugosite=1.0, avec_texture=False)
mat_marbre = materiau("Marbre", (0.8, 0.78, 0.74), rugosite=0.4)
mat_beige = materiau("Plastique beige", (0.72, 0.67, 0.55), rugosite=0.6)
mat_pot = materiau("Pot", (0.55, 0.25, 0.12))
mat_feuilles = materiau("Feuillage", (0.06, 0.28, 0.07))
mat_noir = materiau("Metal noir", (0.02, 0.02, 0.02), rugosite=0.5, metal=1.0, avec_texture=False)


def materiau_logo():
    """Le logo du site, avec sa transparence. Rien n'est modifié dans l'image."""
    mat = bpy.data.materials.get("Logo") or bpy.data.materials.new("Logo")
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    if hasattr(mat, "surface_render_method"):
        mat.surface_render_method = "DITHERED"   # EEVEE : la transparence marche
    elif hasattr(mat, "blend_method"):
        mat.blend_method = "HASHED"
    noeuds, liens = mat.node_tree.nodes, mat.node_tree.links
    bsdf = next(n for n in noeuds if n.type == "BSDF_PRINCIPLED")
    tex = next((n for n in noeuds if n.type == "TEX_IMAGE"), None) or noeuds.new("ShaderNodeTexImage")
    tex.location = (bsdf.location.x - 350, bsdf.location.y)
    tex.label = "LOGO"
    tex.interpolation = "Linear"   # le logo est très grand : Closest ferait des escaliers

    site = os.path.dirname(os.path.dirname(bpy.data.filepath))   # 3D/ → dossier du site
    chemin = os.path.join(site, *LOGO_FICHIER.split("/"))
    if tex.image is None and os.path.exists(chemin):
        tex.image = bpy.data.images.load(chemin, check_existing=True)
    if tex.image:
        tex.image.alpha_mode = "STRAIGHT"
        if not bsdf.inputs["Base Color"].is_linked:
            liens.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
        if not bsdf.inputs["Alpha"].is_linked:
            liens.new(tex.outputs["Alpha"], bsdf.inputs["Alpha"])
        largeur, hauteur = tex.image.size
        rapport = largeur / hauteur if hauteur else 1
    else:
        print("Logo introuvable :", chemin, "— le cadre est posé, ajoute l'image à la main.")
        bsdf.inputs["Base Color"].default_value = (0.9, 0.9, 0.9, 1)
        rapport = 1
    bsdf.inputs["Roughness"].default_value = 0.6
    return mat, rapport


# ---------------------------------------------------------------
# 4. Petits outils de construction
# ---------------------------------------------------------------
def marquer(obj, collection, parent=None):
    obj["la_gnaque"] = ETIQUETTE
    collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def racine(nom, x, y, tourne=0):
    """Un repère au sol : on le déplace, tout le meuble suit (zone comprise)."""
    r = bpy.data.objects.new(nom, None)
    r.empty_display_type = "PLAIN_AXES"
    r.empty_display_size = 0.3
    r.location = (x, y, 0)
    r.rotation_euler = (0, 0, math.radians(tourne))
    return marquer(r, col_mobilier)


def boite(nom, taille, centre, mat, parent, rotation_x=0, tuile=0.5):
    """Une boîte avec des UV projetés face par face (texture répétée tous les `tuile` m)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= taille[0]; v.co.y *= taille[1]; v.co.z *= taille[2]
    couche = bm.loops.layers.uv.new("UVMap")
    for f in bm.faces:
        n = f.normal
        for loop in f.loops:
            c = loop.vert.co
            u, v = (c.x, c.y) if abs(n.z) > 0.5 else (c.y, c.z) if abs(n.x) > 0.5 else (c.x, c.z)
            loop[couche].uv = (u / tuile, v / tuile)
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    obj = bpy.data.objects.new(nom, me)
    obj.location = centre
    obj.rotation_euler = (math.radians(rotation_x), 0, 0)
    return marquer(obj, col_mobilier, parent)


def plan(nom, largeur, hauteur, centre, mat, parent, rotation=(0, 0, 0)):
    """Un rectangle face à la caméra, UV de 0 à 1 : ta texture le couvre exactement."""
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
    return marquer(obj, col_mobilier, parent)


def cylindre(nom, rayon, hauteur, centre, mat, parent, segments=12, rayon_haut=None):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=rayon,
                          radius2=rayon if rayon_haut is None else rayon_haut,
                          depth=hauteur, calc_uvs=True)
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    obj = bpy.data.objects.new(nom, me)
    obj.location = centre
    return marquer(obj, col_mobilier, parent)


def boule(nom, rayon, centre, mat, parent, finesse=1, aplatie=1.0):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_icosphere(bm, subdivisions=finesse, radius=rayon, calc_uvs=True)
    for v in bm.verts:
        v.co.z *= aplatie
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    obj = bpy.data.objects.new(nom, me)
    obj.location = centre
    return marquer(obj, col_mobilier, parent)


def zone(nom, taille, parent, z_bas=0.0):
    """Une boîte invisible au rendu, dans "Zones cliquables" (mesurée par mesurer_zones.py)."""
    z = bpy.data.objects.new(nom, None)
    z.empty_display_type = "CUBE"
    z.empty_display_size = 0.5          # 1 x 1 x 1 avant mise à l'échelle
    z.scale = taille
    z.location = (0, 0, z_bas + taille[2] / 2)
    z.show_name = True
    return marquer(z, col_zones, parent)


# ---------------------------------------------------------------
# 5. La banque d'accueil
# ---------------------------------------------------------------
yb = P - BANQUE_DISTANCE_MUR
bL, bP, bH = BANQUE_LARGEUR, BANQUE_PROFONDEUR, BANQUE_HAUTEUR
banque = racine("Banque d'accueil", 0, yb)

boite("Banque socle", (bL + 0.1, bP + 0.1, 0.1), (0, 0, 0.05), mat_bois, banque)
boite("Banque corps", (bL, bP, bH - 0.16), (0, 0, 0.1 + (bH - 0.16) / 2), mat_bois, banque)
boite("Banque comptoir", (bL + 0.2, bP + 0.15, 0.06), (0, -0.05, bH - 0.03), mat_bois, banque)
plan("Facade banque", bL - 0.1, bH - 0.3, (0, -bP / 2 - 0.002, 0.1 + (bH - 0.3) / 2 + 0.05),
     mat_facade, banque)

if AVEC_SONNETTE:
    cylindre("Sonnette socle", 0.045, 0.015, (0.6, -0.2, bH + 0.0075), mat_laiton, banque, 16)
    boule("Sonnette", 0.04, (0.6, -0.2, bH + 0.015), mat_laiton, banque, finesse=2, aplatie=0.7)

if AVEC_ORDINATEUR:
    # l'écran tourne le dos au visiteur : on voit l'arrière, bombé, d'un moniteur cathodique
    boite("Ordinateur ecran", (0.38, 0.30, 0.32), (-0.7, 0.05, bH + 0.03 + 0.16), mat_beige, banque)
    boite("Ordinateur arriere", (0.26, 0.16, 0.22), (-0.7, -0.16, bH + 0.03 + 0.14), mat_beige, banque)

zone("Accueil", (bL + 0.25, bP + 0.25, bH + 0.08), banque)


# ---------------------------------------------------------------
# 6. Le logo sur le mur du fond
# ---------------------------------------------------------------
mat_logo, rapport = materiau_logo()
if rapport >= 1:
    logo_l, logo_h = LOGO_TAILLE, LOGO_TAILLE / rapport
else:
    logo_l, logo_h = LOGO_TAILLE * rapport, LOGO_TAILLE
plan("Logo", logo_l, logo_h, (0, P - 0.012, LOGO_CENTRE_Z), mat_logo, None)


# ---------------------------------------------------------------
# 7. Le plan du musée (panneau sur deux pieds)
# ---------------------------------------------------------------
pa_l, pa_h = PLAN_AFFICHE
zc = PLAN_HAUTEUR_CENTRE
panneau = racine("Panneau du plan", PLAN_POSITION[0], PLAN_POSITION[1], PLAN_TOURNE)
for cote in (-1, 1):
    x = cote * (pa_l / 2 - 0.02)
    boite("Plan pied", (0.045, 0.045, zc + pa_h / 2), (x, 0.02, (zc + pa_h / 2) / 2), mat_noir, panneau)
    boite("Plan patin", (0.06, 0.4, 0.03), (x, 0.02, 0.015), mat_noir, panneau)
boite("Plan cadre", (pa_l + 0.08, 0.035, pa_h + 0.08), (0, 0, zc), mat_bois, panneau)
plan("Plan (affiche)", pa_l, pa_h, (0, -0.019, zc), mat_affiche, panneau)
zone("Plan", (pa_l + 0.15, 0.45, zc + pa_h / 2 + 0.06), panneau)


# ---------------------------------------------------------------
# 8. La plaque de présentation (sur une stèle en marbre, plateau incliné)
# ---------------------------------------------------------------
pl_l, pl_h = PLAQUE_TAILLE
stele = racine("Stele de presentation", PRESENTATION_POSITION[0], PRESENTATION_POSITION[1],
               -PRESENTATION_TOURNE)
boite("Stele socle", (0.55, 0.45, 0.08), (0, 0, 0.04), mat_marbre, stele)
boite("Stele", (0.42, 0.32, 1.0), (0, 0, 0.58), mat_marbre, stele)
pente = 30
boite("Stele plateau", (0.5, 0.4, 0.05), (0, 0, 1.1), mat_marbre, stele, rotation_x=pente)
r = math.radians(pente)
plan("Plaque presentation", pl_l, pl_h, (0, -math.sin(r) * 0.027, 1.1 + math.cos(r) * 0.027),
     mat_plaque, stele, rotation=(r - math.pi / 2, 0, 0))
zone("Presentation", (0.6, 0.5, 1.3), stele)


# ---------------------------------------------------------------
# 9. Le décor : potelets et cordons, plantes en pot
# ---------------------------------------------------------------
if AVEC_POTELETS:
    potelets = racine("Potelets", 0, 0)
    haut_crochet = 0.9
    for cote in (-1, 1):
        x = cote * POTELETS_ECART
        for y in POTELETS_Y:
            cylindre("Potelet base", 0.15, 0.03, (x, y, 0.015), mat_laiton, potelets, 20)
            cylindre("Potelet", 0.025, 0.92, (x, y, 0.49), mat_laiton, potelets)
            boule("Potelet boule", 0.045, (x, y, 0.98), mat_laiton, potelets, finesse=2)
        # le cordon : il pend entre les deux potelets
        courbe = bpy.data.curves.new("Cordon", "CURVE")
        courbe.dimensions = "3D"
        courbe.bevel_depth = 0.018
        courbe.bevel_resolution = 2
        sp = courbe.splines.new("BEZIER")
        y0, y1 = POTELETS_Y
        pts = [(x, y0, haut_crochet), (x, (y0 + y1) / 2, haut_crochet - 0.22), (x, y1, haut_crochet)]
        sp.bezier_points.add(len(pts) - 1)
        for bp, co in zip(sp.bezier_points, pts):
            bp.co = co
            bp.handle_left_type = bp.handle_right_type = "AUTO"
        courbe.materials.append(mat_velours)
        marquer(bpy.data.objects.new("Cordon", courbe), col_mobilier, potelets)

if AVEC_PLANTES:
    for cote in (-1, 1):
        plante = racine("Plante", cote * (L - 0.55), P - 0.6)
        cylindre("Pot", 0.22, 0.45, (0, 0, 0.225), mat_pot, plante, 12, rayon_haut=0.27)
        cylindre("Tige", 0.025, 0.5, (0, 0, 0.65), mat_bois, plante, 6)
        boule("Feuillage", 0.4, (0, 0, 1.15), mat_feuilles, plante, finesse=1)


# ---------------------------------------------------------------
# 10. Le pupitre et l'écran de la salle modèle : rangés (pas effacés)
# ---------------------------------------------------------------
def ranger(obj, oui):
    """Déplace un objet (et ses enfants) dans "Rangé (hors rendu)", ou le remet à sa place."""
    for o in [obj, *obj.children_recursive]:
        if oui and col_range not in o.users_collection:
            o["collection_avant"] = o.users_collection[0].name if o.users_collection else "Mobilier"
            for c in list(o.users_collection):
                c.objects.unlink(o)
            col_range.objects.link(o)
        elif not oui and col_range in o.users_collection:
            col_range.objects.unlink(o)
            nouvelle_collection(o.get("collection_avant", "Mobilier")).objects.link(o)


meuble = bpy.data.objects.get("Pupitre (meuble)")
if meuble:
    ranger(meuble, not GARDER_PUPITRE)
    if GARDER_PUPITRE:
        meuble.location = (PUPITRE_POSITION[0], PUPITRE_POSITION[1], 0)
else:
    zone_pupitre = bpy.data.objects.get("Pupitre")
    if zone_pupitre and not GARDER_PUPITRE:
        ranger(zone_pupitre, True)

ecran = bpy.data.objects.get("Ecran")
if ecran:
    ranger(ecran, ECRAN != "mur")
    if ECRAN == "mur":
        # le rectangle de la salle modèle est centré en x = 0, z = 1.8, collé au mur (y = 2.74)
        ecran.location = (ECRAN_X, P - 2.75, ECRAN_Z - 1.8)


print(f"Hall prêt ({HALL_LARGEUR} x {HALL_PROFONDEUR} m). Clique sur l'icône caméra pour "
      "voir à travers la caméra, puis Ctrl + S.")
