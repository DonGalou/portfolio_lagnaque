# La Gnaque — met la télécommande dans la main droite de l'humain MPFB, en vue subjective
#
# À lancer dans travail/blender/télécommande-main.blend, APRÈS telecommande_main.py et après
# avoir créé l'humain avec MPFB (squelette « Default » + peau).
# Onglet Scripting > Open > ce fichier > Run Script (Alt + P).
#
# Ce que fait le script :
#   - pose la caméra « Yeux » entre les yeux de l'humain ;
#   - place la télécommande devant lui, en bas à droite du regard, pointée vers la télé ;
#   - plie le bras droit (IK) pour que la main la tienne, referme les doigts dessous ;
#   - le pouce suit l'Empty « Pouce », animé : image 1 = en l'air, 2 = sur OK (Choisir),
#     3 = sur ◀, 4 = sur ▶ ;
#   - cache tout le corps sauf l'avant-bras et la main (modificateur « Seulement le bras ») ;
#   - replace les deux lumières autour de la télécommande.
# Les réglages en tête se retouchent, puis on relance : le script défait d'abord ce qu'il a fait.
# Il ne touche ni à la peau, ni à la forme de l'humain.

import math
import bpy
from mathutils import Matrix, Vector

# ---------------------------------------------------------------- réglages (mètres, degrés)
# repère : X = vers sa gauche, Y = derrière lui (il regarde vers -Y), Z = vers le haut
PRISE = Vector((-0.11, -0.42, -0.30))     # la télécommande, par rapport aux yeux : à droite, devant, en bas
INCLINAISON = 18                          # le bout relevé vers la télé
TOURNE = 8                                # pointée un peu vers la gauche (vers le centre de l'image)
REGARD = Vector((-0.06, -1.0, -0.56))     # où regarde la caméra (direction depuis les yeux)
FOCALE = 34
# la main par rapport à la télécommande (dans le repère de la télécommande :
# x = vers sa droite, y = vers son bout, z = au-dessus des touches)
POIGNET = Vector((0.030, -0.080, -0.004))
DOIGTS_VERS = Vector((-0.30, 1.0, -0.10))  # direction poignet → doigts
PAUME_VERS = Vector((-1.0, 0.0, 0.55))     # la paume regarde vers la gauche et un peu en haut
COUDE = Vector((0.35, 0.10, -0.45))        # vers où part le coude (repère du monde, depuis le poignet)
PLIAGE = (35, 60, 40)                      # degrés pour les 3 phalanges des 4 doigts
AXE_PLIAGE = 'X'                           # axe des os des doigts qui les plie
POUCE_EN_L_AIR = 0.018                     # hauteur du pouce au repos au-dessus des touches
MASQUER_LE_CORPS = True
COULEUR_PEAU = (0.62, 0.36, 0.28)          # si l'humain n'a pas de peau MPFB (plus rose : monter le 1er chiffre)
SUPPRIMER_LAMPE_DE_DEPART = True           # la « Light » de 1000 W du fichier neuf, qui brûle tout

MARQUE = "en_main"
os_main = ["wrist.R"] + [f"finger{d}-{p}.R" for d in range(1, 6) for p in range(1, 4)] + \
          [f"metacarpal{i}.R" for i in range(1, 5)]
os_visibles = os_main + ["lowerarm01.R", "lowerarm02.R"]


# ---------------------------------------------------------------- outils
def trouver():
    rig = next((o for o in bpy.data.objects if o.type == 'ARMATURE' and "wrist.R" in o.data.bones), None)
    if not rig:
        raise RuntimeError("Pas d'humain MPFB avec squelette « Default » (os wrist.R introuvable).")
    corps = max((o for o in bpy.data.objects if o.type == 'MESH' and o.parent == rig),
                key=lambda o: len(o.data.vertices))
    tc = bpy.data.objects.get("Télécommande")
    if not tc:
        raise RuntimeError("Lance d'abord telecommande_main.py (Empty « Télécommande » introuvable).")
    return rig, corps, tc


