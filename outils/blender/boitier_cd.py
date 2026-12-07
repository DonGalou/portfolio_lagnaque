# La Gnaque — pose le ROND DU CD sur le disque du boîtier de CD-ROM
#
# À lancer dans teaser/travail/blender/boitier-cd.blend :
# onglet Scripting > Open > ce fichier > Run Script (Alt + P).
#
# Ce que fait le script :
#   - trouve le disque « CD.xxx » ;
#   - dessus, un matériau « Rond du CD » : là où ton image est peinte = de l'ENCRE (mate) ;
#     là où elle est TRANSPARENTE = l'aluminium nu du CD, qui brille et fait des reflets
#     irisés (les reflets suivent les sillons circulaires, comme sur un vrai disque) ;
#   - dessous (la face gravée), le même argent sans encre.
#
# L'image (1200 × 1200, gabarit : teaser/travail/photoshop/cd.psd), vue de DESSUS :
#   centre (600, 600) ; bord du CD à 548 px du centre ; trou à 103 px.
#   Masquer le groupe « Gabarit » (et « Aperçu argent ») avant d'exporter en PNG.
#
# Il cherche d'abord teaser/JACQUETTE/cd.png, sinon teaser/travail/photoshop/cd.psd.
# Relançable sans risque. Il n'enregistre pas : Ctrl + S si le résultat te plaît.

import os
import bpy

IMAGES = ("//../../JACQUETTE/cd.png", "//../photoshop/cd.psd")

# L'argent : à régler ici si tu veux plus ou moins de brillant / d'arc-en-ciel.
ARGENT_COULEUR = (0.86, 0.87, 0.89)
ARGENT_RUGOSITE = 0.30        # 0 = miroir parfait, 0,4 = argent brossé terne
ARGENT_ANISOTROPIE = 0.95     # étire les reflets le long des sillons (0 = pas d'effet)
IRISE_EPAISSEUR = 0.0         # « couche mince » en nanomètres : 0 = argent neutre ; 150-250 = légère teinte irisée (380 faisait vert)
ENCRE_RUGOSITE = 0.55         # l'encre sérigraphiée est mate
ENCRE_REFLET = 0.25           # 0,5 = reflet normal ; plus bas, le noir reste noir sous les lampes


def trouver_cd():
    for o in bpy.data.objects:
        if o.type == 'MESH' and o.name.startswith("CD."):
            return o
    raise RuntimeError("Pas de disque « CD.xxx » dans ce fichier.")


def index_etiquette(o):
    # l'étiquette d'origine = le matériau qui porte une image (en évitant « windows cd »,
    # présent dans le modèle mais posé sur aucune face)
    utilises = {p.material_index for p in o.data.polygons}
    for i, m in enumerate(o.data.materials):
        if i in utilises and m and m.node_tree and m.name not in ("Rond du CD", "Face gravée du CD"):
            if any(n.type == 'TEX_IMAGE' and n.image for n in m.node_tree.nodes):
                return i
    # relance : l'étiquette porte déjà notre matériau
    for i, m in enumerate(o.data.materials):
        if m and m.name == "Rond du CD":
            return i
    raise RuntimeError("Étiquette du CD introuvable.")


def entree(noeud, *noms):
    for n in noms:
        if n in noeud.inputs:
            return noeud.inputs[n]
    return None


def regler(noeud, valeur, *noms):
    e = entree(noeud, *noms)
    if e is not None:
        e.default_value = valeur


def centre_local(o):
    xs = [v.co.x for v in o.data.vertices]
    ys = [v.co.y for v in o.data.vertices]
    return ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2, 0.0)


