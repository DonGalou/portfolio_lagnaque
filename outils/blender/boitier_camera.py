# La Gnaque — caméra et lumières pour voir le boîtier de CD-ROM
#
# À lancer dans le fichier du boîtier (BlendKit « Sublime Cd + Case » déjà importé) :
# onglet Scripting > Open > ce fichier > Run Script (Alt + P).
#
# Ce que fait le script :
#   - trouve le boîtier (l'objet vide « Sublime Cd + Case », ou le parent du livret « book.xxx ») ;
#   - pose une caméra qui le cadre, en suivant son orientation (même s'il a été tourné) ;
#   - ajoute 3 lumières douces (principale, secondaire, reflet sur le couvercle) ;
#   - règle l'image (1920 × 1080) et fait de cette caméra la caméra de la scène.
# Il NE touche PAS au boîtier ni aux autres objets : il ne remplace que ses propres objets
# (marqués « la_gnaque = boitier »), on peut donc le relancer autant de fois qu'on veut.
# Il n'enregistre pas le fichier : Ctrl + S si le résultat te plaît.

import math
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------- réglages
VUE = "face"            # "face" = bien de face (pour juger la jaquette)
                        # "trois-quarts" = un peu de biais (plus vivant, pour plus tard)
FOCALE = 85             # mm ; longue focale = peu de déformation, façon photo de produit
MARGE = 1.25            # 1 = le boîtier touche les bords de l'image ; 1.25 = un peu d'air
LARGEUR, HAUTEUR = 1920, 1080
AVEC_LUMIERES = True
PUISSANCE = 1.0         # multiplie la force des 3 lumières (0.5 = moitié moins fort)
MOTEUR_CYCLES = True    # False = garder EEVEE (mais le plastique y sort noir, voir plus bas)
ECHANTILLONS = 128      # qualité du rendu Cycles (plus = plus propre et plus lent)

MARQUE = "boitier"
NOM_COLLECTION = "Prise de vue boîtier"


# ---------------------------------------------------------------- outils
def trouver_boitier():
    for o in bpy.data.objects:
        if o.type == 'EMPTY' and o.name.startswith("Sublime Cd + Case"):
            return o
    for o in bpy.data.objects:
        if o.name.startswith("book.") and o.parent:
            return o.parent
    raise RuntimeError("Boîtier introuvable : importe d'abord « Sublime Cd + Case » avec BlendKit.")


def descendants(racine):
    res = []
    pile = list(racine.children)
    while pile:
        o = pile.pop()
        res.append(o)
        pile.extend(o.children)
    return res


def effacer_anciens():
    for o in [o for o in bpy.data.objects if o.get("la_gnaque") == MARQUE]:
        donnees = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if donnees and donnees.users == 0:
            if isinstance(donnees, bpy.types.Camera):
                bpy.data.cameras.remove(donnees)
            elif isinstance(donnees, bpy.types.Light):
                bpy.data.lights.remove(donnees)


def collection():
    col = bpy.data.collections.get(NOM_COLLECTION)
    if col is None:
        col = bpy.data.collections.new(NOM_COLLECTION)
        bpy.context.scene.collection.children.link(col)
    return col


def orienter(obj, position, cible, haut):
    """Place obj en `position`, regardant `cible`, avec `haut` vers le haut de l'image."""
    arriere = (position - cible).normalized()          # l'axe Z local pointe à l'opposé du regard
    droite = haut.cross(arriere).normalized()
    haut_vrai = arriere.cross(droite).normalized()
    rot = Matrix((droite, haut_vrai, arriere)).transposed()
    obj.matrix_world = Matrix.Translation(position) @ rot.to_4x4()


def lumiere(nom, taille, watts, position, cible, haut, col):
    donnees = bpy.data.lights.new(nom, 'AREA')
    donnees.shape = 'RECTANGLE'
    donnees.size, donnees.size_y = taille, taille * 0.6
    donnees.energy = watts * PUISSANCE
    obj = bpy.data.objects.new(nom, donnees)
    obj["la_gnaque"] = MARQUE
    col.objects.link(obj)
    orienter(obj, position, cible, haut)
    return obj


