# La Gnaque — l'animation du boîtier de CD-ROM pour l'intro du musée
#
# À lancer dans teaser/travail/blender/boitier-cd.blend (après boitier_camera.py,
# boitier_dos.py, boitier_cd.py, boitier_studio.py) : onglet Scripting > Open > ce fichier >
# Run Script (Alt + P). On peut le relancer autant de fois qu'on veut.
#
# Une seule animation, en trois morceaux que le site découpe ensuite :
#   1. LE TOUR      images 1 à 144    : le boîtier fermé fait un tour complet (boucle sans raccord)
#   2. L'OUVERTURE  images 145 à 250  : le couvercle s'ouvre, le CD sort du plateau et vient
#                                       vers nous en se mettant à tourner
#   3. LE CD        images 251 à 346  : le CD tourne sur lui-même (boucle sans raccord)
#   (à 48 images/s depuis le 20 décembre ; avant : 24 images/s, moitié moins d'images)
#
# Ce que fait le script :
#   - ajoute 3 objets vides (Empty) qui portent l'animation : « Pivot intro » (le tour),
#     « Charnière intro » (le couvercle : cd door, livret, crochets), « Axe du CD intro » ;
#   - pose sa propre caméra « Caméra intro » (plus large que celle de boitier_camera.py,
#     pour que le couvercle ouvert tienne dans l'image), qui glisse pendant l'ouverture ;
#   - règle le rendu : fond transparent, PNG avec transparence, 48 images/s, sortie dans
#     teaser/travail/blender/rendus/intro-48/ (0001.png, 0002.png…).
# Il ne déforme ni ne modifie aucune pièce du boîtier : il les accroche à ses objets vides.
# Relancé, il décroche tout, efface ses objets et recommence.
#
# Ensuite (c'est toi) : Ctrl + S, puis Render > Render Animation (Ctrl + F12).
# Pour juger avant le vrai rendu : la barre d'espace dans la vue caméra (icône caméra),
# ou un rendu à 25 % (RENDU_POURCENT).

import math
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------- réglages
# 20 décembre : passé de 24 à 48 images/s (le CD saccadait : 7,5° d'une image à l'autre).
# Toutes les durées ci-dessous ont été doublées : mêmes vitesses, deux fois plus d'images.
IMAGES_PAR_SECONDE = 48
TOUR = 144                 # durée d'un tour du boîtier, en images (144 = 3 s)
OUVERTURE = 60             # durée de l'ouverture du couvercle (60 = 1,25 s)
ANGLE_COUVERCLE = 165      # degrés ; 180 = couvercle à plat, à gauche
CD_ATTENTE = 50            # le CD commence à sortir 50 images (1,04 s) après le début de l'ouverture
CD_SORTIE = 56             # durée de la sortie du CD (il monte et vient au centre)
TOUR_CD = 96               # durée d'un tour du CD une fois lancé (96 = 2 s)
CD_SENS = -1               # -1 = sens des aiguilles d'une montre, vu de face ; 1 = l'inverse

TAILLE_BOITIER = 0.50      # hauteur du boîtier fermé dans l'image (0.5 = la moitié)
TAILLE_CD = 0.62           # diamètre du CD sorti, rapporté à la hauteur de l'image

LARGEUR, HAUTEUR = 1920, 1080
RENDU_POURCENT = 100       # 25 = rendu d'essai rapide en 480 × 270
ECHANTILLONS = 128         # Cycles ; sur la carte graphique, ça reste rapide (~3 s l'image)
SEUIL_BRUIT = 0.03         # échantillonnage adaptatif : s'arrête plus tôt là où c'est déjà propre
RENDU_EFFICACE = True      # carte graphique (OptiX), débruitage sur la carte (voir plus bas)
FOCALE = 85
AFFICHER_LIVRET = True     # le livret (la jaquette) était caché au rendu dans le fichier
CACHER_DOUBLON = False     # le modèle a 2 couvercles en verre superposés (cd door.028 et .029) ;
                           # True = n'en garder qu'un (pas nécessaire : la jaquette sombre venait des caustiques)
SORTIE = "//rendus/intro-48/"   # (l'ancien rendu à 24 images/s, rendus/intro/, supprimé le 20 décembre)

MARQUE = "intro"
NOM_COLLECTION = "Animation intro"

# ---------------------------------------------------------------- outils
scene = bpy.context.scene


