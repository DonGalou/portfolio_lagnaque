# La Gnaque — la télécommande tenue en main (vue subjective), pour la salle d'un membre
#
# À lancer dans un fichier NEUF : File > New > General, puis File > Save As
#   travail/blender/telecommande.blend
# puis onglet Scripting > Open > ce fichier > Run Script (Alt + P).
#
# Ce que fait le script :
#   - construit une télécommande d'époque façon Magnavox Star System (bloc chromé au bout en
#     pente, dessus en ronce de noyer vernie, filets dorés, touches carrées crème et noires :
#     ON / M / R, chiffres 1-9, puis ◀ CHOISIR ▶ ; KOMET et COSMOS en doré) dans un Empty
#     « Télécommande » : bouge / tourne cet Empty pour la mettre dans la main ;
#   - pose 3 repères « Cible … » sur les touches (là où le bout du pouce doit appuyer) ;
#   - pose la caméra « Yeux » (vue subjective, image 1920 × 1080 comme l'écran du musée) ;
#   - éclaire comme une pièce sombre où seule la télé éclaire (lueur bleu-vert de face,
#     petit contre-jour chaud pour la peau) ;
#   - règle Cycles, fond transparent, et 4 images d'animation = 4 poses du pouce :
#       image 1 = repos, 2 = appuie sur Choisir, 3 = sur ◀, 4 = sur ▶
#     sortie : travail/blender/rendus/telecommande/main-0001.png … main-0004.png
# La MAIN, c'est toi (BlendKit, une main avec armature) : le script n'y touche jamais.
# Relançable : il ne remplace que ses propres objets (marqués « la_gnaque = telecommande »).
# Il n'enregistre pas le fichier : Ctrl + S si le résultat te plaît.

import math
import bmesh
import bpy
from mathutils import Vector

# ---------------------------------------------------------------- réglages
LARGEUR, HAUTEUR = 1920, 1080       # comme l'écran du musée : l'image se pose par-dessus la salle
FOCALE = 24                         # mm ; un peu large, comme le regard
ECHANTILLONS = 128
INCLINAISON = 18                    # degrés : le bout de la télécommande relevé vers la télé
LUEUR_TELE = 40                     # watts de la lumière bleu-vert (la télé)
CONTRE_JOUR = 6                     # watts de la petite lumière chaude derrière à droite
COULEUR_LUEUR = (0.30, 0.85, 0.95)
COULEUR_CONTRE_JOUR = (1.0, 0.55, 0.40)

COULEUR_CHOISIR = (0.55, 0.05, 0.03)  # la touche du milieu en bas ; crème comme les chiffres : (0.80, 0.68, 0.45)
MARQUE_TEXTE = "KOMET"              # en doré, en haut (comme la télé)
SLOGAN = "COSMOS"                   # en doré, en bas, dans le filet (la Magnavox avait « STAR SYSTEM »)

MARQUE = "telecommande"
NOM_COLLECTION = "Télécommande en main"

# dimensions (mètres) : 6,2 × 15 × 2,6 cm, trapue comme la Magnavox Star System (années 70-80)
L_X, L_Y, L_Z = 0.062, 0.15, 0.026
BISEAU = 0.022                      # longueur de la pente chromée du bas
COTE_TOUCHE = 0.0115                # touches carrées de 11,5 mm
DESSUS = L_Z / 2
Z_PANNEAU = DESSUS + 0.001          # le dessus du panneau de bois


# ---------------------------------------------------------------- garde-fou
def verifier_fichier():
    interdits = [c.name for c in bpy.data.collections if c.name == "Zones cliquables"]
    interdits += [o.name for o in bpy.data.objects if o.name.startswith(("book.", "Sublime Cd"))]
    if interdits:
        raise RuntimeError("Ce fichier est une salle ou le boîtier du CD : lance ce script dans un "
                           "fichier neuf (File > New > General), enregistré en travail/blender/telecommande.blend.")


# ---------------------------------------------------------------- outils
def effacer_anciens():
    for o in [o for o in bpy.data.objects if o.get("la_gnaque") == MARQUE]:
        bpy.data.objects.remove(o, do_unlink=True)
    for bloc in (bpy.data.meshes, bpy.data.curves, bpy.data.cameras, bpy.data.lights, bpy.data.materials):
        for d in list(bloc):
            if d.get("la_gnaque") == MARQUE and d.users == 0:
                bloc.remove(d)


def collection():
    col = bpy.data.collections.get(NOM_COLLECTION)
    if not col:
        col = bpy.data.collections.new(NOM_COLLECTION)
        bpy.context.scene.collection.children.link(col)
    return col


