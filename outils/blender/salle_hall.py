"""
SALLE D'ACCUEIL (HALL) — La Gnaque
==================================

Transforme une COPIE de la salle modèle en hall d'accueil du musée, d'après
le croquis essais/croquis-hall.png (inspi : essais/inspi-hall.webp) :
  - une salle IMMENSE et VIDE (80 x 22 m, murs de 8 m), plafond ouvert sur
    le ciel étoilé ; la caméra garde son réglage (hauteur d'yeux, focale)
  - de grands TABLEAUX abstraits façon pixel au mur du fond (des cadres :
    la peinture, c'est toi, en petits pixels, voir TABLEAUX ci-dessous)
  - look « FMV » (18 novembre) : au premier plan à droite, la CABINE-GUICHET
    est une PHOTO que tu colles dans Photoshop sur le rendu. Le script ne pose
    à sa place que la zone "Accueil" et son ombre au sol (CABINE_EN_PHOTO).
    La cabine 3D d'avant revient avec AVEC_CABINE = True.
  - à gauche, un PORTANT à t-shirts (zone "Boutique"), si AVEC_PORTANT
    (désactivé pour l'instant)
  - un soleil qui tombe d'en haut (ombres franches) et l'ampoule de la
    salle modèle déplacée dans la cabine (la seule lumière chaude)
  - le pupitre et l'écran de la salle modèle sont RANGÉS dans la collection
    "Rangé (hors rendu)" : invisibles, pas mesurés, mais pas effacés

Le script ne crée AUCUNE image et ne lance pas de rendu. Les textures
(tableaux, cabine, enseigne, t-shirts…) et le rendu, c'est toi.
Chaque matériau neuf a un nœud "TA TEXTURE ICI" en mode Closest.

SANS DANGER POUR TON TRAVAIL
  - Il refuse de tourner dans salle-modele.blend lui-même.
  - Il n'efface QUE les objets qu'il a créés lui-même (ils portent la
    propriété "la_gnaque" = "salle_hall"), y compris ceux de l'ancienne
    version du hall (banque, stèle, potelets…). Tes propres ajouts ne sont
    jamais touchés. Les matériaux sont gardés : tes textures restent.
  - Le relancer refait donc les meubles du script : si tu as retouché
    un de ces meubles à la main, change plutôt les réglages ci-dessous.
    Pour qu'un meuble ne soit plus jamais refait : sélectionne-le,
    panneau Object Properties > Custom Properties, supprime "la_gnaque".

COMMENT L'UTILISER
  1. Ouvre travail/blender/salle-hall.blend (ou, la première fois : ouvre
     travail/blender/salle-modele.blend, File > Save As > travail/blender/salle-hall.blend)
  2. Onglet "Scripting" > Open > ce fichier > ▶ (Run Script)
     (si le script était déjà ouvert dans Blender : Alt + R pour le recharger)
  3. Ctrl + S
  4. Habille (onglet Shading, nœuds "TA TEXTURE ICI"), puis F12
     > Image > Save As > images/musee/salles/salle-hall.png, puis Ctrl + S
     (look FMV : ce rendu part ensuite dans Photoshop, où tu colles la photo
     de la cabine sur son ombre, puis dans DP Animation Maker / After Effects)
  5. Scripting > Open > outils/blender/mesurer_zones.py > ▶
     (écrit data/musee/zones-salle-hall.json : le site trouve tout seul)
"""

import math
import os
import bpy
import bmesh

# ---------------------------------------------------------------
# RÉGLAGES (en mètres et en degrés)
# ---------------------------------------------------------------
HALL_LARGEUR = 80.0      # un très long mur : les murs de côté sortent du cadre
HALL_PROFONDEUR = 22.0   # le mur du fond est à ~21 m de la caméra
HALL_HAUTEUR = 8.0       # pas de plafond, le ciel reste visible au-dessus
TUILE_SOL = 6.0          # une répétition de la texture du sol = 6 m (carreaux de 1 m)
TUILE_MURS = 2.0         # une répétition de la texture des murs = 2 m