# ---------------------------------------------------------------- le boîtier et son repère
racine = trouver_boitier()
pieces = [o for o in descendants(racine) if o.type == 'MESH']
R = racine.matrix_world.to_3x3().normalized()
droite = (R @ Vector((1, 0, 0))).normalized()   # charnière à gauche, comme un vrai boîtier
haut = (R @ Vector((0, 1, 0))).normalized()     # haut de la jaquette
devant = (R @ Vector((0, 0, 1))).normalized()   # côté du couvercle (la jaquette)

coins = [o.matrix_world @ Vector(c) for o in pieces for c in o.bound_box]
origine = racine.matrix_world.translation


def etendue(axe):
    valeurs = [(c - origine).dot(axe) for c in coins]
    return min(valeurs), max(valeurs)


(x0, x1), (y0, y1), (z0, z1) = etendue(droite), etendue(haut), etendue(devant)
centre = origine + droite * (x0 + x1) / 2 + haut * (y0 + y1) / 2 + devant * (z0 + z1) / 2
larg, haut_boitier, epaisseur = x1 - x0, y1 - y0, z1 - z0

# ---------------------------------------------------------------- caméra
effacer_anciens()
col = collection()
scene = bpy.context.scene
scene.render.resolution_x, scene.render.resolution_y = LARGEUR, HAUTEUR
scene.render.resolution_percentage = 100

cam_donnees = bpy.data.cameras.new("Caméra boîtier")
cam_donnees.lens = FOCALE
cam_donnees.sensor_fit = 'HORIZONTAL'
cam_donnees.sensor_width = 36
cam_donnees.clip_start = 0.01
cam = bpy.data.objects.new("Caméra boîtier", cam_donnees)
cam["la_gnaque"] = MARQUE
col.objects.link(cam)

if VUE == "trois-quarts":
    direction = (devant + droite * 0.45 - haut * 0.30).normalized()
else:
    direction = devant

# distance pour que le boîtier tienne en largeur et en hauteur (avec la marge)
demi_l = math.atan(cam_donnees.sensor_width / 2 / FOCALE)
demi_h = math.atan(cam_donnees.sensor_width * HAUTEUR / LARGEUR / 2 / FOCALE)
distance = max(larg * MARGE / 2 / math.tan(demi_l),
               haut_boitier * MARGE / 2 / math.tan(demi_h)) + epaisseur
orienter(cam, centre + direction * distance, centre, haut)
cam_donnees.clip_end = distance * 10
scene.camera = cam

# ---------------------------------------------------------------- lumières
if AVEC_LUMIERES:
    d = distance
    # principale : en haut à gauche, devant
    lumiere("Lumière principale", d * 0.6, 40 * d * d,
            centre + (devant * 1.0 - droite * 0.7 + haut * 0.6) * d, centre, haut, col)
    # secondaire : à droite, plus faible, pour déboucher les ombres
    lumiere("Lumière secondaire", d * 0.8, 12 * d * d,
            centre + (devant * 0.8 + droite * 0.9 - haut * 0.2) * d, centre, haut, col)
    # reflet : grande et allongée, presque dans l'axe, pour une bande claire sur le plastique
    lumiere("Lumière reflet", d * 1.2, 15 * d * d,
            centre + (devant * 1.2 + haut * 0.9) * d, centre, droite, col)

# Moteur : Cycles. Avec EEVEE, les couches de plastique transparent empilées (couvercle,
# fond, support du CD) sortent NOIRES : EEVEE ne sait pas traverser plusieurs vitres.
if MOTEUR_CYCLES:
    scene.render.engine = 'CYCLES'
    scene.cycles.samples = ECHANTILLONS
    scene.cycles.use_denoising = True
    try:
        scene.cycles.device = 'GPU'
    except TypeError:
        pass

# Un monde gris neutre si la scène n'en a pas (sinon le plastique reflète du noir)
if scene.world is None:
    monde = bpy.data.worlds.new("Monde boîtier")
    monde.color = (0.05, 0.05, 0.05)
    scene.world = monde

print(f"[boîtier] caméra posée ({VUE}) à {distance:.3f} m ; boîtier {larg*100:.1f} × {haut_boitier*100:.1f} cm")