def objet(nom, donnees, parent=None, position=(0, 0, 0)):
    o = bpy.data.objects.new(nom, donnees)
    o["la_gnaque"] = MARQUE
    if donnees is not None:
        donnees["la_gnaque"] = MARQUE
    collection().objects.link(o)
    o.parent = parent
    o.location = position
    return o


def materiau(nom, couleur, rugosite, metal=0.0):
    m = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    m["la_gnaque"] = MARQUE
    m.use_nodes = True
    p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*couleur, 1)
    p.inputs["Roughness"].default_value = rugosite
    p.inputs["Metallic"].default_value = metal
    m.diffuse_color = (*couleur, 1)
    return m


def boite(nom, dx, dy, dz, arrondi, mat, parent, position):
    """Un pavé arrondi (biseau en modificateur, la mesure reste juste)."""
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= dx; v.co.y *= dy; v.co.z *= dz
    bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    o = objet(nom, me, parent, position)
    b = o.modifiers.new("Arrondi", 'BEVEL')
    b.width = arrondi
    b.segments = 4
    b.limit_method = 'ANGLE'
    for f in me.polygons:
        f.use_smooth = True
    return o


def rond(nom, rayon, dz, mat, parent, position):
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=rayon, radius2=rayon, depth=dz)
    bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    o = objet(nom, me, parent, position)
    b = o.modifiers.new("Arrondi", 'BEVEL')
    b.width = min(0.0012, dz / 2.5)
    b.segments = 3
    b.limit_method = 'ANGLE'
    for f in me.polygons:
        f.use_smooth = True
    return o


def triangle(nom, cote, vers_gauche, mat, parent, position):
    """Flèche imprimée sur une touche ◀ ▶ (une fine plaque triangulaire)."""
    s = -1 if vers_gauche else 1
    me = bpy.data.meshes.new(nom)
    me.from_pydata([(s * cote * 0.5, 0, 0), (-s * cote * 0.4, cote * 0.5, 0), (-s * cote * 0.4, -cote * 0.5, 0)],
                   [], [(0, 1, 2) if s > 0 else (0, 2, 1)])
    me.materials.append(mat)
    return objet(nom, me, parent, position)


def texte(nom, mot, taille, mat, parent, position):
    cu = bpy.data.curves.new(nom, 'FONT')
    cu.body = mot
    cu.size = taille
    cu.align_x = 'CENTER'
    cu.align_y = 'CENTER'
    cu.materials.append(mat)
    return objet(nom, cu, parent, position)


def viser(o, cible):
    o.rotation_euler = (Vector(cible) - o.location).to_track_quat('-Z', 'Y').to_euler()