def defaire(rig, corps):
    for pb in rig.pose.bones:
        for c in [c for c in pb.constraints if c.name.startswith("La Gnaque")]:
            pb.constraints.remove(c)
        pb.location = (0, 0, 0)
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (0, 0, 0)
        pb.rotation_quaternion = (1, 0, 0, 0)
    for m in [m for m in corps.modifiers if m.name == "Seulement le bras"]:
        corps.modifiers.remove(m)
    for o in [o for o in bpy.data.objects if o.get("la_gnaque") == MARQUE]:
        bpy.data.objects.remove(o, do_unlink=True)
    if rig.animation_data and rig.animation_data.action:
        rig.animation_data.action = None


def empty(nom, position, taille=0.02, forme='PLAIN_AXES'):
    o = bpy.data.objects.new(nom, None)
    o["la_gnaque"] = MARQUE
    o.empty_display_type = forme
    o.empty_display_size = taille
    o.location = position
    (bpy.data.collections.get("Télécommande en main") or bpy.context.scene.collection).objects.link(o)
    return o


def viser(o, direction):
    o.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def base(y, x_approx):
    """Matrice 3×3 dont la colonne Y = y et la colonne X ≈ x_approx (orthonormée)."""
    y = y.normalized()
    z = x_approx.cross(y).normalized()
    x = y.cross(z).normalized()
    return Matrix((x, y, z)).transposed()


# ---------------------------------------------------------------- c'est parti
rig, corps, tc = trouver()
defaire(rig, corps)
if SUPPRIMER_LAMPE_DE_DEPART:
    lampe = bpy.data.objects.get("Light")
    if lampe and lampe.type == 'LIGHT' and not lampe.get("la_gnaque"):
        bpy.data.objects.remove(lampe, do_unlink=True)
bpy.context.view_layer.update()
mw = rig.matrix_world
os_ = rig.data.bones

# les yeux
if "eye.R" in os_ and "eye.L" in os_:
    yeux = mw @ ((os_["eye.R"].head_local + os_["eye.L"].head_local) / 2)
else:
    yeux = mw @ os_["head"].tail_local - Vector((0, 0, 0.08))
yeux += Vector((0, -0.06, 0))            # juste devant le visage

cam = bpy.data.objects["Yeux"]
cam.location = yeux
viser(cam, REGARD)
cam.data.lens = FOCALE
cam.data.clip_start = 0.02

# la télécommande
tc.parent = None
tc.location = yeux + PRISE
tc.rotation_euler = (math.radians(INCLINAISON), 0, math.radians(180 + TOURNE))
bpy.context.view_layer.update()
R = tc.matrix_world.to_3x3().normalized()

# le poignet : position et orientation voulues
poignet = tc.matrix_world @ POIGNET
long_voulu = (R @ DOIGTS_VERS).normalized()
paume_voulue = (R @ PAUME_VERS).normalized()
# au repos : l'os du poignet, et la paume (normale tirée de l'index et de l'auriculaire)
w = os_["wrist.R"]
rest = (mw.to_3x3() @ w.matrix_local.to_3x3()).normalized()
long_repos = (mw.to_3x3() @ (os_["finger3-1.R"].head_local - w.head_local)).normalized()
travers_repos = (mw.to_3x3() @ (os_["finger2-1.R"].head_local - os_["finger5-1.R"].head_local)).normalized()
paume_repos = -long_repos.cross(travers_repos).normalized()   # côté paume ou dos : voir PAUME_VERS
# rotation qui amène (long, paume) du repos sur (long, paume) voulus
A = base(long_repos, paume_repos)
B = base(long_voulu, paume_voulue)
rot = B @ A.inverted()
cible_main = empty("Main (orientation)", poignet, 0.03, 'ARROWS')
cible_main.rotation_euler = (rot @ rest).to_euler()

