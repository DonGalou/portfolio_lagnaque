# La Gnaque — pose l'image du DOS (et des deux tranches) sur le boîtier de CD-ROM
#
# À lancer dans teaser/travail/blender/boitier-cd.blend :
# onglet Scripting > Open > ce fichier > Run Script (Alt + P).
#
# Ce que fait le script :
#   - trouve la pièce « art back.xxx » (la carte du fond : le dos + les deux tranches, en U) ;
#   - corrige la tranche côté ouverture : dans le modèle BlendKit elle reprenait le même
#     morceau d'image que la tranche de la charnière ; elle prend maintenant la bande
#     de GAUCHE de l'image, comme sur une vraie carte de boîtier ;
#   - remplace l'image du dos par la tienne (comme Image > Replace : le matériau est gardé) ;
#   - pose le ciel étoilé à l'intérieur de la carte (teaser/JACQUETTE/interieur.png) : c'est
#     ce qu'on voit à travers le plateau, à gauche du livret et sous le CD.
#
# L'image (1800 × 1440, gabarit : teaser/travail/photoshop/dos.psd), vue de DOS, haut en haut :
#   x    0 →   60 : tranche côté ouverture (texte vertical)
#   x   60 →   82 : arrondi (à peine visible)
#   x   82 → 1721 : le dos
#   x 1721 → 1742 : arrondi
#   x 1742 → 1800 : tranche côté charnière (texte vertical)
#
# Il cherche d'abord teaser/JACQUETTE/dos.png, sinon teaser/travail/photoshop/dos.psd.
# Relançable sans risque. Il n'enregistre pas : Ctrl + S si le résultat te plaît.

import os
import bpy

IMAGES = ("//../../JACQUETTE/dos.png", "//../photoshop/dos.psd")
# L’intérieur de la carte (vu à travers le plateau transparent, sous le CD) : le ciel étoilé.
INTERIEUR = ("//../../JACQUETTE/interieur.png", "//../photoshop/interieur.psd")

# Coordonnées d'image (U, de 0 à 1) de la tranche côté ouverture, mesurées sur le modèle :
# l'arrondi du dos s'arrête à U = 0,0389 ; la tranche monte de z = 1,7 mm à 8,6 mm.
U_DEPART, U_BOUT = 0.0389, 0.002
Z_DEPART, Z_BOUT = 0.0017, 0.0086


def trouver_piece():
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith("art back"):
            return o
    raise RuntimeError("Pas de pièce « art back.xxx » dans ce fichier.")


def materiau_exterieur(o):
    # Le matériau du dos est celui de la grande face tournée vers le bas (-Z).
    me = o.data
    grande = max((p for p in me.polygons if p.normal.z < -0.9), key=lambda p: p.area)
    return grande.material_index


def corriger_tranche(o, index_mat):
    me = o.data
    uv = me.uv_layers.active.data
    xs = [v.co.x for v in me.vertices]
    x_bord = max(xs)                       # côté ouverture = +X (la charnière est en -X)
    n = 0
    for p in me.polygons:
        if p.material_index != index_mat or p.center.x < x_bord - 0.0004:
            continue
        for i in p.loop_indices:
            z = me.vertices[me.loops[i].vertex_index].co.z
            t = (z - Z_DEPART) / (Z_BOUT - Z_DEPART)
            t = min(max(t, 0.0), 1.0)
            uv[i].uv.x = U_DEPART + (U_BOUT - U_DEPART) * t
        n += 1
    return n


def poser_image(mat, images=IMAGES, quoi="du dos"):
    chemin = None
    for c in images:
        if os.path.exists(bpy.path.abspath(c)):
            chemin = c
            break
    if chemin is None:
        print("Aucune image", quoi, "trouvée (", " ni ".join(images), ") : image inchangée.")
        return
    # L'image d'origine est EMBALLÉE dans le fichier BlendKit (« packed ») : changer son
    # chemin ne suffit pas, on charge donc la nouvelle image et on la branche à sa place.
    for n in mat.node_tree.nodes:
        if n.type == 'TEX_IMAGE':
            img = bpy.data.images.load(chemin, check_existing=True)
            img.reload()
            n.image = img
            print("Image", quoi, ":", chemin, tuple(img.size))
            return
    print("Pas de texture image dans", mat.name)


o = trouver_piece()
im = materiau_exterieur(o)
print("Tranche côté ouverture corrigée :", corriger_tranche(o, im), "faces")
poser_image(o.data.materials[im])

# l’intérieur : le matériau de la grande face tournée vers le haut (+Z)
haut = max((p for p in o.data.polygons if p.normal.z > 0.9), key=lambda p: p.area)
poser_image(o.data.materials[haut.material_index], INTERIEUR, "de l’intérieur")
