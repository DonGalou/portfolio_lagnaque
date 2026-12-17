# La Gnaque — une peau plus vraie pour la main qui tient la télécommande (14 décembre)
#
# À lancer dans travail/blender/télécommande-main.blend, APRÈS telecommande_lumiere.py :
# onglet Scripting > Open > ce fichier > Run Script (Alt + P), puis Ctrl + S.
#
# Pourquoi : la « Peau simple » est d'une seule couleur, lisse : ça fait pâte à modeler.
# Ce script fabrique une « Peau détaillée » (sans aucune image, tout est calculé) :
#   - des taches de couleur très douces (la peau n'est jamais unie : un peu plus rouge, un peu
#     plus pâle par endroits) ;
#   - plus rouge sur les bosses (jointures, bouts des doigts) : Blender les trouve tout seul
#     (« Pointiness ») ;
#   - un peu plus sombre et plus rouge dans les creux (entre les doigts, plis de la paume) ;
#   - des pores : un relief très fin qui casse le reflet trop lisse ;
#   - un reflet qui varie (plus gras ici, plus mat là) ;
#   - la lumière qui passe sous la peau (« subsurface ») : rouge dans les zones fines.
# La « Peau simple » reste dans le fichier : pour y revenir, REVENIR = True puis relancer.
# Ne touche ni à la pose, ni à la lumière, ni à la télécommande. Relançable.
# Ne marche bien qu'en Cycles (le rendu de la télécommande est en Cycles).

import bpy

# ---------------------------------------------------------------- réglages
COULEUR = (0.62, 0.36, 0.28)       # la même teinte qu'avant (plus rose : monter le 1er chiffre)
TACHES = 0.55                      # 0 = peau unie ; 0.5 = très marbrée
TAILLE_TACHES = 120                # plus grand = taches plus petites
ROUGEUR_BOSSES = 0.9               # jointures et bouts des doigts plus rouges (0 = non)
OMBRE_CREUX = 0.8                  # creux plus sombres (0 = non)
PORES = 0.5                        # force du relief des pores (0 = lisse)
TAILLE_PORES = 2500
RUGOSITE = 0.48                    # 0 = miroir, 1 = tout mat ; la peau ≈ 0.4-0.55
SOUS_LA_PEAU = 0.6                 # combien la lumière passe sous la peau (0 à 1)
PROFONDEUR = 0.004                 # mètres : jusqu'où elle passe (plus = plus « cire »)

REVENIR = False                    # True = remettre la « Peau simple »

# ---------------------------------------------------------------- c'est parti
corps = bpy.data.objects.get("Human")
if not corps:
    raise RuntimeError("Pas d'objet « Human » : lance ce script dans télécommande-main.blend.")

if REVENIR:
    simple = bpy.data.materials.get("Peau simple")
    if simple:
        corps.data.materials.clear()
        corps.data.materials.append(simple)
    print("[peau] « Peau simple » remise.")

mat = bpy.data.materials.get("Peau détaillée") or bpy.data.materials.new("Peau détaillée")
mat.use_nodes = True
nt = mat.node_tree
nt.nodes.clear()
N, L = nt.nodes, nt.links


def noeud(type_, x, y, **valeurs):
    n = N.new(type_)
    n.location = (x, y)
    for k, v in valeurs.items():
        n.inputs[k].default_value = v
    return n


sortie = noeud("ShaderNodeOutputMaterial", 1400, 0)
p = noeud("ShaderNodeBsdfPrincipled", 1100, 0)
L.new(p.outputs["BSDF"], sortie.inputs["Surface"])

coords = noeud("ShaderNodeTexCoord", -900, 0)

# 1. les taches : un bruit doux qui fait varier la teinte entre plus pâle et plus rouge
taches = noeud("ShaderNodeTexNoise", -650, 300, Scale=TAILLE_TACHES, Detail=4.0, Roughness=0.55)
L.new(coords.outputs["Object"], taches.inputs["Vector"])
rampe_taches = noeud("ShaderNodeValToRGB", -400, 300)
e = rampe_taches.color_ramp.elements
e[0].position, e[0].color = 0.35, (COULEUR[0] * 1.08, COULEUR[1] * 1.05, COULEUR[2] * 1.02, 1)  # plus pâle
e[1].position, e[1].color = 0.65, (COULEUR[0] * 1.02, COULEUR[1] * 0.80, COULEUR[2] * 0.78, 1)  # plus rouge
L.new(taches.outputs["Fac"], rampe_taches.inputs["Fac"])
base = noeud("ShaderNodeMix", -100, 300)
base.data_type = 'RGBA'
base.inputs["Factor"].default_value = TACHES
base.inputs["A"].default_value = (*COULEUR, 1)
L.new(rampe_taches.outputs["Color"], base.inputs["B"])

