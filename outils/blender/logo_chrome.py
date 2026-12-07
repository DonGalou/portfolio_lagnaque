"""
LOGO CHROMÉ — La Gnaque (pour la jaquette du CD-ROM)
====================================================

Le vrai logo (SVG) en relief : en métal argenté, en blanc simple ou en chrome à bandes (réglage MATIERE)
(l'esprit de Pixar Typestry / Adobe Dimensions), avec la MÊME recette que les
titres du musée (titre_chrome.py) : bandes de couleur peintes + reflets
métalliques d'un environnement rayé.

  - l'anneau de crocs et les lettres « LA GNAQUE », extrudés ; en FORME "pendentif"
    (par défaut), fondus en une seule pièce aux bords arrondis, comme un bijou,
    éclairée par 3 lumières de studio (objet « Logo pendentif », modificateurs
    Remesh « Une seule pièce » et Smooth « Arrondi », réglables à la main)
  - une caméra en perspective, un peu au-dessus, cadrée automatiquement
  - rendu 1500 x 1050, fond TRANSPARENT, couleurs "Standard"

Le fond étoilé, c'est dans Photoshop : pose le rendu sur les calques du ciel
du musée (images/musee/ciel/ciel-fond.png et ciel-etoiles.png).
Le script ne crée AUCUNE image et ne lance pas de rendu : le rendu, c'est toi.

SANS DANGER POUR TON TRAVAIL
  - Il refuse de tourner dans titre.blend, salle-hall.blend, salle-modele.blend
    (il remplace l'environnement du fichier).
  - Il ne lit que le SVG du logo, sans jamais le modifier.
  - Il n'efface que ses propres objets (propriété "la_gnaque" = "logo_chrome") ;
    le reste (cube de départ…) est seulement masqué.

COMMENT L'UTILISER
  1. File > New > General, puis File > Save As > travail/blender/logo-chrome.blend
  2. Onglet "Scripting" > Open > ce fichier > ▶ (Run Script)
     (déjà ouvert dans Blender : Alt + R pour le recharger)
  3. Regarde par la caméra (icône caméra). Règle les RÉGLAGES, Alt + R, ▶.
  4. F12 > Image > Save As >
     E:\\Projet_La Gnaque\\Site\\teaser\\sources\\logo-chrome.png (PNG, RGBA)
  5. Ctrl + S
"""

import math
import re
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------
# RÉGLAGES
# ---------------------------------------------------------------
LOGO_SVG = r"E:\Projet_La Gnaque\Vrai logo\Logo Fond Noir SVG.svg"
ECHELLE = 0.02           # 1 unité du SVG = 2 cm → le logo fait environ 9 m de large

# --- le relief ---
EPAISSEUR_CROCS = 0.16   # Extrude des crocs (plus grand = côtés plus visibles)
EPAISSEUR_LETTRES = 0.10
BISEAU = 0.005           # Bevel Depth : l arrondi des bords (au-delà de 0.006, les pointes très
                         # aiguës des crocs jaillissent hors du logo)
BISEAU_RESOLUTION = 4
OMBRE_COTES = 0.3        # luminosité des côtés : 1 = comme la face, 0 = noir
AVEC_LETTRES = True      # False = l'anneau de crocs seul
AVEC_CROCS = True        # False = les lettres seules (essai « gueule de chien » du 7 décembre)

# --- la forme ---
FORME = "pendentif"      # "pendentif" : une seule pièce aux bords tout ronds, comme un bijou coulé
                         # "plat"      : le relief découpé net (les essais du 25-26 novembre)
ARRONDI = 0.05           # pendentif : en mètres, à quel point les bords s'arrondissent
                         # (0.02 = juste adouci, 0.08 = très gonflé, les pointes s'émoussent)
FINESSE = 0.02           # pendentif : taille des « grains » de la forme (plus petit = plus fin, plus lent)

# --- la matière ---
MATIERE = "metal"        # "metal"  : métal argenté (essai du 26 novembre)
                         # "blanc"  : blanc simple, mat
                         # "chrome" : le chrome à bandes des titres du musée (BANDES ci-dessous)
BLANC = "F4F2EC"         # le blanc (un peu cassé ; "FFFFFF" = blanc pur)
BLANC_ECLAT = 0.85       # 1 = blanc plat partout, plus petit = la lumière modèle plus le relief
METAL_COULEUR = "D9DCE1"  # argent (un peu froid) ; "E8C77A" = or pâle, "C98B5A" = cuivre
METAL_POLI = 0.12        # rugosité : 0 = miroir, 0.4 = métal brossé
METAL_ECLAT = 0.0        # lumière propre (0 = vrai métal ; 0.1 si trop sombre sur le ciel noir)
# ce que le métal reflète, du BAS (0) vers le HAUT (1) de l'image : un studio photo
# (sol sombre, grand panneau clair que reflète la face, ligne d'horizon, plafond clair)
METAL_ENVIRONNEMENT = [
    (0.00, "1A1B1F"),
    (0.30, "5A5E66"),
    (0.40, "C8CCD4"),    # ce que reflète surtout la face avant
    (0.47, "2A2C31"),
    (0.53, "0A0A0C"),    # la ligne sombre qui court sur les bords arrondis
    (0.62, "FFFFFF"),
    (0.80, "8A8E96"),
    (1.00, "F2F4F8"),
]
LUMIERES = True          # 3 lumières de studio (les éclats blancs sur les arrondis)
LUMIERE_FORCE = 1.0      # 2 = deux fois plus fortes

