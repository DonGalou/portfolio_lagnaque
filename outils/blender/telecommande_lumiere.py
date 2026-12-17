# La Gnaque — la lumière de la salle sur la main qui tient la télécommande (14 décembre)
#
# À lancer dans travail/blender/télécommande-main.blend, APRÈS les autres scripts de la
# télécommande : onglet Scripting > Open > ce fichier > Run Script (Alt + P), puis Ctrl + S.
#
# Pourquoi : la main était éclairée comme dans une pièce noire (lueur bleu-vert de la télé,
# contre-jour orange). Or sur le site elle est posée devant la salle : murs jaunes, éclairage
# clair et doux venu du plafond, télé éteinte. Ce script :
#   - ÉTEINT au rendu les deux anciennes lumières (« Lueur de la télé », « Contre-jour chaud ») :
#     elles restent dans le fichier, rien n'est effacé (pour revenir : RALLUMER_ANCIENNES = True) ;
#   - pose un « Plafonnier » : grande lumière douce et chaude, au-dessus et un peu devant ;
#   - pose un « Rebond des murs » : lumière très faible, jaune, venue de la droite (le mur jaune
#     qui renvoie la lumière sur la main) ;
#   - rend le monde jaune-beige (la lumière qui flotte dans la pièce : remplit les ombres).
#     Le fond reste transparent à l'image.
# Relançable : il remplace ses propres lumières. Il ne touche ni à la main, ni à la pose,
# ni à la télécommande. Il n'enregistre pas : Ctrl + S si ça te plaît.

import bpy
from mathutils import Vector

# ---------------------------------------------------------------- réglages
PLAFONNIER = 25                        # watts
COULEUR_PLAFONNIER = (1.0, 0.86, 0.66) # blanc chaud, comme une ampoule
TAILLE_PLAFONNIER = 1.2                # mètres : plus c'est grand, plus les ombres sont douces
HAUTEUR_PLAFONNIER = 1.1               # mètres au-dessus de la télécommande
AVANCE_PLAFONNIER = 0.5                # mètres vers la télé (la lumière vient d'un peu devant)

REBOND = 3                             # watts ; 0 = pas de rebond
COULEUR_REBOND = (1.0, 0.82, 0.45)     # le jaune des murs

COULEUR_MONDE = (0.62, 0.52, 0.34)     # le jaune-beige de la salle
FORCE_MONDE = 0.12                     # plus haut = ombres plus claires, main plus « plate »

RALLUMER_ANCIENNES = False             # True = revenir à l'ancienne lumière bleu-vert

# ---------------------------------------------------------------- c'est parti
MARQUE = "telecommande_lumiere"
sc = bpy.context.scene

tc = bpy.data.objects.get("Télécommande")
cam = bpy.data.objects.get("Yeux")
if not tc or not cam:
    raise RuntimeError("Il faut l'Empty « Télécommande » et la caméra « Yeux » : "
                       "lance ce script dans télécommande-main.blend.")
centre = tc.matrix_world.translation.copy()

# la direction du regard, à plat (vers la télé) et la droite de l'image
devant = cam.matrix_world.to_quaternion() @ Vector((0, 0, -1))
devant.z = 0
devant.normalize()
droite = cam.matrix_world.to_quaternion() @ Vector((1, 0, 0))
droite.z = 0
droite.normalize()


def viser(o, cible):
    o.rotation_euler = (cible - o.location).to_track_quat('-Z', 'Y').to_euler()


# 1. les anciennes lumières : éteintes au rendu (pas effacées)
for nom in ("Lueur de la télé", "Contre-jour chaud"):
    o = bpy.data.objects.get(nom)
    if o:
        o.hide_render = not RALLUMER_ANCIENNES
        o.hide_viewport = not RALLUMER_ANCIENNES

# 2. les nouvelles : on enlève celles d'un lancement précédent, puis on les repose
for o in [o for o in bpy.data.objects if o.get("la_gnaque") == MARQUE]:
    bpy.data.objects.remove(o, do_unlink=True)


def lumiere(nom, energie, couleur, taille, position):
    d = bpy.data.lights.new(nom, 'AREA')
    d.energy = energie
    d.color = couleur
    d.size = taille
    o = bpy.data.objects.new(nom, d)
    sc.collection.objects.link(o)
    o["la_gnaque"] = MARQUE
    o.location = position
    viser(o, centre)
    o.visible_camera = False
    o.hide_render = RALLUMER_ANCIENNES
    o.hide_viewport = RALLUMER_ANCIENNES
    return o


lumiere("Plafonnier", PLAFONNIER, COULEUR_PLAFONNIER, TAILLE_PLAFONNIER,
        centre + Vector((0, 0, HAUTEUR_PLAFONNIER)) + devant * AVANCE_PLAFONNIER)
if REBOND > 0:
    lumiere("Rebond des murs", REBOND, COULEUR_REBOND, 1.0,
            centre + droite * 0.9 + Vector((0, 0, 0.2)))

# 3. le monde : la lumière jaune qui flotte dans la salle (le fond reste transparent)
if not RALLUMER_ANCIENNES:
    w = sc.world or bpy.data.worlds.new("Salle jaune")
    sc.world = w
    w.use_nodes = True
    fond = w.node_tree.nodes.get("Background")
    if fond:
        for lien in list(fond.inputs["Color"].links):
            w.node_tree.links.remove(lien)
        fond.inputs["Color"].default_value = (*COULEUR_MONDE, 1)
        fond.inputs["Strength"].default_value = FORCE_MONDE
sc.render.film_transparent = True

print("[lumière] fait : regarde en vue caméra (mode Rendered), puis Ctrl + S et F12.")