def trouver_boitier():
    for o in bpy.data.objects:
        if o.type == 'EMPTY' and o.name.startswith("Sublime Cd + Case"):
            return o
    for o in bpy.data.objects:
        if o.name.startswith("book.") and o.parent and o.parent.get("la_gnaque") != MARQUE:
            return o.parent
    raise RuntimeError("Boîtier introuvable : importe d'abord « Sublime Cd + Case » avec BlendKit.")


def objets(debut):
    return [o for o in bpy.data.objects if o.name.startswith(debut)]


def accrocher(enfant, parent):
    """Change le parent sans faire bouger l'objet."""
    mw = enfant.matrix_world.copy()
    enfant.parent = parent
    enfant.matrix_world = mw


def collection():
    col = bpy.data.collections.get(NOM_COLLECTION)
    if col is None:
        col = bpy.data.collections.new(NOM_COLLECTION)
        scene.collection.children.link(col)
    return col


def vide(nom, col):
    o = bpy.data.objects.new(nom, None)
    o.empty_display_type = 'ARROWS'
    o.empty_display_size = 0.03
    o["la_gnaque"] = MARQUE
    col.objects.link(o)
    return o


def effacer_anciens():
    """Remet le boîtier comme avant le script (tout au repos, image 1), puis efface nos objets."""
    nos_objets = [o for o in bpy.data.objects if o.get("la_gnaque") == MARQUE]
    if not nos_objets:
        return
    scene.frame_set(1)
    for o in nos_objets:
        for enfant in list(o.children):
            if enfant.get("la_gnaque") == MARQUE:
                continue
            parent_avant = enfant.get("la_gnaque_parent")
            accrocher(enfant, bpy.data.objects.get(parent_avant) if parent_avant else None)
    for o in nos_objets:
        donnees = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if donnees and donnees.users == 0 and isinstance(donnees, bpy.types.Camera):
            bpy.data.cameras.remove(donnees)


def orienter(obj, position, cible, haut):
    arriere = (position - cible).normalized()
    droite = haut.cross(arriere).normalized()
    haut_vrai = arriere.cross(droite).normalized()
    rot = Matrix((droite, haut_vrai, arriere)).transposed()
    obj.matrix_world = Matrix.Translation(position) @ rot.to_4x4()


def lisse(t):
    """0 → 1 en douceur (démarre et s'arrête lentement)."""
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def centre_boite(liste):
    coins = [o.matrix_world @ Vector(c) for o in liste for c in o.bound_box]
    mn = Vector([min(c[i] for c in coins) for i in range(3)])
    mx = Vector([max(c[i] for c in coins) for i in range(3)])
    return (mn + mx) / 2, mx - mn


# ---------------------------------------------------------------- on repart de zéro
effacer_anciens()
racine = trouver_boitier()
col = collection()
scene.frame_set(1)
bpy.context.view_layer.update()

couvercle = objets("cd door.") + objets("book.") + objets("hook.")
cd = objets("CD.")[0]
charniere_maillage = objets("bisagra.")[0]
pieces = [o for o in racine.children_recursive if o.type == 'MESH']

if AFFICHER_LIVRET:
    for o in objets("book."):
        o.hide_render = False
        o.hide_viewport = False

for o in sorted(objets("cd door."), key=lambda o: o.name)[1:]:
    o.hide_render = CACHER_DOUBLON
    o.hide_viewport = CACHER_DOUBLON

R = racine.matrix_world.to_3x3().normalized()
axe_x = (R @ Vector((1, 0, 0))).normalized()   # vers l'ouverture (charnière à gauche)
axe_y = (R @ Vector((0, 1, 0))).normalized()   # haut de la jaquette
axe_z = (R @ Vector((0, 0, 1))).normalized()   # côté du couvercle

centre, _ = centre_boite(pieces)
coins = [o.matrix_world @ Vector(c) for o in pieces for c in o.bound_box]
hauteur_boitier = max((c - centre).dot(axe_y) for c in coins) - min((c - centre).dot(axe_y) for c in coins)
centre_charniere, _ = centre_boite([charniere_maillage])
centre_cd, _ = centre_boite([cd])
coins_cd = [cd.matrix_world @ Vector(c) for c in cd.bound_box]
diametre_cd = max((c - centre_cd).dot(axe_x) for c in coins_cd) - min((c - centre_cd).dot(axe_x) for c in coins_cd)