# --- la vitrine (jaquette, 7 décembre) : le logo exposé comme une pièce de musée ---
VITRINE = False          # False = le logo seul sur fond transparent (comme avant)
VELOURS = "2A0F14"       # le velours du fond et du sol (bordeaux très sombre ; "0E1630" = bleu nuit)
SOCLE = "141414"         # le socle (noir mat)
SPOT_FORCE = 1.0         # le spot au-dessus du logo (2 = deux fois plus fort)
RETRO = True             # image de synthèse « 1995 » : 640 px, bords crénelés, ombres dures,
                         # rond de spot net, sol en damier brillant (comme le sol du musée)
DAMIER = ("0D0D0D", "D8CFB8")   # les deux cases du sol
DAMIER_CASES = 10        # nombre de cases sur la largeur du logo
DECOR = "musee"          # "musee"   : le mur ocre et le sol de marbre du musée (textures de
                         #             travail/blender/textures), le ciel au-dessus du mur
                         #             (fond transparent : on pose le ciel du musée dans Photoshop)
                         # "velours" : le velours sombre de la vitrine
TUILE_SOL = 2.4          # comme salle_modele.py : carreaux de 40 cm
TUILE_MURS = 1.0
MUR_RECUL = 0.5          # distance du mur derrière le logo (en largeurs de logo)
MUR_HAUT = 0.86          # où s'arrête le mur dans l'image (0 = en bas, 1 = en haut) ; au-dessus, le ciel

# --- la caméra ---
FOCALE = 35
ANGLE_HAUT = 14          # degrés : la caméra regarde le logo un peu d'en haut
ANGLE_COTE = 0           # degrés : décalage sur le côté (ex. -12 = on voit le flanc gauche)

# Bandes peintes sur la hauteur, du BAS (0) vers le HAUT (1) — comme les titres du musée
BANDES = [
    (0.00, "1E1B4B"),    # bleu nuit
    (0.22, "6D28D9"),    # violet
    (0.40, "EA580C"),    # orange
    (0.52, "FDE68A"),    # ligne claire (l'éclat)
    (0.58, "F59E0B"),    # jaune orangé
    (0.80, "C2410C"),    # orange foncé
    (1.00, "7C2D12"),    # brun-orange
]
FORCE_BANDES = 0.7       # 0 = que des reflets ; 1 = que les bandes peintes

# Environnement reflété par les bords (du bas vers le haut)
ENVIRONNEMENT = [
    (0.00, "0A0A14"),
    (0.25, "6D28D9"),
    (0.42, "0A0A14"),
    (0.50, "FBBF24"),
    (0.58, "EA580C"),
    (0.75, "0A0A14"),
    (1.00, "2563EB"),
]

RESOLUTION = (1500, 1050)
MARGE = 1.08             # un peu d'air autour du logo dans l'image
if VITRINE:
    RESOLUTION = (1500, 1446)   # le format de la jaquette avant
    MARGE = 1.18
    if RETRO:
        RESOLUTION = (640, 617)  # comme un écran de 1995 ; agrandi ensuite sans lissage

ETIQUETTE = "logo_chrome"


# ---------------------------------------------------------------
# 0. Vérifications
# ---------------------------------------------------------------
if not bpy.data.filepath:
    raise SystemExit("Enregistre d'abord le fichier : File > Save As > travail/blender/logo-chrome.blend")
nom_fichier = bpy.path.display_name_from_filepath(bpy.data.filepath)
if nom_fichier in ("titre", "salle-hall", "salle-modele"):
    raise SystemExit(f"Ceci est {nom_fichier}.blend : File > New > General, "
                     "puis Save As > logo-chrome.blend.")
try:
    with open(LOGO_SVG, encoding="utf-8") as f:
        SVG = f.read()
except OSError:
    raise SystemExit(f"Logo introuvable : {LOGO_SVG} (change LOGO_SVG en haut du script)")

scene = bpy.context.scene


# ---------------------------------------------------------------
# 1. Lecture du SVG
# ---------------------------------------------------------------
NOMBRE = r"[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?"


def lire_chemin(d):
    """Commandes M L H V C S Z (majuscules et minuscules) → liste de contours."""
    jetons = re.findall(r"[MmLlHhVvSsCcZz]|" + NOMBRE, d)
    contours, pts = [], []
    i, cmd, x, y, ctrl = 0, None, 0.0, 0.0, None

    def n():
        nonlocal i
        i += 1
        return float(jetons[i - 1])

    while i < len(jetons):
        if jetons[i].isalpha():
            cmd = jetons[i]
            i += 1
        if cmd in "Zz":
            if pts:
                contours.append(pts)
                x, y = pts[0]              # on revient au début du contour
                pts = []
            continue
        if cmd in "Mm":
            a, b = n(), n()
            x, y = (x + a, y + b) if cmd == "m" else (a, b)
            pts, ctrl = [(x, y)], None
            cmd = "l" if cmd == "m" else "L"
            continue
        if cmd in "Ll":
            a, b = n(), n()
            x, y = (x + a, y + b) if cmd == "l" else (a, b)
        elif cmd in "Hh":
            a = n()
            x = x + a if cmd == "h" else a
        elif cmd in "Vv":
            a = n()
            y = y + a if cmd == "v" else a
        elif cmd in "CcSs":
            if cmd in "Cc":
                x1, y1 = n(), n()
                if cmd == "c":
                    x1, y1 = x + x1, y + y1
            else:
                x1, y1 = (2 * x - ctrl[0], 2 * y - ctrl[1]) if ctrl else (x, y)
            x2, y2, ex, ey = n(), n(), n(), n()
            if cmd.islower():
                x2, y2, ex, ey = x + x2, y + y2, x + ex, y + ey
            for k in (1, 2, 3, 4):
                t = k / 4
                u = 1 - t
                pts.append((u ** 3 * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t ** 3 * ex,
                            u ** 3 * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t ** 3 * ey))
            ctrl, x, y = (x2, y2), ex, ey
            continue
        pts.append((x, y))
        ctrl = None
    if pts:
        contours.append(pts)
    return contours