# 2. rouge sur les bosses (Pointiness : clair sur les arêtes bombées)
geo = noeud("ShaderNodeNewGeometry", -650, 0)
rampe_bosses = noeud("ShaderNodeValToRGB", -400, 0)
e = rampe_bosses.color_ramp.elements
e[0].position, e[0].color = 0.47, (0, 0, 0, 1)
e[1].position, e[1].color = 0.56, (1, 1, 1, 1)
L.new(geo.outputs["Pointiness"], rampe_bosses.inputs["Fac"])
force_bosses = N.new("ShaderNodeMath")
force_bosses.location = (-150, 0)
force_bosses.operation = 'MULTIPLY'
force_bosses.inputs[1].default_value = ROUGEUR_BOSSES
L.new(rampe_bosses.outputs["Color"], force_bosses.inputs[0])
rouge = noeud("ShaderNodeMix", 150, 200)
rouge.data_type = 'RGBA'
rouge.blend_type = 'MIX'
rouge.inputs["B"].default_value = (COULEUR[0] * 1.05, COULEUR[1] * 0.62, COULEUR[2] * 0.62, 1)
L.new(force_bosses.outputs["Value"], rouge.inputs["Factor"])
L.new(base.outputs["Result"], rouge.inputs["A"])

# 3. les creux : un peu plus sombres et rouges (occlusion ambiante, à l'échelle d'un doigt)
ao = noeud("ShaderNodeAmbientOcclusion", -400, -250, Distance=0.012)
ao.only_local = True
inv = N.new("ShaderNodeMath")
inv.location = (-150, -250)
inv.operation = 'SUBTRACT'
inv.inputs[0].default_value = 1.0
L.new(ao.outputs["AO"], inv.inputs[1])
force_creux = N.new("ShaderNodeMath")
force_creux.location = (50, -250)
force_creux.operation = 'MULTIPLY'
force_creux.use_clamp = True
force_creux.inputs[1].default_value = OMBRE_CREUX
L.new(inv.outputs["Value"], force_creux.inputs[0])
creux = noeud("ShaderNodeMix", 400, 100)
creux.data_type = 'RGBA'
creux.inputs["B"].default_value = (COULEUR[0] * 0.55, COULEUR[1] * 0.35, COULEUR[2] * 0.35, 1)
L.new(force_creux.outputs["Value"], creux.inputs["Factor"])
L.new(rouge.outputs["Result"], creux.inputs["A"])
L.new(creux.outputs["Result"], p.inputs["Base Color"])

# 4. le reflet : plus gras ici, plus mat là
rug = noeud("ShaderNodeMapRange", 600, -150, **{"To Min": RUGOSITE - 0.08, "To Max": RUGOSITE + 0.08})
L.new(taches.outputs["Fac"], rug.inputs["Value"])
L.new(rug.outputs["Result"], p.inputs["Roughness"])

# 5. les pores : un relief très fin
pores = noeud("ShaderNodeTexNoise", -400, -500, Scale=TAILLE_PORES, Detail=2.0, Roughness=0.6)
L.new(coords.outputs["Object"], pores.inputs["Vector"])
relief = noeud("ShaderNodeBump", 800, -400, Strength=PORES, Distance=0.0004)
L.new(pores.outputs["Fac"], relief.inputs["Height"])
L.new(relief.outputs["Normal"], p.inputs["Normal"])

# 6. sous la peau
p.inputs["Subsurface Weight"].default_value = SOUS_LA_PEAU
p.inputs["Subsurface Radius"].default_value = (1.0, 0.35, 0.18)
p.inputs["Subsurface Scale"].default_value = PROFONDEUR
p.inputs["Sheen Weight"].default_value = 0.15     # le léger duvet sur les bords
p.inputs["Sheen Roughness"].default_value = 0.4

if not REVENIR:
    corps.data.materials.clear()
    corps.data.materials.append(mat)
    print("[peau] « Peau détaillée » posée : regarde en vue caméra (Rendered), puis Ctrl + S et F12.")