# le bras : IK jusqu'au poignet, coude vers COUDE
pole = empty("Coude (direction)", poignet + COUDE, 0.03)
ik = rig.pose.bones["lowerarm02.R"].constraints.new('IK')
ik.name = "La Gnaque IK bras"
ik.target = cible_main
ik.pole_target = pole
ik.pole_angle = math.radians(-90)
ik.chain_count = 4
cr = rig.pose.bones["wrist.R"].constraints.new('COPY_ROTATION')
cr.name = "La Gnaque orientation main"
cr.target = cible_main

# les doigts refermés sous la télécommande
for d in range(2, 6):
    for p, angle in zip(range(1, 4), PLIAGE):
        pb = rig.pose.bones[f"finger{d}-{p}.R"]
        pb.rotation_mode = 'XYZ'
        setattr(pb.rotation_euler, AXE_PLIAGE.lower(), math.radians(angle))

# le pouce : IK vers l'Empty « Pouce », animé sur 4 images
pouce = empty("Pouce", Vector(), 0.006, 'SPHERE')
ikp = rig.pose.bones["finger1-3.R"].constraints.new('IK')
ikp.name = "La Gnaque IK pouce"
ikp.target = pouce
ikp.chain_count = 3
ikp.use_tail = True
cibles = [bpy.data.objects[n] for n in ("Cible Choisir", "Cible Gauche", "Cible Droite")]
bpy.context.view_layer.update()
au_dessus = cibles[0].matrix_world.translation + R @ Vector((0, -0.004, POUCE_EN_L_AIR))
for image, pos in zip((1, 2, 3, 4), [au_dessus] + [c.matrix_world.translation for c in cibles]):
    pouce.location = pos
    pouce.keyframe_insert("location", frame=image)
for fc in pouce.animation_data.action.fcurves if hasattr(pouce.animation_data.action, "fcurves") else []:
    for k in fc.keyframe_points:
        k.interpolation = 'CONSTANT'

# seulement l'avant-bras et la main
if MASQUER_LE_CORPS:
    groupe = corps.vertex_groups.get("Seulement le bras") or corps.vertex_groups.new(name="Seulement le bras")
    index = {corps.vertex_groups[n].index for n in os_visibles if n in corps.vertex_groups}
    garder = [v.index for v in corps.data.vertices if any(g.group in index and g.weight > 0.05 for g in v.groups)]
    groupe.add(garder, 1.0, 'REPLACE')
    m = corps.modifiers.new("Seulement le bras", 'MASK')
    m.vertex_group = groupe.name

# une peau simple si l'humain n'en a pas (la peau MPFB demande ses images ; sous le tramage,
# une peau unie avec un peu de transluscence suffit)
if not any(s.material for s in corps.material_slots):
    peau = bpy.data.materials.get("Peau simple") or bpy.data.materials.new("Peau simple")
    peau.use_nodes = True
    p = peau.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*COULEUR_PEAU, 1)
    p.inputs["Roughness"].default_value = 0.5
    p.inputs["Subsurface Weight"].default_value = 0.35
    p.inputs["Subsurface Radius"].default_value = (1.0, 0.25, 0.12)
    p.inputs["Subsurface Scale"].default_value = 0.01
    corps.data.materials.clear()
    corps.data.materials.append(peau)

# les lumières autour de la télécommande (la télé est devant, vers -Y)
centre = tc.matrix_world.translation
lueur = bpy.data.objects.get("Lueur de la télé")
if lueur:
    lueur.location = centre + Vector((0.15, -0.95, 0.40))
    viser(lueur, centre - lueur.location)
contre = bpy.data.objects.get("Contre-jour chaud")
if contre:
    contre.location = centre + Vector((-0.45, 0.35, 0.25))
    viser(contre, centre - contre.location)

bpy.context.scene.frame_set(1)
print("[en main] fait : vue caméra pour juger ; images 1 à 4 = les 4 poses du pouce.")