def lire_formes(texte):
    formes = []
    for m in re.finditer(r'<(path|polygon) class="cls-2" (d|points)="([^"]*)"', texte):
        if m.group(1) == "path":
            formes += lire_chemin(m.group(3))
        else:
            v = [float(a) for a in re.findall(NOMBRE, m.group(3))]
            formes.append(list(zip(v[0::2], v[1::2])))
    return formes


def lire_elements(texte):
    """Comme lire_formes, mais en gardant ensemble les contours d'un même élément
    (une lettre et ses trous, comme le A ou le Q)."""
    elements = []
    for m in re.finditer(r'<(path|polygon) class="cls-2" (d|points)="([^"]*)"', texte):
        if m.group(1) == "path":
            elements.append(lire_chemin(m.group(3)))
        else:
            v = [float(a) for a in re.findall(NOMBRE, m.group(3))]
            elements.append([list(zip(v[0::2], v[1::2]))])
    return elements


# Le premier groupe <g> … </g> du SVG = les lettres ; la suite = les crocs de l'anneau.
coupure = SVG.find("</g>")
lettres_svg = lire_formes(SVG[:coupure])
crocs_svg = lire_formes(SVG[coupure:])
if not crocs_svg:
    raise SystemExit("Aucune forme lue dans le SVG.")
xs = [p[0] for f in crocs_svg for p in f]
ys = [p[1] for f in crocs_svg for p in f]
X0, Y0 = (min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2


def monde(pts):
    return [((x - X0) * ECHELLE, (Y0 - y) * ECHELLE) for x, y in pts]


# ---------------------------------------------------------------
# 2. On efface l'essai précédent, on masque le reste
# ---------------------------------------------------------------
for obj in list(bpy.data.objects):
    if obj.get("la_gnaque") == ETIQUETTE:
        bpy.data.objects.remove(obj, do_unlink=True)
for donnees in (bpy.data.curves, bpy.data.meshes, bpy.data.cameras, bpy.data.lights):
    for d in list(donnees):
        if d.users == 0:
            donnees.remove(d)

col = bpy.data.collections.get("Logo chromé") or bpy.data.collections.new("Logo chromé")
for c in bpy.data.collections:
    if c is not col and c.name in scene.collection.children:
        c.hide_render = True
        c.hide_viewport = True
if col.name not in scene.collection.children:
    scene.collection.children.link(col)
col.hide_render = col.hide_viewport = False
for o in scene.collection.objects:       # objets posés à la racine de la scène
    if o.get("la_gnaque") != ETIQUETTE:
        o.hide_render = True
        o.hide_set(True)


# ---------------------------------------------------------------
# 3. Le logo : deux courbes 2D remplies, extrudées, biseautées
#    (comme un texte : face avant tournée vers +Z, haut du logo vers +Y)
# ---------------------------------------------------------------
def courbe(nom, contours, epaisseur):
    cu = bpy.data.curves.new(nom, "CURVE")
    cu.dimensions = "2D"
    cu.fill_mode = "BOTH"
    cu.extrude = epaisseur
    cu.bevel_depth = BISEAU
    cu.bevel_resolution = BISEAU_RESOLUTION
    cu.offset = 0
    for pts in contours:
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        for p, (x, y) in zip(sp.points, monde(pts)):
            p.co = (x, y, 0, 1)
        sp.use_cyclic_u = True
    obj = bpy.data.objects.new(nom, cu)
    obj["la_gnaque"] = ETIQUETTE
    col.objects.link(obj)
    return obj


def dedans(x, y, pts):
    c = False
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        if (y1 > y) != (y2 > y) and x < (x2 - x1) * (y - y1) / (y2 - y1) + x1:
            c = not c
    return c


def se_touchent(a, b):
    return any(dedans(x, y, b) for x, y in a) or any(dedans(x, y, a) for x, y in b)


def aire_signee(pts):
    return sum(p[0] * q[1] - q[0] * p[1] for p, q in zip(pts, pts[1:] + pts[:1])) / 2


def croisement(a, b, c, d):
    """Point où le segment ab croise le segment cd (None s'ils ne se croisent pas)."""
    def o(p, q, r):
        return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    d1, d2, d3, d4 = o(a, b, c), o(a, b, d), o(c, d, a), o(c, d, b)
    if d1 * d2 < 0 and d3 * d4 < 0:
        t = d3 / (d3 - d4)
        return (a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]))
    return None