# --- les tableaux du mur du fond ---
# 23 novembre : les tableaux sont maintenant de vrais cadres photo posés en calques par le site
# (travail/photoshop/hall-tableaux.psd). False = le mur du fond reste nu dans le rendu.
AVEC_TABLEAUX = False
# Comme des tableaux de jeu en pixels : la taille se compte en "blocs".
# Conseil texture : 16 pixels par bloc (un tableau de 4 x 3 blocs = 64 x 48 px).
BLOC = 1.2               # taille d'un bloc, en mètres
TABLEAUX = [
    # (x sur le mur, hauteur du centre, largeur en blocs, hauteur en blocs)
    (-15.0, 4.4, 4, 3),
    (2.5, 4.4, 4, 3),
    (-6.5, 4.8, 2, 2),
    (-27.0, 4.4, 4, 2),   # ces deux-là ne se voient que sur les écrans très larges
    (28.0, 4.6, 2, 2),
]

# --- la cabine-guichet (premier plan, à droite) ---
# Position comptée depuis la caméra : (à droite de X m, devant de Y m)
# Look « FMV » (18 novembre) : la cabine en 3D est remplacée par une PHOTO
# (travail/sources/hall/, caisse de l'Aladdin Theater, crédits dans travail/sources/hall/credits.txt)
# collée dans Photoshop sur le rendu, puis animée (DP Animation Maker, After
# Effects). La cabine 3D reste dans le script : AVEC_CABINE = True pour y revenir.
AVEC_CABINE = False
# Si AVEC_CABINE = False : le script pose quand même, à l'endroit de la cabine,
# la zone "Accueil" (pour le site) et une ombre au sol (pour le rendu).
CABINE_EN_PHOTO = True
CABINE_PHOTO_TAILLE = (2.2, 1.8, 3.0)   # largeur, profondeur, hauteur de la vraie cabine
OMBRE_CABINE = False       # True = une boîte invisible qui ne fait que son ombre au sol
                           # (False depuis le 19 novembre : l'ombre est peinte dans
                           # Photoshop avec la cabine, pour que le site puisse les
                           # déplacer ensemble, ex. sur téléphone)
CABINE_POSITION = (4.4, 5.4)
CABINE_TOURNE = -80        # la fenêtre se tourne de X degrés vers le milieu de la salle
CABINE_TAILLE = (2.2, 1.8, 2.6)   # largeur, profondeur, hauteur des murs
FENETRE = (1.3, 1.05, 1.95)       # largeur, bas, haut de l'ouverture du guichet
AVEC_TELEPHONE = True
AVEC_PLANS = True          # une pile de plans du musée sur la tablette
AVEC_TABOURET = True       # le tabouret vide de la personne qui n'est pas là
ENSEIGNE_LOGO = True       # le logo (images/logo.png) sur l'enseigne de la cabine
LOGO_FICHIER = "images/logo.png"

# --- le portant à t-shirts (premier plan, à gauche) ---
AVEC_PORTANT = False
PORTANT_POSITION = (-3.2, 3.6)    # (à gauche si négatif, devant de Y m)
PORTANT_TOURNE = 67
PORTANT_LARGEUR = 1.4
PORTANT_HAUTEUR = 1.65
NB_TSHIRTS = 3             # chacun a son matériau : "Tshirt 1", "Tshirt 2"…

# --- la lumière ---
SOLEIL_FORCE = 3.0         # le soleil qui tombe du ciel ouvert (ombres franches)
SOLEIL_ANGLE = (35, -25)   # inclinaison, rotation (degrés)
AMPOULE_DANS_CABINE = True # l'ampoule de la salle modèle éclaire l'intérieur de la cabine
AMPOULE_PUISSANCE = 80     # watts

# --- ce que le script fait de la salle modèle ---
GARDER_PUPITRE = False      # False = le pupitre est rangé
PUPITRE_POSITION = (1.2, 1.3)   # si GARDER_PUPITRE = True : où le poser (x, y)
ECRAN = "ranger"            # "ranger" : pas d'écran dans le hall