# ---------------------------------------------------------------- la télécommande
def bois_ronce(nom):
    """Ronce de noyer PROVISOIRE, faite de bruit (remplaçable par ta photo de bois : Image Texture
    branchée sur Base Color à la place du ColorRamp)."""
    m = materiau(nom, (0.25, 0.12, 0.05), 0.35)
    nt = m.node_tree
    p = nt.nodes.get("Principled BSDF")
    bruit = nt.nodes.new("ShaderNodeTexNoise")
    bruit.inputs["Scale"].default_value = 7.0
    bruit.inputs["Detail"].default_value = 4.0
    bruit.inputs["Roughness"].default_value = 0.6
    bruit.inputs["Distortion"].default_value = 3.5
    rampe = nt.nodes.new("ShaderNodeValToRGB")
    els = rampe.color_ramp.elements
    els[0].position, els[0].color = 0.30, (0.035, 0.015, 0.006, 1)
    els[1].position, els[1].color = 0.70, (0.42, 0.22, 0.08, 1)
    milieu = els.new(0.5)
    milieu.color = (0.17, 0.075, 0.025, 1)
    nt.links.new(bruit.outputs["Fac"], rampe.inputs["Fac"])
    nt.links.new(rampe.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Coat Weight"].default_value = 1.0        # le vernis brillant par-dessus
    p.inputs["Coat Roughness"].default_value = 0.08
    return m


def corps_en_biseau(nom, mat, parent):
    """Le bloc chromé, avec le bout du bas taillé en pente (comme la Magnavox)."""
    me = bpy.data.meshes.new(nom)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= L_X; v.co.y *= L_Y; v.co.z *= L_Z
        if v.co.y < 0 and v.co.z > 0:
            v.co.y += BISEAU                           # l'arête du haut recule : la pente
    bm.to_mesh(me); bm.free()
    me.materials.append(mat)
    o = objet(nom, me, parent, (0, 0, 0))
    b = o.modifiers.new("Arrondi", 'BEVEL')
    b.width = 0.0025
    b.segments = 4
    b.limit_method = 'ANGLE'
    for f in me.polygons:
        f.use_smooth = True
    return o


def cadre_dore(nom, x0, x1, y0, y1, mat, parent, z):
    """Un filet doré rectangulaire (4 fines baguettes)."""
    e = 0.0006
    for i, (cx, cy, dx, dy) in enumerate(((((x0 + x1) / 2), y1, x1 - x0, e), (((x0 + x1) / 2), y0, x1 - x0, e),
                                          (x0, (y0 + y1) / 2, e, y1 - y0), (x1, (y0 + y1) / 2, e, y1 - y0))):
        boite(f"{nom} {i + 1}", dx, dy, 0.0002, 0.0, mat, parent, (cx, cy, z))


def touche(nom, mot, mat, encre, racine, x, y, socle_mat):
    """Une touche carrée dans son petit logement noir, avec son inscription."""
    boite(f"Logement {nom}", COTE_TOUCHE + 0.0022, COTE_TOUCHE + 0.0022, 0.0012, 0.0004, socle_mat, racine,
          (x, y, Z_PANNEAU + 0.0006))
    t = boite(f"Touche {nom}", COTE_TOUCHE, COTE_TOUCHE, 0.0045, 0.0009, mat, racine, (x, y, Z_PANNEAU + 0.0022))
    if mot:
        texte(f"Inscription {nom}", mot, 0.0055 if len(mot) < 3 else 0.0034, encre, racine,
              (x, y, Z_PANNEAU + 0.0045 + 0.00005))
    return t


def construire_telecommande():
    chrome = materiau("Télécommande chrome", (0.80, 0.80, 0.82), 0.12, metal=1.0)
    bois = bois_ronce("Télécommande ronce de noyer")
    dore = materiau("Filets dorés", (1.0, 0.78, 0.38), 0.35, metal=0.7)
    creme = materiau("Touche crème", (0.80, 0.68, 0.45), 0.45)
    noire = materiau("Touche noire", (0.02, 0.02, 0.02), 0.30)
    choix = materiau("Touche Choisir", COULEUR_CHOISIR, 0.40)
    logement = materiau("Logement des touches", (0.01, 0.01, 0.01), 0.6)
    infrarouge = materiau("Fenêtre infrarouge", (0.06, 0.0, 0.0), 0.05)
    encre_noire = materiau("Impression noire", (0.02, 0.02, 0.02), 0.6)
    encre_blanche = materiau("Impression blanche", (0.80, 0.80, 0.78), 0.6)

    racine = objet("Télécommande", None)
    racine.empty_display_type = 'ARROWS'
    racine.empty_display_size = 0.05
    racine.rotation_euler = (math.radians(INCLINAISON), 0, 0)

    corps_en_biseau("Télécommande corps", chrome, racine)
    boite("Fenêtre infrarouge", L_X * 0.6, 0.002, L_Z * 0.45, 0.0008, infrarouge, racine, (0, L_Y / 2, 0))
    # le panneau de bois, posé sur le dessus, sans la pente du bas
    y_bas, y_haut = -L_Y / 2 + BISEAU + 0.002, L_Y / 2 - 0.004
    boite("Panneau ronce", L_X - 0.006, y_haut - y_bas, 0.001, 0.0006, bois, racine,
          (0, (y_bas + y_haut) / 2, DESSUS + 0.0005))

    pas = COTE_TOUCHE + 0.0045
    xs = (-pas, 0.0, pas)
    # la marque, en haut
    texte("Marque", MARQUE_TEXTE, 0.0085, dore, racine, (0, y_haut - 0.012, Z_PANNEAU + 0.00005))
    # rangée du haut : touches noires
    y = y_haut - 0.030
    for x, (nom, mot, legende) in zip(xs, (("Marche", "ON", "MARCHE"), ("Muet", "M", "MUET"), ("Rappel", "R", "RAPPEL"))):
        touche(nom, mot, noire, encre_blanche, racine, x, y, logement)
        texte(f"Légende {nom}", legende, 0.0026, dore, racine, (x, y + COTE_TOUCHE / 2 + 0.0035, Z_PANNEAU + 0.00005))
    cadre_dore("Filet du haut", -L_X / 2 + 0.006, L_X / 2 - 0.006, y - COTE_TOUCHE / 2 - 0.003,
               y + COTE_TOUCHE / 2 + 0.0078, dore, racine, Z_PANNEAU + 0.0001)
    # chiffres 1 à 9, crème
    n = 0
    for ligne in range(3):
        y -= pas
        for x in xs:
            n += 1
            touche(f"Chiffre {n}", str(n), creme, encre_noire, racine, x, y, logement)
    # rangée du bas : ◀  CHOISIR  ▶, dans leur filet doré
    y -= pas + 0.002
    gauche = touche("Gauche", "", noire, encre_blanche, racine, xs[0], y, logement)
    choisir = touche("Choisir", "OK", choix, encre_noire, racine, xs[1], y, logement)
    droite = touche("Droite", "", noire, encre_blanche, racine, xs[2], y, logement)
    z_haut = Z_PANNEAU + 0.0045 + 0.00005
    triangle("Flèche gauche", 0.0055, True, encre_blanche, racine, (xs[0], y, z_haut))
    triangle("Flèche droite", 0.0055, False, encre_blanche, racine, (xs[2], y, z_haut))
    y_leg = y - COTE_TOUCHE / 2 - 0.0035
    for x, mot in zip(xs, ("CHAÎNE", "CHOISIR", "CHAÎNE")):
        texte(f"Légende {mot} {x:.3f}", mot, 0.0026, dore, racine, (x, y_leg, Z_PANNEAU + 0.00005))
    texte("Slogan", SLOGAN, 0.0062, dore, racine, (0, y_leg - 0.0085, Z_PANNEAU + 0.00005))
    cadre_dore("Filet du bas", -L_X / 2 + 0.006, L_X / 2 - 0.006, y_leg - 0.0145,
               y + COTE_TOUCHE / 2 + 0.003, dore, racine, Z_PANNEAU + 0.0001)

    # les repères pour le bout du pouce (au-dessus de chaque touche)
    for nom, t in (("Cible Choisir", choisir), ("Cible Gauche", gauche), ("Cible Droite", droite)):
        c = objet(nom, None, racine, (t.location.x, t.location.y, Z_PANNEAU + 0.0075))
        c.empty_display_type = 'SPHERE'
        c.empty_display_size = 0.004
    return racine


# ---------------------------------------------------------------- caméra et lumières
def camera_et_lumieres():
    sc = bpy.context.scene
    cam = bpy.data.cameras.new("Yeux")
    cam.lens = FOCALE
    cam.clip_start = 0.01
    o = objet("Yeux", cam, None, (-0.07, -0.24, 0.20))
    # on regarde devant soi (vers la télé), la télécommande tombe en bas à droite de l'image
    viser(o, (-0.03, 0.45, -0.12))
    sc.camera = o

    lueur = bpy.data.lights.new("Lueur de la télé", 'AREA')
    lueur.shape = 'RECTANGLE'
    lueur.size, lueur.size_y = 0.6, 0.45
    lueur.energy = LUEUR_TELE
    lueur.color = COULEUR_LUEUR
    l1 = objet("Lueur de la télé", lueur, None, (-0.15, 0.95, 0.40))
    viser(l1, (0, 0, 0))
    l1.visible_camera = False

    contre = bpy.data.lights.new("Contre-jour chaud", 'AREA')
    contre.size = 0.3
    contre.energy = CONTRE_JOUR
    contre.color = COULEUR_CONTRE_JOUR
    l2 = objet("Contre-jour chaud", contre, None, (0.45, -0.35, 0.25))
    viser(l2, (0, 0, 0))
    l2.visible_camera = False


def reglages_rendu():
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.render.resolution_x, sc.render.resolution_y = LARGEUR, HAUTEUR
    sc.render.resolution_percentage = 100
    sc.render.film_transparent = True
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.render.filepath = "//rendus/telecommande/main-"
    sc.view_settings.view_transform = 'Standard'
    sc.frame_start, sc.frame_end = 1, 4          # 1 repos, 2 Choisir, 3 ◀, 4 ▶
    c = sc.cycles
    try:
        prefs = bpy.context.preferences.addons["cycles"].preferences
        prefs.compute_device_type = 'OPTIX'
        prefs.get_devices_for_type('OPTIX')
        for d in prefs.devices:
            d.use = d.type == 'OPTIX'
        c.device = 'GPU'
    except Exception as e:
        print("[télécommande] OptiX indisponible, rendu sur le processeur :", e)
    c.samples = ECHANTILLONS
    c.use_denoising = True
    # un monde presque noir, un peu bleuté : la pièce dans le noir
    w = sc.world or bpy.data.worlds.new("Pièce sombre")
    sc.world = w
    w.use_nodes = True
    fond = w.node_tree.nodes.get("Background")
    if fond:
        for lien in list(fond.inputs["Color"].links):
            w.node_tree.links.remove(lien)
        fond.inputs["Color"].default_value = (0.010, 0.018, 0.022, 1)
        fond.inputs["Strength"].default_value = 1.0


# ---------------------------------------------------------------- c'est parti
verifier_fichier()
effacer_anciens()
construire_telecommande()
camera_et_lumieres()
reglages_rendu()
print("[télécommande] prête : importe la main (BlendKit), mets la télécommande dedans, pose le pouce.")