def decouper(pts):
    """Un contour qui se croise lui-même (il y en a dans le SVG : Illustrator les
    tolère, Blender en fait des trous et des triangles fous) → des boucles simples."""
    a_faire, propres = [pts], []
    while a_faire:
        p = a_faire.pop()
        n = len(p)
        if n < 3:
            continue
        trouve = None
        for i in range(n):
            a, b = p[i], p[(i + 1) % n]
            for j in range(i + 2, n):
                if i == 0 and j == n - 1:
                    continue
                c, d = p[j], p[(j + 1) % n]
                if (max(a[0], b[0]) < min(c[0], d[0]) or max(c[0], d[0]) < min(a[0], b[0]) or
                        max(a[1], b[1]) < min(c[1], d[1]) or max(c[1], d[1]) < min(a[1], b[1])):
                    continue
                x = croisement(a, b, c, d)
                if x:
                    trouve = (i, j, x)
                    break
            if trouve:
                break
        if not trouve:
            if abs(aire_signee(p)) > 0.5:          # on jette les miettes
                propres.append(p)
            continue
        i, j, x = trouve
        a_faire.append(p[:i + 1] + [x] + p[j + 1:])
        a_faire.append([x] + p[i + 1:j + 1])
    return propres


def contient(grand, petit):
    """`petit` est entièrement dans `grand` (au moins 90 % de ses points)."""
    return sum(dedans(x, y, grand) for x, y in petit) >= 0.9 * len(petit)


def unites(elements):
    """Chaque élément du SVG (une forme ou une lettre, avec ses trous) → des « unités » :
    une boucle extérieure propre + ses trous. Les boucles en double (une boucle
    entièrement dans une autre, qui ne fait pas un trou) sont supprimées."""
    sortie = []
    for contours in elements:
        trous = [c for c in contours if any(contient(o, c) for o in contours if o is not c)]
        exterieurs = [b for c in contours if not any(c is t for t in trous) for b in decouper(c)]
        trous = [b for t in trous for b in decouper(t)]
        exterieurs = [e for e in exterieurs
                      if not any(contient(o, e) for o in exterieurs if o is not e)]
        for e in exterieurs:
            sortie.append([e] + [t for t in trous if dedans(t[0][0], t[0][1], e)])
    # une boucle d'un élément entièrement dans la boucle d'un autre élément : en double
    return [u for u in sortie if not any(v is not u and contient(v[0], u[0]) for v in sortie)]


def se_croisent(a, b):
    for p, q in zip(a, a[1:] + a[:1]):
        for r, s in zip(b, b[1:] + b[:1]):
            if croisement(p, q, r, s):
                return True
    return False


def distance_au_bord(x, y, pts):
    d = 1e9
    for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]):
        dx, dy = x2 - x1, y2 - y1
        t = max(0, min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy or 1e-9)))
        d = min(d, math.hypot(x - x1 - t * dx, y - y1 - t * dy))
    return d


def rogner(trou, exterieur, marge=0.4):
    """Un trou qui DÉPASSE de sa lettre (le trou du Q, dans le SVG) : Blender ne sait pas
    le remplir et laisse un grand vide. On retire ses points qui sortent de la lettre ou
    frôlent son bord, jusqu'à ce qu'il soit bien dedans (il ne change que là où il dépasse)."""
    t = list(trou)
    for _ in range(200):
        if len(t) < 3:
            return None
        if not se_croisent(exterieur, t):
            return t
        dehors = [p for p in t if not dedans(p[0], p[1], exterieur)
                  or distance_au_bord(p[0], p[1], exterieur) < marge]
        if dehors:
            t = [p for p in t if p not in dehors]
            continue
        # plus aucun point dehors mais un côté coupe encore le bord : on retire ses deux bouts
        for i in range(len(t)):
            a, b = t[i], t[(i + 1) % len(t)]
            if any(croisement(a, b, r, s) for r, s in zip(exterieur, exterieur[1:] + exterieur[:1])):
                t = [p for p in t if p is not a and p is not b]
                break
    return None


def nettoyer_trous(liste_unites):
    for u in liste_unites:
        exterieur = u[0]
        propres = []
        for t in u[1:]:
            # une poussière (moins de 5 % de la lettre, il y en a dans le SVG, dont une de 2,3 %
            # au creux du U) : on la
            # jette. Les vrais trous (A, Q) font de 10 à 50 % de leur lettre.
            if abs(aire_signee(t)) < 0.05 * abs(aire_signee(exterieur)):
                continue
            t = rogner(t, exterieur) if se_croisent(exterieur, t) else t
            if t:
                propres.append(t)
        u[1:] = propres
    return liste_unites


def ranger(liste_unites, nom, epaisseur):
    """Dans une courbe, deux formes qui se chevauchent font un TROU : les unités qui se
    touchent vont dans des objets différents (nom, nom 2, nom 3…)."""
    paquets = []
    for u in liste_unites:
        for p in paquets:
            if not any(se_touchent(u[0], v[0]) for v in p):
                p.append(u)
                break
        else:
            paquets.append([u])
    objets = []
    for k, p in enumerate(paquets, start=1):
        o = courbe(nom + (f" {k}" if k > 1 else ""), [c for u in p for c in u], epaisseur)
        o.location.z = (k - 1) * 0.002   # 2 mm de décalage : pas de scintillement là où ils se chevauchent
        objets.append(o)
    return objets