def argent(nt, o):
    """Principled argent anisotrope, sillons centrés sur le disque."""
    b = nt.nodes.new("ShaderNodeBsdfPrincipled")
    b.name = b.label = "Argent"
    b.location = (200, -300)
    regler(b, (*ARGENT_COULEUR, 1.0), "Base Color")
    regler(b, 1.0, "Metallic")
    regler(b, ARGENT_RUGOSITE, "Roughness")
    regler(b, ARGENT_ANISOTROPIE, "Anisotropic")
    regler(b, IRISE_EPAISSEUR, "Thin Film Thickness")
    regler(b, 1.45, "Thin Film IOR")
    # direction des sillons : tourner autour du centre du disque
    tc = nt.nodes.new("ShaderNodeTexCoord"); tc.location = (-800, -400)
    moins = nt.nodes.new("ShaderNodeVectorMath"); moins.operation = 'SUBTRACT'; moins.location = (-600, -400)
    moins.inputs[1].default_value = centre_local(o)
    croix = nt.nodes.new("ShaderNodeVectorMath"); croix.operation = 'CROSS_PRODUCT'; croix.location = (-420, -400)
    croix.inputs[1].default_value = (0.0, 0.0, 1.0)
    norme = nt.nodes.new("ShaderNodeVectorMath"); norme.operation = 'NORMALIZE'; norme.location = (-240, -400)
    vers_monde = nt.nodes.new("ShaderNodeVectorTransform"); vers_monde.location = (-60, -400)
    vers_monde.vector_type = 'VECTOR'; vers_monde.convert_from = 'OBJECT'; vers_monde.convert_to = 'WORLD'
    nt.links.new(tc.outputs["Object"], moins.inputs[0])
    nt.links.new(moins.outputs["Vector"], croix.inputs[0])
    nt.links.new(croix.outputs["Vector"], norme.inputs[0])
    nt.links.new(norme.outputs["Vector"], vers_monde.inputs["Vector"])
    t = entree(b, "Tangent")
    if t is not None:
        nt.links.new(vers_monde.outputs["Vector"], t)
    return b


def materiau(nom):
    m = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    m.use_nodes = True                     # sans effet sous Blender 5, utile avant
    nt = m.node_tree
    nt.nodes.clear()
    sortie = nt.nodes.new("ShaderNodeOutputMaterial"); sortie.location = (700, 0)
    return m, nt, sortie


def charger_image():
    for c in IMAGES:
        if os.path.exists(bpy.path.abspath(c)):
            img = bpy.data.images.load(c, check_existing=True)
            img.reload()
            img.alpha_mode = 'STRAIGHT'
            print("Image du rond :", c, tuple(img.size))
            if c.endswith(".psd"):
                print("  (le .psd : si le gabarit rouge apparaît, masque-le, enregistre, relance)")
            return img
    print("Aucune image du rond trouvée (", " ni ".join(IMAGES), ") : CD tout argent.")
    return None


def rond_du_cd(o, img):
    m, nt, sortie = materiau("Rond du CD")
    b_argent = argent(nt, o)
    if img is None:
        nt.links.new(b_argent.outputs[0], sortie.inputs["Surface"])
        return m
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.location = (-300, 250)
    tex.image = img
    tex.interpolation = 'Linear'
    encre = nt.nodes.new("ShaderNodeBsdfPrincipled"); encre.name = encre.label = "Encre"
    encre.location = (200, 300)
    regler(encre, 0.0, "Metallic")
    regler(encre, ENCRE_RUGOSITE, "Roughness")
    regler(encre, ENCRE_REFLET, "IOR Level", "Specular IOR Level")
    nt.links.new(tex.outputs["Color"], encre.inputs["Base Color"])
    mix = nt.nodes.new("ShaderNodeMixShader"); mix.location = (480, 0)
    # alpha 0 (transparent) = argent ; alpha 1 = encre
    nt.links.new(tex.outputs["Alpha"], mix.inputs[0])
    nt.links.new(b_argent.outputs[0], mix.inputs[1])
    nt.links.new(encre.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], sortie.inputs["Surface"])
    return m


def face_gravee(o):
    m, nt, sortie = materiau("Face gravée du CD")
    nt.links.new(argent(nt, o).outputs[0], sortie.inputs["Surface"])
    return m


def slot(o, m):
    mats = o.data.materials
    for i, x in enumerate(mats):
        if x == m:
            return i
    mats.append(m)
    return len(mats) - 1


o = trouver_cd()
i_etiq = index_etiquette(o)
img = charger_image()
m_dessus = rond_du_cd(o, img)
m_dessous = face_gravee(o)
o.data.materials[i_etiq] = m_dessus
i_dessous = slot(o, m_dessous)
n_dessous = 0
for p in o.data.polygons:
    if p.material_index == i_etiq and p.normal.z < -0.5:
        p.material_index = i_dessous
        n_dessous += 1
print("Faces dessous passées en « Face gravée » :", n_dessous)
print("Rond du CD posé sur", o.name)
