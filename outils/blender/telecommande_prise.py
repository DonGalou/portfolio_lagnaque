# La Gnaque — pose la main droite sur la télécommande, comme on tient un téléphone
#
# À lancer dans travail/blender/télécommande-main.blend (après telecommande_en_main.py) :
# Scripting > Open > ce fichier > Run Script. Relançable : il repart de zéro à chaque fois.
#
# La prise : la télécommande repose en travers de la paume, les 4 doigts remontent sur le
# flanc gauche, le pouce passe par-dessus et appuie (image 1 en l'air, 2 OK, 3 ◀, 4 ▶).
# Tout est calculé par rapport à l'Empty « Télécommande » : déplace / tourne la télécommande
# où tu veux dans l'image, relance, la main suit. Tes retouches de doigts à la main sont effacées.

import bpy
from mathutils import Matrix, Vector

# repère de la télécommande : x = vers sa droite, y = vers son bout (la télé), z = au-dessus des touches
DOIGTS_VERS = Vector((-0.75, 0.65, -0.05))   # direction poignet → jointures
PAUME_VERS = Vector((-0.6, 0.0, 1.0))       # la paume regarde vers le haut (sous la télécommande)
PAUME_CENTRE = Vector((0.012, -0.052, -0.036))   # le milieu de la paume : sous la télécommande, collé dessous
                                             # 1er chiffre = vers la droite : le bord droit tombe dans le creux
                                             # entre pouce et index (à -0.012, cette peau traversait la pente)
PLIAGE_MAX = 25                              # degrés : le poignet ne se casse pas plus que ça
REDRESSER_TORSION = True                     # tourne le coude pour que l'avant-bras ne se torde pas
BOUTS = (-0.040, 0.004)                   # bouts des doigts : x et z sur le flanc gauche (y = celui de leur jointure)
BOUT_INDEX = (-0.040, -0.018)               # l'index vise plus bas : visé trop haut, il se tendait et coupait le coin
POUCE_EN_L_AIR = 0.018
DOIGTS = "auto"                              # "auto" = le script referme les doigts (sphères « Bout doigt »)
                                             # "a_la_main" = il fige la pose actuelle des doigts et te la
                                             # laisse : tu les plies toi-même en Pose Mode (R), et relancer
                                             # le script ne les touche plus
CADRER_LA_MAIN = False                       # False = garder le cadrage de telecommande_en_main.py
CADRAGE = (0.05, 0.0, -0.06)                 # où vise la caméra, par rapport à la télécommande (monde) :
                                             # 3e chiffre plus bas = la main remonte dans l'image
ANTI_TRAVERSEE = True                        # cherche seul la place où la main ne traverse plus le boîtier
CONTACT = False                              # la peau qui rentre dans le boîtier est repoussée à sa surface
SENS_PAUME = 1                               # -1 si la main sort retournée (dos contre la télécommande)
MARQUE = "prise"

sc = bpy.context.scene
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE' and "wrist.R" in o.data.bones)
tc = bpy.data.objects["Télécommande"]
main = bpy.data.objects["Main (orientation)"]
pouce = bpy.data.objects["Pouce"]
image = sc.frame_current

# doigts « à la main » : figer ce que l'IK a fait en vraies rotations, une seule fois
os_doigts = [f"finger{d}-{p}.R" for d in range(2, 6) for p in range(1, 4)]
if DOIGTS == "a_la_main" and any(c.name == "La Gnaque IK doigt" for n in os_doigts for c in rig.pose.bones[n].constraints):
    bpy.context.view_layer.update()
    figees = {n: rig.convert_space(pose_bone=rig.pose.bones[n], matrix=rig.pose.bones[n].matrix,
                                   from_space='POSE', to_space='LOCAL') for n in os_doigts}
    for n in os_doigts:
        pb = rig.pose.bones[n]
        for c in [c for c in pb.constraints if c.name == "La Gnaque IK doigt"]:
            pb.constraints.remove(c)
        pb.rotation_mode = 'XYZ'
        pb.matrix_basis = figees[n]
        pb.lock_ik_y = pb.lock_ik_z = False