crocs = (ranger(nettoyer_trous(unites(lire_elements(SVG[coupure:]))), "Logo crocs", EPAISSEUR_CROCS)
         if AVEC_CROCS else [])
lettres = (ranger(nettoyer_trous(unites(lire_elements(SVG[:coupure]))), "Logo lettres",
                  EPAISSEUR_LETTRES) if AVEC_LETTRES else [])
logo = crocs + lettres
print(f"Logo : {len(crocs)} objet(s) pour les crocs, {len(lettres)} pour les lettres")


def hauteur_de(contours):
    ys = [y for pts in contours for _, y in monde(pts)]
    return min(ys), max(ys)


# ---------------------------------------------------------------
# 4. Le matériau : bandes peintes + reflets métalliques (recette des titres)
# ---------------------------------------------------------------
def couleur(hexa):
    """'EA580C' -> couleur linéaire (r, g, b, 1) pour Blender."""
    def lin(c):
        c = c / 255
        return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (lin(int(hexa[0:2], 16)), lin(int(hexa[2:4], 16)), lin(int(hexa[4:6], 16)), 1)


def remplir_rampe(rampe, arrets):
    elements = rampe.color_ramp.elements
    while len(elements) > 1:
        elements.remove(elements[-1])
    elements[0].position, elements[0].color = arrets[0][0], couleur(arrets[0][1])
    for pos, hexa in arrets[1:]:
        e = elements.new(pos)
        e.color = couleur(hexa)


