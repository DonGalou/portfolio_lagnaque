# La Gnaque — donne au boîtier de CD-ROM un STUDIO à refléter
#
# À lancer dans teaser/travail/blender/boitier-cd.blend :
# onglet Scripting > Open > ce fichier > Run Script (Alt + P).
#
# Un miroir ne brille que s'il a quelque chose de clair à refléter. Ce script règle le
# monde (World) ainsi :
#   - ce que la CAMÉRA voit du fond ne change pas (le gris uni d'avant) ;
#   - ce que l'éclairage diffus reçoit ne change pas non plus (la jaquette garde sa lumière) ;
#   - seuls les REFLETS (argent du CD, plastique du boîtier) voient un vrai studio photo :
#     l'environnement « studio » fourni avec Blender.
#
# Réglages ci-dessous. Relançable sans risque. Il n'enregistre pas : Ctrl + S si ça te plaît.

import math
import os
import bpy

ENVIRONNEMENT = "studio"   # autres fournis avec Blender : interior, city, courtyard, sunset…
FORCE = 1.0                # éclat des reflets : 2 = deux fois plus brillants
INCLINAISON = 90.0         # bascule le studio (degrés) : ses panneaux clairs passent au-dessus du
                           # boîtier, vu d'en haut par la caméra (à 0, le CD reflète un plafond sombre)
ROTATION = 0.0             # tourne le studio autour du boîtier (en degrés) pour déplacer les éclats
FOND_GRIS = None           # None = garde le gris actuel ; sinon ex. (0.05, 0.05, 0.05)


def trouver_hdri(nom):
    dossier = bpy.utils.system_resource('DATAFILES', path=os.path.join("studiolights", "world"))
    chemin = os.path.join(dossier, nom + ".exr")
    if not os.path.exists(chemin):
        raise RuntimeError("Environnement introuvable : " + chemin)
    return chemin


def gris_actuel(monde):
    if FOND_GRIS is not None:
        return FOND_GRIS
    if monde.node_tree:
        for n in monde.node_tree.nodes:
            if n.type == 'BACKGROUND' and n.get("la_gnaque") != "studio":
                c = n.inputs["Color"].default_value
                if not n.inputs["Color"].is_linked:
                    return tuple(c[:3])
    # relance : le gris est gardé dans le monde
    if "la_gnaque_gris" in monde:
        return tuple(monde["la_gnaque_gris"])
    return tuple(monde.color)


scene = bpy.context.scene
monde = scene.world or bpy.data.worlds.new("Monde boîtier")
scene.world = monde
gris = gris_actuel(monde)
monde["la_gnaque_gris"] = gris
if bpy.app.version < (5, 0, 0):
    monde.use_nodes = True

nt = monde.node_tree
nt.nodes.clear()
n = nt.nodes.new
coord = n("ShaderNodeTexCoord");           coord.location = (-1000, 200)
rot = n("ShaderNodeMapping");              rot.location = (-800, 200)
rot.inputs["Rotation"].default_value = (math.radians(INCLINAISON), 0.0, math.radians(ROTATION))
hdri = n("ShaderNodeTexEnvironment");      hdri.location = (-600, 200)
hdri.image = bpy.data.images.load(trouver_hdri(ENVIRONNEMENT), check_existing=True)
studio = n("ShaderNodeBackground");        studio.location = (-300, 200)
studio["la_gnaque"] = "studio"
studio.inputs["Strength"].default_value = FORCE
fond = n("ShaderNodeBackground");          fond.location = (-300, -50)
fond.inputs["Color"].default_value = (*gris, 1.0)
chemin = n("ShaderNodeLightPath");         chemin.location = (-300, 500)
mix = n("ShaderNodeMixShader");            mix.location = (0, 100)
sortie = n("ShaderNodeOutputWorld");       sortie.location = (200, 100)

nt.links.new(coord.outputs["Generated"], rot.inputs["Vector"])
nt.links.new(rot.outputs["Vector"], hdri.inputs["Vector"])
nt.links.new(hdri.outputs["Color"], studio.inputs["Color"])
# reflet (rayon « glossy ») = studio ; tout le reste (caméra, diffus, à travers le verre) = gris
nt.links.new(chemin.outputs["Is Glossy Ray"], mix.inputs[0])
nt.links.new(fond.outputs[0], mix.inputs[1])
nt.links.new(studio.outputs[0], mix.inputs[2])
nt.links.new(mix.outputs[0], sortie.inputs["Surface"])

print(f"[studio] reflets : « {ENVIRONNEMENT} » (force {FORCE}, rotation {ROTATION}°), fond gris {tuple(round(x, 3) for x in gris)}")