# repartir de zéro (sauf les doigts gardés à la main) : anciennes sphères et IK de doigts supprimés
for pb in rig.pose.bones:
    for c in [c for c in pb.constraints if c.name in ("La Gnaque IK doigt",)]:
        pb.constraints.remove(c)
    if DOIGTS == "a_la_main" and pb.name in os_doigts:
        continue
    if pb.name.startswith(("finger", "metacarpal")):
        pb.rotation_mode = 'XYZ'
        pb.rotation_euler = (0, 0, 0)
        pb.rotation_quaternion = (1, 0, 0, 0)
        pb.location = (0, 0, 0)
for o in [o for o in bpy.data.objects if o.get("la_gnaque") in (MARQUE, "ajuster_main")]:
    bpy.data.objects.remove(o, do_unlink=True)

sc.frame_set(1)
bpy.context.view_layer.update()
R = tc.matrix_world.to_3x3().normalized()
T = tc.matrix_world.translation
mw = rig.matrix_world
os_ = rig.data.bones


def base(y, x_approx):
    y = y.normalized()
    z = x_approx.cross(y).normalized()
    x = y.cross(z).normalized()
    return Matrix((x, y, z)).transposed()


# 1 et 2. orientation et place de la main, en plusieurs passes (le bras suit et change un peu)
from mathutils import Quaternion
import math
w = os_["wrist.R"]
rest = (mw.to_3x3() @ w.matrix_local.to_3x3()).normalized()
long_repos = (mw.to_3x3() @ (os_["finger3-1.R"].head_local - w.head_local)).normalized()
travers = (mw.to_3x3() @ (os_["finger2-1.R"].head_local - os_["finger5-1.R"].head_local)).normalized()
paume_repos = SENS_PAUME * -long_repos.cross(travers).normalized()
A = base(long_repos, paume_repos)
ik_bras = rig.pose.bones["lowerarm02.R"].constraints.get("La Gnaque IK bras")
pb_ = rig.pose.bones


def avant_bras():
    return (mw.to_3x3() @ (pb_["lowerarm02.R"].tail - pb_["lowerarm02.R"].head)).normalized()


def torsion():
    fa = avant_bras()
    xa = mw.to_3x3() @ pb_["lowerarm02.R"].matrix.to_3x3().col[0]
    xw = mw.to_3x3() @ pb_["wrist.R"].matrix.to_3x3().col[0]
    pa = (xa - fa * xa.dot(fa)).normalized()
    pw = (xw - fa * xw.dot(fa)).normalized()
    return math.atan2(fa.dot(pa.cross(pw)), pa.dot(pw))


def centre_paume():
    pts = [pb_[f"metacarpal{i}.R"].head for i in range(1, 5)] + [pb_[f"metacarpal{i}.R"].tail for i in range(1, 5)]
    return mw @ (sum(pts, Vector()) / len(pts))


for passe in range(8):
    fa = avant_bras()
    voulu = (R @ DOIGTS_VERS).normalized()
    angle = fa.angle(voulu)
    if angle > math.radians(PLIAGE_MAX):      # on ne plie le poignet que de PLIAGE_MAX vers la direction voulue
        voulu = Quaternion(fa.cross(voulu).normalized(), math.radians(PLIAGE_MAX)) @ fa
    paume = R @ PAUME_VERS
    paume = (paume - voulu * paume.dot(voulu)).normalized()
    main.rotation_euler = (base(voulu, paume) @ A.inverted() @ rest).to_euler()
    bpy.context.view_layer.update()
    main.location += (T + R @ PAUME_CENTRE) - centre_paume()
    bpy.context.view_layer.update()
    if REDRESSER_TORSION and ik_bras:
        ik_bras.pole_angle += 0.8 * torsion()
        bpy.context.view_layer.update()
print(f"[prise] poignet plié de {math.degrees(avant_bras().angle((mw.to_3x3() @ (pb_['finger3-1.R'].head - pb_['wrist.R'].head)).normalized())):.0f}°, "
      f"torsion {math.degrees(torsion()):.0f}°")