def chrome(nom, y_bas, y_haut):
    """Le chrome des titres ; les bandes vont de y_bas (0) à y_haut (1), en mètres."""
    mat = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    nt = mat.node_tree
    nt.nodes.clear()
    n = nt.nodes.new
    coord = n("ShaderNodeTexCoord");      coord.location = (-1100, 0)
    sep = n("ShaderNodeSeparateXYZ");     sep.location = (-900, 0)
    echelle = n("ShaderNodeMapRange");    echelle.location = (-700, 0)
    rampe = n("ShaderNodeValToRGB");      rampe.location = (-500, 0)
    bsdf = n("ShaderNodeBsdfPrincipled"); bsdf.location = (-150, 0)
    sortie = n("ShaderNodeOutputMaterial"); sortie.location = (200, 0)
    remplir_rampe(rampe, BANDES if MATIERE == "chrome" else
                  [(0.0, METAL_COULEUR if MATIERE == "metal" else BLANC)])
    # "Object" = les coordonnées en mètres ; Y ramené de 0 (bas) à 1 (haut)
    echelle.inputs["From Min"].default_value = y_bas
    echelle.inputs["From Max"].default_value = y_haut
    nt.links.new(coord.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Y"], echelle.inputs["Value"])
    nt.links.new(echelle.outputs["Result"], rampe.inputs["Fac"])
    # les côtés plus sombres que la face avant
    sepn = n("ShaderNodeSeparateXYZ");    sepn.location = (-700, -250)
    absz = n("ShaderNodeMath");           absz.location = (-500, -250)
    absz.operation = "ABSOLUTE"
    cotes = n("ShaderNodeMapRange");      cotes.location = (-350, -250)
    cotes.inputs["To Min"].default_value = 1
    cotes.inputs["To Max"].default_value = 0
    cotes.inputs["From Min"].default_value = 0
    cotes.inputs["From Max"].default_value = 1
    nt.links.new(coord.outputs["Normal"], sepn.inputs["Vector"])
    nt.links.new(sepn.outputs["Z"], absz.inputs[0])
    nt.links.new(absz.outputs["Value"], cotes.inputs["Value"])
    ombre = n("ShaderNodeMix");           ombre.location = (-300, 0)
    ombre.data_type = "RGBA"
    ombre.blend_type = "MULTIPLY"
    entree = lambda nom: next(s for s in ombre.inputs if s.identifier == nom)
    sortie_ombre = next(s for s in ombre.outputs if s.identifier == "Result_Color")
    entree("B_Color").default_value = (OMBRE_COTES, OMBRE_COTES, OMBRE_COTES, 1)
    nt.links.new(cotes.outputs["Result"], entree("Factor_Float"))
    nt.links.new(rampe.outputs["Color"], entree("A_Color"))
    if MATIERE == "metal":   # vrai métal : ce sont les reflets qui modèlent le relief
        sortie_ombre = rampe.outputs["Color"]
    nt.links.new(sortie_ombre, bsdf.inputs["Base Color"])
    nt.links.new(sortie_ombre, bsdf.inputs["Emission Color"])
    if MATIERE == "chrome":
        bsdf.inputs["Emission Strength"].default_value = FORCE_BANDES
        bsdf.inputs["Metallic"].default_value = 1.0
        bsdf.inputs["Roughness"].default_value = 0.12
    elif MATIERE == "metal":
        bsdf.inputs["Emission Strength"].default_value = METAL_ECLAT
        bsdf.inputs["Metallic"].default_value = 1.0
        bsdf.inputs["Roughness"].default_value = METAL_POLI
    else:   # blanc simple : pas de reflet métallique, les côtés restent plus sombres
        bsdf.inputs["Emission Strength"].default_value = BLANC_ECLAT
        bsdf.inputs["Metallic"].default_value = 0.0
        bsdf.inputs["Roughness"].default_value = 0.6
    nt.links.new(bsdf.outputs["BSDF"], sortie.inputs["Surface"])
    return mat


mat_crocs = chrome("Chrome logo (crocs)", *hauteur_de(crocs_svg))
for obj in crocs:
    obj.data.materials.clear()
    obj.data.materials.append(mat_crocs)
if lettres:
    mat_lettres = chrome("Chrome logo (lettres)", *hauteur_de(lettres_svg))
    for obj in lettres:
        obj.data.materials.clear()
        obj.data.materials.append(mat_lettres)


# ---------------------------------------------------------------
# 4 bis. Le pendentif : crocs et lettres fondus en une seule pièce, bords arrondis
#        (Remesh = on « recoule » la forme ; Smooth = on polit les arêtes)
# ---------------------------------------------------------------
if FORME == "pendentif":
    import bmesh
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    bm = bmesh.new()
    for o in logo:
        m = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
        m.transform(o.matrix_world)
        bm.from_mesh(m)
        bpy.data.meshes.remove(m)
    for o in logo:
        cu = o.data
        bpy.data.objects.remove(o, do_unlink=True)
        if cu.users == 0:
            bpy.data.curves.remove(cu)
    me = bpy.data.meshes.new("Logo pendentif")
    bm.to_mesh(me)
    bm.free()
    for poly in me.polygons:
        poly.material_index = 0
    me.materials.append(mat_crocs)
    piece = bpy.data.objects.new("Logo pendentif", me)
    piece["la_gnaque"] = ETIQUETTE
    col.objects.link(piece)
    coule = piece.modifiers.new("Une seule pièce", "REMESH")
    coule.mode = "VOXEL"
    coule.voxel_size = FINESSE
    coule.adaptivity = 0
    if hasattr(coule, "use_smooth_shade"):
        coule.use_smooth_shade = True
    poli = piece.modifiers.new("Arrondi", "SMOOTH")
    poli.factor = 1.0
    poli.iterations = max(1, round(2 * (ARRONDI / FINESSE) ** 2))
    logo = [piece]


# ---------------------------------------------------------------
# 5. L'environnement contrasté (du bas vers le haut)
# ---------------------------------------------------------------
monde_b = bpy.data.worlds.get("Monde logo") or bpy.data.worlds.new("Monde logo")
scene.world = monde_b
if bpy.app.version < (5, 0, 0):
    monde_b.use_nodes = True
wt = monde_b.node_tree
wt.nodes.clear()
w = wt.nodes.new
wcoord = w("ShaderNodeTexCoord");      wcoord.location = (-900, 0)
wsep = w("ShaderNodeSeparateXYZ");     wsep.location = (-700, 0)
wmap = w("ShaderNodeMapRange");        wmap.location = (-500, 0)
wrampe = w("ShaderNodeValToRGB");      wrampe.location = (-300, 0)
fond = w("ShaderNodeBackground");      fond.location = (0, 0)
wsortie = w("ShaderNodeOutputWorld");  wsortie.location = (200, 0)
wmap.inputs["From Min"].default_value = -1
wmap.inputs["From Max"].default_value = 1
# en blanc : un environnement neutre (gris sombre en bas, blanc en haut), sinon le logo se teinte
remplir_rampe(wrampe, {"chrome": ENVIRONNEMENT, "metal": METAL_ENVIRONNEMENT}.get(
    MATIERE, [(0.0, "303030"), (1.0, "FFFFFF")]))
wt.links.new(wcoord.outputs["Generated"], wsep.inputs["Vector"])
wt.links.new(wsep.outputs["Y" if MATIERE == "metal" else "Z"], wmap.inputs["Value"])
wt.links.new(wmap.outputs["Result"], wrampe.inputs["Fac"])
wt.links.new(wrampe.outputs["Color"], fond.inputs["Color"])
wt.links.new(fond.outputs["Background"], wsortie.inputs["Surface"])


# ---------------------------------------------------------------
# 5 bis. La vitrine : un socle sous le logo, du velours derrière et dessous
# ---------------------------------------------------------------
def boite(nom, x0, x1, y0, y1, z0, z1, mat):
    me = bpy.data.meshes.new(nom)
    v = [(x, y, z) for x in (x0, x1) for y in (y0, y1) for z in (z0, z1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    me.from_pydata(v, [], f)
    me.materials.append(mat)
    o = bpy.data.objects.new(nom, me)
    o["la_gnaque"] = ETIQUETTE
    col.objects.link(o)
    return o


def matiere(nom, hexa, rugosite, velours=False):
    mat = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    bsdf = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Base Color"].default_value = couleur(hexa)
    bsdf.inputs["Roughness"].default_value = rugosite
    if velours and "Sheen Weight" in bsdf.inputs:
        bsdf.inputs["Sheen Weight"].default_value = 1.0
        bsdf.inputs["Sheen Roughness"].default_value = 0.4
    return mat


def texture_musee(nom, fichier, tuile, axes, rugosite, secours):
    """Texture du musée en « Closest » (pixels nets), répétée tous les `tuile` mètres sur les
    axes donnés ("XZ" = le sol, "XY" = un mur face à la caméra)."""
    import os
    mat = bpy.data.materials.get(nom) or bpy.data.materials.new(nom)
    if bpy.app.version < (5, 0, 0):
        mat.use_nodes = True
    nt = mat.node_tree
    for n in [n for n in nt.nodes if n.type not in ("BSDF_PRINCIPLED", "OUTPUT_MATERIAL")]:
        nt.nodes.remove(n)
    bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    bsdf.inputs["Roughness"].default_value = rugosite
    bsdf.inputs["Base Color"].default_value = couleur(secours)
    chemin = os.path.join(os.path.dirname(bpy.data.filepath), "textures", fichier)
    if not os.path.exists(chemin):
        print("Texture introuvable, couleur unie à la place :", chemin)
        return mat
    tex = nt.nodes.new("ShaderNodeTexImage");        tex.location = (-400, 200)
    tex.image = bpy.data.images.load(chemin, check_existing=True)
    tex.interpolation = "Closest"
    coord = nt.nodes.new("ShaderNodeTexCoord");      coord.location = (-1000, 200)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ");     sep.location = (-850, 200)
    comb = nt.nodes.new("ShaderNodeCombineXYZ");     comb.location = (-550, 200)
    nt.links.new(coord.outputs["Object"], sep.inputs["Vector"])
    for entree, axe in zip(("X", "Y"), axes):
        div = nt.nodes.new("ShaderNodeMath");        div.location = (-700, 250 if entree == "X" else 100)
        div.operation = "DIVIDE"
        div.inputs[1].default_value = tuile
        nt.links.new(sep.outputs[axe], div.inputs[0])
        nt.links.new(div.outputs["Value"], comb.inputs[entree])
    nt.links.new(comb.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    return mat


if VITRINE:
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    pts = [o.matrix_world @ Vector(c) for o in logo for c in o.evaluated_get(deps).bound_box]
    gx, dx = min(p.x for p in pts), max(p.x for p in pts)
    bas, haut_logo = min(p.y for p in pts), max(p.y for p in pts)
    ep = max(p.z for p in pts)
    W, H = dx - gx, haut_logo - bas
    mx = (gx + dx) / 2
    velours = matiere("Velours vitrine", VELOURS, 1.0, velours=True)
    noir_mat = matiere("Socle vitrine", SOCLE, 0.45)
    # le socle : le logo s'y enfonce de 4 cm, comme tenu par une fente
    s_haut = bas + 0.04
    s_bas = s_haut - 0.16 * H
    socle = boite("Socle", mx - 0.28 * W, mx + 0.28 * W, s_bas, s_haut, -0.9, 0.9, noir_mat)
    sol_mat = velours
    if DECOR == "musee":
        sol_mat = texture_musee("Sol musée", "sol.png", TUILE_SOL, "XZ", 0.2, "D8CFB8")
        mur_mat = texture_musee("Murs musée", "murs.png", TUILE_MURS, "XY", 0.8, "B8925A")
    elif RETRO:   # sol en damier brillant
        sol_mat = bpy.data.materials.get("Damier vitrine") or bpy.data.materials.new("Damier vitrine")
        if bpy.app.version < (5, 0, 0):
            sol_mat.use_nodes = True
        nt = sol_mat.node_tree
        bsdf = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
        cases = next((n for n in nt.nodes if n.type == "TEX_CHECKER"), None) or nt.nodes.new("ShaderNodeTexChecker")
        coords = next((n for n in nt.nodes if n.type == "TEX_COORD"), None) or nt.nodes.new("ShaderNodeTexCoord")
        cases.location, coords.location = (-400, 200), (-650, 200)
        cases.inputs["Color1"].default_value = couleur(DAMIER[0])
        cases.inputs["Color2"].default_value = couleur(DAMIER[1])
        cases.inputs["Scale"].default_value = DAMIER_CASES / W
        nt.links.new(coords.outputs["Object"], cases.inputs["Vector"])
        nt.links.new(cases.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.12
    boite("Sol", mx - 6 * W, mx + 6 * W, s_bas - 0.05, s_bas, -3 * W, 3 * W, sol_mat)
    if DECOR != "musee":
        boite("Fond velours", mx - 6 * W, mx + 6 * W, s_bas - 0.05, s_bas + 4 * H, -2.2 - 0.05, -2.2, velours)
    logo = logo + [socle]     # la caméra cadre le logo ET le socle


# ---------------------------------------------------------------
# 6. La caméra : en perspective, un peu au-dessus, cadrée sur le logo
# ---------------------------------------------------------------
from bpy_extras.object_utils import world_to_camera_view

bpy.context.view_layer.update()
deps = bpy.context.evaluated_depsgraph_get()
coins = [o.matrix_world @ Vector(c) for o in logo for c in o.evaluated_get(deps).bound_box]
centre = sum(coins, Vector()) / len(coins)
avant, droite, haut = Vector((0, 0, 1)), Vector((1, 0, 0)), Vector((0, 1, 0))
largeur = max((c - centre).dot(droite) for c in coins) * 2
hauteur = max((c - centre).dot(haut) for c in coins) * 2

scene.render.resolution_x, scene.render.resolution_y = RESOLUTION
scene.render.resolution_percentage = 100
camera = bpy.data.objects.new("Camera logo", bpy.data.cameras.new("Camera logo"))
camera["la_gnaque"] = ETIQUETTE
col.objects.link(camera)
scene.camera = camera
camera.data.sensor_fit = "HORIZONTAL"
camera.data.sensor_width = 36
camera.data.clip_end = 1000
camera.data.lens = FOCALE
rapport = RESOLUTION[0] / RESOLUTION[1]

th, tc = math.radians(ANGLE_HAUT), math.radians(ANGLE_COTE)
direction = (avant * math.cos(th) * math.cos(tc) + haut * math.sin(th)
             + droite * math.cos(th) * math.sin(tc)).normalized()


def placer(distance):
    camera.location = centre + direction * distance
    # la caméra regarde le logo, son haut = le haut du logo (sinon l image sort à l envers)
    x_cam = haut.cross(direction).normalized()
    camera.rotation_euler = Matrix((x_cam, direction.cross(x_cam), direction)).transposed().to_euler()
    bpy.context.view_layer.update()


def mesurer():
    pts = [world_to_camera_view(scene, camera, c) for c in coins]
    return (min(p.x for p in pts), max(p.x for p in pts),
            min(p.y for p in pts), max(p.y for p in pts))


demi_angle = math.atan(18 / FOCALE)
distance = max(largeur / 2 / math.tan(demi_angle),
               hauteur / 2 / (math.tan(demi_angle) / rapport)) * MARGE
camera.data.shift_x = camera.data.shift_y = 0
for _ in range(12):
    placer(distance)
    g, d, b, h = mesurer()
    camera.data.shift_x += ((g + d) / 2 - 0.5)
    camera.data.shift_y += ((b + h) / 2 - 0.5) / rapport
    bpy.context.view_layer.update()
    g, d, b, h = mesurer()
    distance *= max(d - g, h - b) * MARGE
placer(distance)


# ---------------------------------------------------------------
# 6 bis. Les lumières de studio (métal seulement) : leurs reflets = les éclats blancs
# ---------------------------------------------------------------
if MATIERE == "metal" and LUMIERES:
    # (nom, vers la droite, vers le haut, vers la caméra, taille, éclat)
    for nom, x, y, z, taille, eclat in (
            ("Lumière principale", -0.6, 0.8, 0.7, 0.35, 20),
            ("Lumière de contre", 0.9, 0.5, -0.4, 0.25, 15),
            ("Lumière basse", 0.4, -0.9, 0.5, 0.30, 4)):
        if VITRINE:   # pas derrière le fond ni sous le sol de velours
            y, z = max(y, 0.2), max(z, 0.3)
        cote = largeur * taille
        lum = bpy.data.lights.new(nom, "AREA")
        lum.shape = "SQUARE"
        lum.size = cote
        lum.energy = eclat * cote * cote * math.pi * LUMIERE_FORCE
        lo = bpy.data.objects.new(nom, lum)
        lo["la_gnaque"] = ETIQUETTE
        col.objects.link(lo)
        lo.location = centre + (droite * x + haut * y + avant * z).normalized() * distance
        lo.rotation_euler = (centre - lo.location).to_track_quat("-Z", "Y").to_euler()

if VITRINE and DECOR == "musee":   # le mur du musée, qui s'arrête sous le ciel
    zm = -MUR_RECUL * W
    fr = camera.data.view_frame(scene=scene)
    bas_img, haut_img = fr[2].lerp(fr[1], 0.5), fr[3].lerp(fr[0], 0.5)
    vise = camera.matrix_world @ bas_img.lerp(haut_img, MUR_HAUT)
    origine = camera.matrix_world.translation
    rayon = (vise - origine)
    t = (zm - origine.z) / rayon.z
    y_mur = origine.y + rayon.y * t
    boite("Mur musée", mx - 6 * W, mx + 6 * W, s_bas - 0.05, y_mur, zm - 0.3, zm, mur_mat)

if VITRINE:   # le spot de musée : un rond de lumière sur le logo et le velours
    lum = bpy.data.lights.new("Spot vitrine", "SPOT")
    lum.spot_size = math.radians(45)
    lum.spot_blend = 0.05 if RETRO else 0.35
    lum.shadow_soft_size = 0.0 if RETRO else 0.4
    lum.energy = 150 * largeur * largeur * SPOT_FORCE
    lo = bpy.data.objects.new("Spot vitrine", lum)
    lo["la_gnaque"] = ETIQUETTE
    col.objects.link(lo)
    lo.location = centre + haut * largeur * 1.1 + avant * largeur * 0.6
    lo.rotation_euler = (centre - lo.location).to_track_quat("-Z", "Y").to_euler()


# ---------------------------------------------------------------
# 7. Le rendu
# ---------------------------------------------------------------
for moteur in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
    try:
        scene.render.engine = moteur
        break
    except TypeError:
        pass
scene.render.film_transparent = not (VITRINE and DECOR == "velours")
if VITRINE and RETRO:
    scene.render.filter_size = 0.0          # pas d'anticrénelage : bords en escalier
    for o in col.objects:                   # ombres dures
        if o.type == "LIGHT" and o.data.type != "AREA":
            o.data.shadow_soft_size = 0.0
    if hasattr(scene, "eevee") and hasattr(scene.eevee, "use_raytracing"):
        scene.eevee.use_raytracing = True   # le logo se reflète dans le damier
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"

print("Logo chromé prêt : regarde par la caméra, puis F12.")