ETIQUETTE = "salle_hall"    # marque des objets créés par ce script


# ---------------------------------------------------------------
# 0. Vérifications : on travaille bien sur une copie de la salle modèle
# ---------------------------------------------------------------
scene = bpy.context.scene
nom_fichier = bpy.path.display_name_from_filepath(bpy.data.filepath) if bpy.data.filepath else ""

if not bpy.data.filepath:
    raise SystemExit("Enregistre d'abord ce fichier sous travail/blender/salle-hall.blend "
                     "(File > Save As), à partir de salle-modele.blend.")
if nom_fichier == "salle-modele":
    raise SystemExit("Ceci est la salle modèle : File > Save As > salle-hall.blend d'abord, "
                     "puis relance le script dans la copie.")

salle = bpy.data.objects.get("Salle")
camera = scene.camera
if salle is None or salle.type != "MESH" or camera is None:
    raise SystemExit("Il manque l'objet 'Salle' ou la caméra : pars d'une copie de "
                     "travail/blender/salle-modele.blend.")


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
for donnees in (bpy.data.meshes, bpy.data.curves, bpy.data.lights):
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
recul_camera = camera.location.y + ancien_P      # la caméra est juste à l'entrée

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
camera.data.clip_end = max(camera.data.clip_end, 200)
cam_x, cam_y = camera.location.x, camera.location.y

# Repère dans la vue caméra : le rectangle "Safe Areas" = la partie 16/9 du milieu,
# celle qu'un écran normal montre toujours (le reste n'apparaît que sur les écrans larges).
# À afficher : Camera Properties > Viewport Display > coche "Safe Areas".
scene.safe_areas.title = (1 / 3, 0.0)
scene.safe_areas.action = (1 / 3, 0.0)
camera.data.show_safe_areas = True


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


def materiau(nom, couleur, rugosite=0.8, metal=0.0, avec_texture=True):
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
        mat.diffuse_color = (*couleur, 1)
    if avec_texture:
        noeud_texture(mat, "TA TEXTURE ICI (relie Color -> Base Color)", bsdf)
    return mat


mat_bois = materiau("Bois", (0.22, 0.09, 0.04))          # existe déjà, avec ta texture bois
mat_cabine = materiau("Cabine", (0.62, 0.58, 0.48))
mat_cabine_dedans = materiau("Cabine (dedans)", (0.35, 0.33, 0.28))
mat_tablette = materiau("Tablette guichet", (0.22, 0.09, 0.04))
mat_enseigne = materiau("Enseigne guichet", (0.08, 0.1, 0.25))
mat_plans = materiau("Pile de plans", (0.85, 0.8, 0.65))
mat_telephone = materiau("Telephone", (0.5, 0.05, 0.04), rugosite=0.35)
mat_chrome = materiau("Chrome", (0.8, 0.8, 0.8), rugosite=0.2, metal=1.0, avec_texture=False)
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
    tex.interpolation = "Linear"

    site = os.path.dirname(os.path.dirname(os.path.dirname(bpy.data.filepath)))   # travail/blender/ → dossier du site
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
        print("Logo introuvable :", chemin, "— l'enseigne est posée, ajoute l'image à la main.")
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


def boite(nom, taille, centre, mat, parent, tuile=0.5):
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
    return marquer(obj, col_mobilier, parent)


def forme(nom, points, centre, mat, parent, rotation=(0, 0, 0)):
    """Une forme plate (points x, z) face à la caméra ; UV de 0 à 1 sur sa largeur
    et sa hauteur : ta texture la couvre exactement (le surplus est découpé)."""
    xs, zs = [p[0] for p in points], [p[1] for p in points]
    x0, x1, z0, z1 = min(xs), max(xs), min(zs), max(zs)
    me = bpy.data.meshes.new(nom)
    me.from_pydata([(x, 0, z) for x, z in points], [], [list(range(len(points)))])
    couche = me.uv_layers.new(name="UVMap")
    for loop in me.loops:
        x, z = points[loop.vertex_index]
        couche.data[loop.index].uv = ((x - x0) / (x1 - x0), (z - z0) / (z1 - z0))
    me.materials.append(mat)
    obj = bpy.data.objects.new(nom, me)
    obj.location = centre
    obj.rotation_euler = rotation
    return marquer(obj, col_mobilier, parent)