# ---------------------------------------------------------------- les objets vides
# 1. le pivot du tour, au centre du boîtier, orienté comme lui ; le boîtier y est accroché
pivot = vide("Pivot intro", col)
pivot.matrix_world = Matrix.Translation(centre) @ R.to_4x4()
bpy.context.view_layer.update()
racine["la_gnaque_parent"] = racine.parent.name if racine.parent else ""
accrocher(racine, pivot)

# 2. la charnière : sur l'axe de la charnière du modèle, accrochée au boîtier
charniere = vide("Charnière intro", col)
charniere.parent = racine
charniere.matrix_world = Matrix.Translation(centre_charniere) @ R.to_4x4()
bpy.context.view_layer.update()
for o in couvercle:
    o["la_gnaque_parent"] = o.parent.name if o.parent else ""
    accrocher(o, charniere)

# 3. l'axe du CD, au centre du CD
axe_cd = vide("Axe du CD intro", col)
axe_cd.parent = racine
axe_cd.matrix_world = Matrix.Translation(centre_cd) @ R.to_4x4()
bpy.context.view_layer.update()
cd["la_gnaque_parent"] = cd.parent.name if cd.parent else ""
accrocher(cd, axe_cd)

# ---------------------------------------------------------------- la caméra
cam_donnees = bpy.data.cameras.new("Caméra intro")
cam_donnees.lens = FOCALE
cam_donnees.sensor_fit = 'HORIZONTAL'
cam_donnees.sensor_width = 36
cam_donnees.clip_start = 0.01
cam = bpy.data.objects.new("Caméra intro", cam_donnees)
cam["la_gnaque"] = MARQUE
col.objects.link(cam)

capteur_h = 36 * HAUTEUR / LARGEUR
champ_h = hauteur_boitier / TAILLE_BOITIER                 # hauteur vue au niveau du boîtier
distance = champ_h * FOCALE / capteur_h
cam_donnees.clip_end = distance * 10

# boîtier ouvert : on centre sur la charnière (couvercle à gauche, plateau à droite)
cible_fermee = centre
cible_ouverte = centre + axe_x * (centre_charniere - centre).dot(axe_x)

# le CD sorti : au centre de l'image, rapproché de la caméra pour qu'il fasse TAILLE_CD
recul = diametre_cd / TAILLE_CD * FOCALE / capteur_h       # distance caméra → CD voulue
cd_sorti = cible_ouverte + axe_z * (distance - recul)

# ---------------------------------------------------------------- le calendrier
debut_ouv = TOUR + 1
fin_ouv = debut_ouv + OUVERTURE
debut_cd = debut_ouv + CD_ATTENTE
fin_cd = debut_cd + CD_SORTIE
derniere = fin_cd + TOUR_CD - 1          # la boucle du CD : fin_cd … derniere
vitesse_cd = 2 * math.pi / TOUR_CD       # radians par image, une fois lancé

pref = bpy.context.preferences.edit
interp_avant = pref.keyframe_new_interpolation_type
pref.keyframe_new_interpolation_type = 'LINEAR'

pos_cd_repos = axe_cd.location.copy()
pos_cd_sorti = racine.matrix_world.inverted() @ cd_sorti   # dans le repère du boîtier (au repos)

for f in range(1, derniere + 2):          # une image de plus : la boucle tombe juste
    # le tour (1 → TOUR+1 = 360°), puis il reste de face
    pivot.rotation_euler = (0, 2 * math.pi * min(f - 1, TOUR) / TOUR, 0)
    pivot.keyframe_insert("rotation_euler", frame=f)

    # le couvercle tourne autour de la charnière ; le bord libre se lève vers nous
    t = lisse((f - debut_ouv) / OUVERTURE)
    charniere.rotation_euler = (0, -math.radians(ANGLE_COUVERCLE) * t, 0)
    charniere.keyframe_insert("rotation_euler", frame=f)

    # le CD : d'abord il monte tout droit, puis il glisse au centre
    t = (f - debut_cd) / CD_SORTIE
    monte = lisse(t * 1.6)
    glisse = lisse((t - 0.25) / 0.75)
    depart, arrivee = pos_cd_repos, pos_cd_sorti
    axe_cd.location = Vector((
        depart.x + (arrivee.x - depart.x) * glisse,
        depart.y + (arrivee.y - depart.y) * glisse,
        depart.z + (arrivee.z - depart.z) * monte,
    ))
    axe_cd.keyframe_insert("location", frame=f)

    # sa rotation : il accélère pendant la sortie, puis tourne à vitesse fixe
    d = f - debut_cd
    if d <= 0:
        angle = 0.0
    elif d <= CD_SORTIE:
        angle = vitesse_cd * d * d / (2 * CD_SORTIE)
    else:
        angle = vitesse_cd * CD_SORTIE / 2 + vitesse_cd * (d - CD_SORTIE)
    axe_cd.rotation_euler = (0, 0, CD_SENS * angle)
    axe_cd.keyframe_insert("rotation_euler", frame=f)

    # la caméra glisse vers la charnière pendant l'ouverture
    t = lisse((f - debut_ouv) / OUVERTURE)
    cible = cible_fermee.lerp(cible_ouverte, t)
    orienter(cam, cible + axe_z * distance, cible, axe_y)
    cam.keyframe_insert("location", frame=f)
    cam.keyframe_insert("rotation_euler", frame=f)