# 3. les 4 doigts remontent sur le flanc gauche (IK vers des sphères accrochées à la télécommande)
for d in (range(2, 6) if DOIGTS == "auto" else ()):
    y = (R.transposed() @ (mw @ rig.pose.bones[f"finger{d}-1.R"].head - T)).y
    bout = bpy.data.objects.new(f"Bout doigt {d}", None)
    bout["la_gnaque"] = MARQUE
    bout.empty_display_type = 'SPHERE'
    bout.empty_display_size = 0.004
    (bpy.data.collections.get("Télécommande en main") or sc.collection).objects.link(bout)
    bout.parent = tc
    xz = BOUT_INDEX if d == 2 else BOUTS
    bout.location = (xz[0], y, xz[1])
    c = rig.pose.bones[f"finger{d}-3.R"].constraints.new('IK')
    c.name = "La Gnaque IK doigt"
    c.target = bout
    c.chain_count = 3
    c.use_tail = True
    for p in (1, 2, 3):                      # phalanges libres (la version « c bien » du 11/12)
        pb = rig.pose.bones[f"finger{d}-{p}.R"]
        pb.lock_ik_y = False
        pb.lock_ik_z = False

# 4. le pouce sur les touches
bpy.context.view_layer.update()
cibles = [bpy.data.objects[n].matrix_world.translation.copy() for n in ("Cible Choisir", "Cible Gauche", "Cible Droite")]
au_dessus = cibles[0] + R @ Vector((0, -0.004, POUCE_EN_L_AIR))
if pouce.animation_data:
    pouce.animation_data_clear()
for i, pos in zip((1, 2, 3, 4), [au_dessus] + cibles):
    pouce.location = pos
    pouce.keyframe_insert("location", frame=i)

# 4 bis. la main ne doit pas traverser le boîtier : on essaie de petits décalages (vers la gauche
# et vers le bas de la télécommande) et on garde celui où le moins de peau est dedans
if ANTI_TRAVERSEE:
    corps = max((o for o in bpy.data.objects if o.type == 'MESH' and o.parent == rig), key=lambda o: len(o.data.vertices))
    inv = tc.matrix_world.inverted()
    demi = Vector((L / 2 for L in bpy.data.objects["Télécommande corps"].dimensions))

    def dedans():
        n = 0
        for f in (1, 2):
            sc.frame_set(f)
            dg = bpy.context.evaluated_depsgraph_get()
            ev = corps.evaluated_get(dg)
            me = ev.to_mesh()
            mc = inv @ corps.matrix_world
            for v in me.vertices:
                q = mc @ v.co
                if abs(q.x) < demi.x - 0.002 and abs(q.y) < demi.y - 0.002 and abs(q.z) < demi.z - 0.002:
                    n += 1
            ev.to_mesh_clear()
        return n

    depart = main.location.copy()
    meilleur = (dedans(), 0.0, Vector())
    for dx in (0.0,):
        for dz in (0.0, -0.002, -0.004, -0.006, -0.008):
            if dx == 0 and dz == 0:
                continue
            d = Vector((dx, 0, dz))
            main.location = depart + R @ d
            n = dedans()
            if n < meilleur[0] - 2 or (abs(n - meilleur[0]) <= 2 and d.length < meilleur[2].length):
                meilleur = (n, 0.0, d)
    main.location = depart + R @ meilleur[2]
    print(f"[prise] anti-traversée : décalage {meilleur[2].length * 100:.1f} cm, {meilleur[0]} points encore dedans")

# 4 ter. le contact : toute peau qui rentre dans le boîtier est repoussée à sa surface
# (modificateur Shrinkwrap « Outside » : il ne touche qu'aux points qui sont dedans, la peau
# s'aplatit contre la télécommande comme une vraie main qui serre)
corps = max((o for o in bpy.data.objects if o.type == 'MESH' and o.parent == rig), key=lambda o: len(o.data.vertices))
for m in [m for m in corps.modifiers if m.name == "Contact télécommande"]:
    corps.modifiers.remove(m)
if CONTACT:
    m = corps.modifiers.new("Contact télécommande", 'SHRINKWRAP')
    m.target = bpy.data.objects["Télécommande corps"]
    m.wrap_method = 'NEAREST_SURFACEPOINT'
    m.wrap_mode = 'OUTSIDE'
    m.offset = 0.0006
    if "Seulement le bras" in corps.vertex_groups:
        m.vertex_group = "Seulement le bras"

# 5. la caméra regarde un peu sous la télécommande : on voit la main entière, pas seulement le pouce
if CADRER_LA_MAIN:
    cam = bpy.data.objects.get("Yeux")
    if cam:
        cible = T + Vector(CADRAGE)
        cam.rotation_euler = (cible - cam.location).to_track_quat('-Z', 'Y').to_euler()

sc.frame_set(image)
print("[prise] main posée.")