def plan(nom, largeur, hauteur, centre, mat, parent, rotation=(0, 0, 0)):
    """Un rectangle face à la caméra, UV de 0 à 1 : ta texture le couvre exactement."""
    lx, lz = largeur / 2, hauteur / 2
    return forme(nom, [(-lx, -lz), (lx, -lz), (lx, lz), (-lx, lz)], centre, mat, parent, rotation)


def cylindre(nom, rayon, hauteur, centre, mat, parent, segments=12):
    bm = bmesh.new()
    bm.loops.layers.uv.new("UVMap")
    bmesh.ops.create_cone(bm, cap_ends=True, segments=segments, radius1=rayon,
                          radius2=rayon, depth=hauteur, calc_uvs=True)
    me = bpy.data.meshes.new(nom)
    bm.to_mesh(me)
    bm.free()
    me.materials.append(mat)
    obj = bpy.data.objects.new(nom, me)
    obj.location = centre
    return marquer(obj, col_mobilier, parent)


def zone(nom, taille, parent, centre_xy=(0, 0), z_bas=0.0):
    """Une boîte invisible au rendu, dans "Zones cliquables" (mesurée par mesurer_zones.py)."""
    z = bpy.data.objects.new(nom, None)
    z.empty_display_type = "CUBE"
    z.empty_display_size = 0.5          # 1 x 1 x 1 avant mise à l'échelle
    z.scale = taille
    z.location = (centre_xy[0], centre_xy[1], z_bas + taille[2] / 2)
    z.show_name = True
    return marquer(z, col_zones, parent)


# ---------------------------------------------------------------
# 5. Les tableaux du mur du fond
# ---------------------------------------------------------------
for i, (x, zc, bl, bh) in enumerate(TABLEAUX if AVEC_TABLEAUX else [], start=1):
    tl, th = bl * BLOC, bh * BLOC
    tableau = racine(f"Tableau {i}", x, P)
    boite(f"Tableau {i} cadre", (tl + 0.24, 0.1, th + 0.24), (0, -0.05, zc), mat_bois, tableau)
    plan(f"Tableau {i} (toile)", tl, th, (0, -0.102, zc),
         materiau(f"Tableau {i}", (0.3, 0.3, 0.35)), tableau)