pref.keyframe_new_interpolation_type = interp_avant

# ---------------------------------------------------------------- le rendu
scene.camera = cam
scene.frame_start, scene.frame_end = 1, derniere
scene.frame_set(1)
scene.render.fps = IMAGES_PAR_SECONDE
scene.render.fps_base = 1
scene.render.resolution_x, scene.render.resolution_y = LARGEUR, HAUTEUR
scene.render.resolution_percentage = RENDU_POURCENT
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.color_depth = '8'
scene.render.filepath = SORTIE
scene.render.use_motion_blur = False
if scene.render.engine == 'CYCLES':
    scene.cycles.samples = ECHANTILLONS
    scene.cycles.use_denoising = True
    scene.cycles.film_transparent_glass = True   # le plastique reste transparent sur le fond vide
    scene.render.use_persistent_data = True      # plus rapide d'une image à l'autre

# ---------------------------------------------------------------- rendu efficace
# Le réglage le plus important : calculer sur la carte graphique (RTX 3060 Ti, avec OptiX).
# Dans les préférences, le moteur de calcul était sur « None » : Cycles calculait sur le
# processeur, plusieurs fois plus lentement. Le script le règle et enregistre les préférences
# (Edit > Preferences > System > Cycles Render Devices : OptiX, la carte cochée).
if RENDU_EFFICACE:
    scene.render.engine = 'CYCLES'
    c = scene.cycles
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = 'OPTIX'
        prefs.get_devices_for_type('OPTIX')
        for d in prefs.devices:
            d.use = d.type == 'OPTIX'                # la carte seule : avec le processeur en plus, c'est souvent plus lent
        c.device = 'GPU'
        if not bpy.app.background:
            bpy.ops.wm.save_userpref()
    except Exception as e:
        print("[intro] OptiX indisponible, rendu sur le processeur :", e)
    c.samples = ECHANTILLONS
    c.use_adaptive_sampling = True
    c.adaptive_threshold = SEUIL_BRUIT
    c.use_denoising = True
    c.denoiser = 'OPENIMAGEDENOISE'
    c.denoising_input_passes = 'RGB_ALBEDO_NORMAL'
    c.denoising_prefilter = 'ACCURATE'
    c.denoising_use_gpu = True
    c.use_animated_seed = False        # même bruit d'une image à l'autre : moins de grouillement
    # rebonds : comme le réglage d'origine (12), pour traverser toutes les épaisseurs de plastique
    c.max_bounces = 12
    c.diffuse_bounces = 4
    c.glossy_bounces = 4
    c.transmission_bounces = 12
    c.transparent_max_bounces = 8
    c.volume_bounces = 0
    # caustiques ALLUMÉES, surtout pas éteintes : sans elles, la lumière ne traverse plus le
    # plastique et la jaquette, sous le couvercle, sort presque noire (essayé le 7 décembre)
    c.caustics_reflective = True
    c.caustics_refractive = True
    c.blur_glossy = 1.0
    c.sample_clamp_indirect = 10       # coupe les points blancs isolés (« fireflies »)

print(f"[intro] tour 1-{TOUR}, ouverture {debut_ouv}-{fin_cd - 1}, CD en boucle {fin_cd}-{derniere}")
print(f"[intro] caméra à {distance*100:.0f} cm ; CD sorti à {recul*100:.0f} cm de la caméra")