# ---------------------------------------------------------------
# 6. La cabine-guichet (vide)
#    Repère local : la fenêtre regarde vers -y (vers la caméra avant rotation).
# ---------------------------------------------------------------
if AVEC_CABINE:
    cL, cP, cH = CABINE_TAILLE
    fl, fb, fh = FENETRE
    e = 0.08                       # épaisseur des murs
    z0 = 0.12                      # hauteur du socle
    cabine = racine("Cabine guichet", cam_x + CABINE_POSITION[0], cam_y + CABINE_POSITION[1],
                    CABINE_TOURNE)

    boite("Cabine socle", (cL + 0.1, cP + 0.1, z0), (0, 0, z0 / 2), mat_cabine, cabine)
    boite("Cabine fond", (cL, e, cH), (0, cP / 2 - e / 2, z0 + cH / 2), mat_cabine, cabine)
    for cote in (-1, 1):
        boite("Cabine cote", (e, cP - 2 * e, cH), (cote * (cL / 2 - e / 2), 0, z0 + cH / 2),
              mat_cabine, cabine)
    # la façade, découpée autour de la fenêtre
    yf = -cP / 2 + e / 2
    boite("Cabine facade bas", (cL, e, fb - z0), (0, yf, (z0 + fb) / 2), mat_cabine, cabine)
    boite("Cabine facade haut", (cL, e, z0 + cH - fh), (0, yf, (fh + z0 + cH) / 2), mat_cabine, cabine)
    montant = (cL - fl) / 2
    for cote in (-1, 1):
        boite("Cabine montant", (montant, e, fh - fb), (cote * (fl / 2 + montant / 2), yf, (fb + fh) / 2),
              mat_cabine, cabine)
    # l'intérieur, un peu plus sombre (plaqué contre les murs)
    boite("Cabine dedans", (cL - 2 * e - 0.01, 0.01, cH), (0, cP / 2 - e - 0.006, z0 + cH / 2),
          mat_cabine_dedans, cabine)
    # le toit (il dépasse un peu) et l'enseigne posée dessus, côté fenêtre
    boite("Cabine toit", (cL + 0.3, cP + 0.3, 0.15), (0, 0, z0 + cH + 0.075), mat_cabine, cabine)
    ens_l, ens_h = cL * 0.85, 0.55
    z_ens = z0 + cH + 0.15 + ens_h / 2
    boite("Enseigne", (ens_l, 0.08, ens_h), (0, -cP / 2 + 0.02, z_ens), mat_enseigne, cabine)
    if ENSEIGNE_LOGO:
        mat_logo, rapport = materiau_logo()
        lh = ens_h * 0.8
        lw = min(lh * rapport, ens_l * 0.9)
        plan("Enseigne logo", lw, lw / rapport, (0, -cP / 2 - 0.025, z_ens), mat_logo, cabine)
    # la tablette du guichet, qui dépasse dehors et dedans
    boite("Tablette guichet", (fl + 0.2, 0.5, 0.04), (0, -cP / 2 + 0.04, fb + 0.02), mat_tablette, cabine)
    haut_tablette = fb + 0.04
    if AVEC_PLANS:
        for k in range(3):        # trois paquets un peu de travers
            p = boite("Pile de plans", (0.21, 0.3, 0.025), (-0.35 + k * 0.01, -cP / 2 - 0.02,
                      haut_tablette + 0.0125 + k * 0.025), mat_plans, cabine)
            p.rotation_euler.z = math.radians((-6, 4, -2)[k])
    if AVEC_TELEPHONE:
        boite("Telephone socle", (0.2, 0.18, 0.07), (0.38, -cP / 2 + 0.02, haut_tablette + 0.035),
              mat_telephone, cabine)
        boite("Telephone combine", (0.24, 0.06, 0.05), (0.38, -cP / 2 + 0.02, haut_tablette + 0.095),
              mat_telephone, cabine)
    if AVEC_TABOURET:
        cylindre("Tabouret assise", 0.18, 0.05, (0.2, 0.25, z0 + 0.72), mat_bois, cabine, 16)
        cylindre("Tabouret pied", 0.025, 0.7, (0.2, 0.25, z0 + 0.35), mat_noir, cabine)
        cylindre("Tabouret base", 0.16, 0.02, (0.2, 0.25, z0 + 0.01), mat_noir, cabine, 16)

    zone("Accueil", (cL + 0.35, cP + 0.4, z0 + cH + 0.15 + ens_h), cabine)

elif CABINE_EN_PHOTO:
    # La cabine sera une PHOTO collée dans Photoshop sur le rendu. Ici, rien de
    # visible : seulement de quoi la caler et l'intégrer.
    cL, cP, cH = CABINE_PHOTO_TAILLE
    cabine = racine("Emplacement cabine (photo)", cam_x + CABINE_POSITION[0],
                    cam_y + CABINE_POSITION[1], CABINE_TOURNE)
    # la zone cliquable, pour que le site garde l'action "Accueil"
    zone("Accueil", (cL, cP, cH), cabine)
    if OMBRE_CABINE:
        # une boîte invisible pour la caméra mais qui fait de l'ombre au sol :
        # l'ombre de la cabine est déjà juste dans le rendu, dans le sens du soleil
        ombre = boite("Ombre cabine (invisible)", (cL, cP, cH), (0, 0, cH / 2),
                      mat_cabine, cabine)
        ombre.visible_camera = False
        ombre.visible_glossy = False      # pas de reflet dans le sol de marbre
        ombre.visible_diffuse = False


# ---------------------------------------------------------------
# 7. Le portant à t-shirts
# ---------------------------------------------------------------
# la silhouette d'un t-shirt (x, z), le haut du col en z = 0
TSHIRT = [(-0.09, 0), (-0.2, -0.03), (-0.31, -0.15), (-0.25, -0.25), (-0.18, -0.2),
          (-0.18, -0.68), (0.18, -0.68), (0.18, -0.2), (0.25, -0.25), (0.31, -0.15),
          (0.2, -0.03), (0.09, 0), (0, -0.06)]

if AVEC_PORTANT:
    pL, pH = PORTANT_LARGEUR, PORTANT_HAUTEUR
    portant = racine("Portant", cam_x + PORTANT_POSITION[0], cam_y + PORTANT_POSITION[1],
                     PORTANT_TOURNE)
    for cote in (-1, 1):
        x = cote * pL / 2
        boite("Portant montant", (0.03, 0.03, pH), (x, 0, pH / 2 + 0.06), mat_chrome, portant)
        boite("Portant pied", (0.04, 0.5, 0.03), (x, 0, 0.075), mat_chrome, portant)
        for y in (-0.22, 0.22):
            cylindre("Portant roulette", 0.03, 0.04, (x, y, 0.03), mat_noir, portant, 8)
    barre_z = pH + 0.06
    boite("Portant barre", (pL + 0.06, 0.03, 0.03), (0, 0, barre_z), mat_chrome, portant)
    n = max(1, NB_TSHIRTS)
    ecart = min(0.5, (pL - 0.3) / max(1, n - 1)) if n > 1 else 0
    for k in range(n):
        x = (k - (n - 1) / 2) * ecart
        milieu = abs(k - (n - 1) / 2) < 0.01
        y = -0.08 if milieu else -0.04            # celui du milieu passe devant
        boite("Cintre crochet", (0.012, 0.012, 0.07), (x, -0.02, barre_z - 0.035), mat_chrome, portant)
        forme(f"Tshirt {k + 1}", TSHIRT, (x, y, barre_z - 0.07),
              materiau(f"Tshirt {k + 1}", (0.9, 0.9, 0.88)), portant,
              rotation=(0, 0, math.radians((-4, 3, -2, 5)[k % 4])))
    zone("Boutique", (pL + 0.2, 0.6, pH + 0.12), portant)


# ---------------------------------------------------------------
# 8. La lumière : un soleil qui tombe du ciel ouvert, l'ampoule dans la cabine
# ---------------------------------------------------------------
soleil_data = bpy.data.lights.new("Soleil du hall", "SUN")
soleil_data.energy = SOLEIL_FORCE
soleil_data.color = (1.0, 0.97, 0.92)
soleil = bpy.data.objects.new("Soleil du hall", soleil_data)
soleil.location = (0, 0, H + 2)
soleil.rotation_euler = (math.radians(SOLEIL_ANGLE[0]), 0, math.radians(SOLEIL_ANGLE[1]))
marquer(soleil, col_mobilier)

ampoule = bpy.data.objects.get("Ampoule")
if ampoule and ampoule.type == "LIGHT":
    dans_cabine = AVEC_CABINE and AMPOULE_DANS_CABINE
    if dans_cabine:
        ampoule.location = (cabine.location.x, cabine.location.y, z0 + cH - 0.3)
        ampoule.data.energy = AMPOULE_PUISSANCE
    ampoule.hide_render = not dans_cabine


# ---------------------------------------------------------------
# 9. Le pupitre et l'écran de la salle modèle : rangés (pas effacés)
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


print(f"Hall prêt ({HALL_LARGEUR} x {HALL_PROFONDEUR} m). Clique sur l'icône caméra pour "
      "voir à travers la caméra, puis Ctrl + S.")
