"""
Le roi infini · les personnages, modélisés dans Blender (première étape : les dessins).

Cinq poupées élégantes tirées des pièces d'échecs, toutes en noir et blanc :
  roi (le joueur, blanc), pion (noir), cavalier, fou, tour.
Chacune porte la forme de sa pièce en coiffure : boule du pion, mitre du fou, créneaux de la tour,
tête de cheval du cavalier, croix du roi. Le rendu est « coloriage » : aplats à trois tons et contour noir.
Les seules couleurs sont celles des yeux, qui prennent la couleur de l'attaque de la pièce.

Lancer (sans fenêtre) :
  blender -b --factory-startup --python tools/blender/personnages/poupees.py -- sortie_dossier [roi pion cavalier fou tour]
"""
import sys, math
import bpy, bmesh
from mathutils import Vector

PI = math.pi
V = Vector

# ------------------------------------------------------------------ matières « coloriage »

_cache = {}

def toon(name, color, outline=False):
    """Une matière à trois tons (ombre, demi-teinte, lumière), sans dégradé : l'effet aplat d'un dessin."""
    k = (name, tuple(color), outline)
    if k in _cache: return _cache[k]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    if outline:
        em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.01, 0.01, 0.012, 1)
        nt.links.new(em.outputs[0], out.inputs[0])
        m.use_backface_culling = True
        _cache[k] = m
        return m
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "CONSTANT"
    r, g, b = color[:3]
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (r * 0.32, g * 0.32, b * 0.34, 1)
    ramp.color_ramp.elements[1].position = 0.22; ramp.color_ramp.elements[1].color = (r * 0.72, g * 0.72, b * 0.74, 1)
    e = ramp.color_ramp.elements.new(0.5); e.color = (min(1, r * 1.0), min(1, g * 1.0), min(1, b * 1.02), 1)
    nt.links.new(diff.outputs[0], s2r.inputs[0])
    nt.links.new(s2r.outputs[0], ramp.inputs[0])
    nt.links.new(ramp.outputs[0], out.inputs[0])
    _cache[k] = m
    return m

def glow(color, strength=6.0):
    k = ("glow", tuple(color), strength)
    if k in _cache: return _cache[k]
    m = bpy.data.materials.new("glow")
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1); em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs[0])
    _cache[k] = m
    return m

WHITE = (0.94, 0.93, 0.9)
BLACK = (0.045, 0.045, 0.055)
GREY = (0.52, 0.52, 0.55)
SILVER = (0.78, 0.79, 0.82)

# ------------------------------------------------------------------ outils de modélisation

COLL = None

def finish(me, name, mat, loc=(0, 0, 0), smooth=True, subsurf=1, outline=0.006, rot=None, scale=None, parent=None):
    ob = bpy.data.objects.new(name, me)
    COLL.objects.link(ob)
    ob.location = loc
    if rot: ob.rotation_euler = rot
    if scale: ob.scale = scale
    if smooth:
        me.polygons.foreach_set("use_smooth", [True] * len(me.polygons))
    me.materials.append(mat)
    if outline:
        me.materials.append(toon("outline", BLACK, outline=True))
    if subsurf:
        m = ob.modifiers.new("sub", "SUBSURF"); m.levels = subsurf; m.render_levels = subsurf
    if outline:
        s = ob.modifiers.new("contour", "SOLIDIFY")
        s.thickness = outline; s.offset = 1; s.use_flip_normals = True; s.material_offset = 1
        s.use_rim = False
    if parent: ob.parent = parent
    return ob

def mesh_from(verts, faces, name="m"):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    return me

def lathe(prof, seg=40):
    """Un solide de révolution autour de l'axe Z. prof = [(rayon, z), ...] du bas vers le haut."""
    verts, faces = [], []
    n = len(prof)
    for r, z in prof:
        for k in range(seg):
            a = 2 * PI * k / seg
            verts.append((math.cos(a) * r, math.sin(a) * r, z))
    for i in range(n - 1):
        for k in range(seg):
            a = i * seg + k; b = i * seg + (k + 1) % seg
            faces.append((a, b, b + seg, a + seg))
    for idx, (r, z) in ((0, prof[0]), (n - 1, prof[-1])):          # fermer les deux bouts
        c = len(verts); verts.append((0, 0, z))
        for k in range(seg):
            a = idx * seg + k; b = idx * seg + (k + 1) % seg
            faces.append((c, b, a) if idx == 0 else (c, a, b))
    return mesh_from(verts, faces, "lathe")

def tube(pts, radii, sides=12, squash=(1, 1)):
    """Un tuyau qui suit une ligne brisée, de rayon variable (membres, mèches...)."""
    verts, faces = [], []
    n = len(pts)
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)]).normalized()
        ref = V((0, 1, 0)) if abs(t.y) < 0.9 else V((1, 0, 0))
        u = t.cross(ref).normalized(); v = t.cross(u).normalized()
        for k in range(sides):
            a = 2 * PI * k / sides
            verts.append(p + (u * math.cos(a) * squash[0] + v * math.sin(a) * squash[1]) * radii[i])
    for i in range(n - 1):
        for k in range(sides):
            a = i * sides + k; b = i * sides + (k + 1) % sides
            faces.append((a, b, b + sides, a + sides))
    for idx, p in ((0, pts[0]), (n - 1, pts[-1])):
        c = len(verts); verts.append(tuple(p))
        for k in range(sides):
            a = idx * sides + k; b = idx * sides + (k + 1) % sides
            faces.append((c, b, a) if idx == 0 else (c, a, b))
    return mesh_from(verts, faces, "tube")

def sphere(r=1.0, seg=32, rings=16):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=rings, radius=r)
    me = bpy.data.meshes.new("sph"); bm.to_mesh(me); bm.free()
    return me

def box(x, y, z):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co.x *= x; v.co.y *= y; v.co.z *= z
    me = bpy.data.meshes.new("box"); bm.to_mesh(me); bm.free()
    return me

def cone(r1, r2, h, seg=20):
    return lathe([(r1, 0), (r1, 0.0001), (r2, h)], seg)

def ribbon(pts, widths):
    """Une mèche plate (ruban) : sert aux cheveux."""
    verts, faces = [], []
    n = len(pts)
    for i, p in enumerate(pts):
        w = widths[i]
        verts.append(p + V((w, 0, 0))); verts.append(p - V((w, 0, 0)))
    for i in range(n - 1):
        a = 2 * i
        faces.append((a, a + 1, a + 3, a + 2))
    return mesh_from(verts, faces, "ribbon")

def smooth_path(ctrl, per=6):
    """Courbe lisse (Catmull-Rom) passant par des points de contrôle."""
    out = []
    P = [ctrl[0]] + ctrl + [ctrl[-1]]
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for s in range(per):
            t = s / per
            out.append(0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(ctrl[-1])
    return out

# ------------------------------------------------------------------ la poupée (corps commun)

def doll(opt):
    """
    Construit une poupée debout, de face (regarde vers -Y). Hauteur du corps : ~1.4.
    opt : face ('white'|'black'), hair (matière), cloth, skirt, bodice, sleeve, boots, eye (couleur d'attaque),
          robe (jupe longue), hairlen, pieces (fonction qui ajoute la coiffure et les accessoires).
    """
    W, B = toon("blanc", WHITE), toon("noir", BLACK)
    face_m = W if opt.get("face", "white") == "white" else B
    cloth = opt.get("cloth", W); skirt = opt.get("skirt", B); bodice = opt.get("bodice", W)
    sleeve = opt.get("sleeve", B); boots = opt.get("boots", B); hairm = opt.get("hair", B)
    glove = opt.get("glove", face_m)
    z_head = 1.2

    # --- jambes : de hautes bottes brillantes, plateforme épaisse
    for s in (-1, 1):
        pts = [V((s * 0.052, 0.0, 0.80)), V((s * 0.055, 0.005, 0.50)), V((s * 0.05, 0.0, 0.2)), V((s * 0.048, 0.0, 0.08))]
        finish(tube(pts, [0.052, 0.045, 0.036, 0.034], 14), f"botte{s}", boots, subsurf=1)
        finish(box(0.1, 0.19, 0.06), f"semelle{s}", boots, loc=(s * 0.05, -0.03, 0.035), subsurf=1, outline=0.006)
        finish(box(0.104, 0.195, 0.012), f"liseré{s}", toon("liseré", WHITE if boots is B else BLACK), loc=(s * 0.05, -0.03, 0.068), subsurf=0, outline=0)

    # --- jupe (ou robe) : une corolle qui s'évase vers le bas (le plus large est l'ourlet)
    if opt.get("robe"):
        prof = [(0.0, 0.0), (0.36, 0.0), (0.35, 0.05), (0.29, 0.3), (0.19, 0.55), (0.11, 0.76), (0.09, 0.82), (0.0, 0.82)]
        finish(lathe(prof, 48), "robe", skirt, subsurf=1, outline=0.007)
        for i in range(8):
            a = 2 * PI * i / 8
            finish(sphere(0.022), f"losange{i}", W if skirt is B else B, loc=(math.cos(a) * 0.345, math.sin(a) * 0.345, 0.11), scale=(0.9, 0.3, 2.0), rot=(0, 0, a + PI / 2), subsurf=0, outline=0)
    else:
        prof = [(0.0, 0.58), (0.25, 0.58), (0.245, 0.62), (0.2, 0.7), (0.14, 0.78), (0.1, 0.82), (0.0, 0.82)]
        finish(lathe(prof, 48), "jupe", skirt, subsurf=1, outline=0.007)
        # frise de losanges à l'ourlet (le motif du dessin d'inspiration, refait à ma façon)
        for i in range(10):
            a = 2 * PI * i / 10
            finish(sphere(0.026), f"losange{i}", W if skirt is B else B, loc=(math.cos(a) * 0.248, math.sin(a) * 0.248, 0.612), scale=(0.7, 0.28, 1.4), rot=(0, 0, a + PI / 2), subsurf=0, outline=0)

    # --- buste : corsage à la taille fine, épaules étroites
    prof = [(0.0, 0.8), (0.075, 0.8), (0.085, 0.86), (0.095, 0.94), (0.098, 1.0), (0.08, 1.05), (0.045, 1.09), (0.0, 1.09)]
    finish(lathe(prof, 36), "corsage", bodice, subsurf=1, outline=0.006, scale=(1.35, 0.95, 1.1))
    finish(lathe([(0.09, 0.775), (0.108, 0.78), (0.108, 0.84), (0.09, 0.84)], 36), "ceinture", toon("ceinture", BLACK), subsurf=0, outline=0.004, scale=(1.3, 0.95, 1))
    finish(sphere(0.022), "pendentif", toon("or", GREY), loc=(0, -0.085, 1.0), subsurf=1, outline=0.004)
    finish(tube([V((0, 0, 1.075)), V((0, 0, 1.13))], [0.03, 0.027], 12), "cou", face_m, subsurf=1, outline=0.005)
    finish(lathe([(0.07, 1.075), (0.085, 1.09), (0.07, 1.105)], 28), "col", B, subsurf=0, outline=0.004)

    # --- bras : manches bouffantes, gants longs
    for s in (-1, 1):
        sh = V((s * 0.115, 0.0, 1.03))
        finish(sphere(0.062), f"epaule{s}", sleeve, loc=tuple(sh), scale=(1.05, 0.95, 0.9), subsurf=1, outline=0.006)
        arm = opt.get("arm", {}).get(s, [V((s * 0.13, 0, 1.0)), V((s * 0.15, -0.03, 0.82)), V((s * 0.14, -0.07, 0.66)), V((s * 0.13, -0.09, 0.56))])
        finish(tube(arm, [0.026, 0.024, 0.02, 0.018], 12), f"bras{s}", glove, subsurf=1, outline=0.005)
        finish(sphere(0.03), f"main{s}", glove, loc=tuple(arm[-1] + V((0, 0, -0.01))), subsurf=1, outline=0.005)
        finish(lathe([(0.026, 0.0), (0.036, 0.0), (0.036, 0.05), (0.028, 0.05)], 20), f"manchette{s}", sleeve, loc=tuple(arm[-1] + V((0, 0, 0.06))), subsurf=0, outline=0.004)
    opt["hands"] = {s: (V((s * 0.13, -0.09, 0.56))) for s in (-1, 1)}

    # --- tête : masque de porcelaine, pointes d'oreilles, grands yeux, trois points au front
    head = finish(sphere(0.15), "tete", face_m, loc=(0, 0, z_head + 0.03), scale=(0.95, 0.96, 1.03), subsurf=1, outline=0.007)
    dot = toon("point", BLACK if face_m is W else WHITE)
    for x, z in ((0, 0.108), (-0.034, 0.078), (0.034, 0.078)):
        finish(sphere(0.011), "point", dot, loc=(x, -0.124 + abs(x) * 0.7, z_head + z), scale=(1, 0.5, 1), subsurf=0, outline=0)
    for s in (-1, 1):
        finish(sphere(0.028), f"oeil{s}", glow(opt["eye"], 2.2), loc=(s * 0.048, -0.118, z_head + 0.018), scale=(1, 0.35, 1.45), subsurf=1, outline=0.003)
        finish(sphere(0.011), f"pupille{s}", toon("pupille", BLACK), loc=(s * 0.048, -0.133, z_head + 0.012), scale=(0.9, 0.25, 1.4), subsurf=0, outline=0)
        finish(tube([V((s * 0.075, -0.11, z_head + 0.052)), V((s * 0.04, -0.128, z_head + 0.055))], [0.004, 0.003], 6), f"cil{s}", toon("cil", BLACK), subsurf=0, outline=0)
        finish(cone(0.032, 0.002, 0.11, 16), f"oreille{s}", face_m, loc=(s * 0.12, 0, z_head + 0.012), rot=(0, s * PI / 2 * 0.78, 0), subsurf=1, outline=0.005)
        finish(sphere(0.016), f"boucle{s}", toon("boucle", GREY), loc=(s * 0.125, -0.005, z_head - 0.06), subsurf=0, outline=0.003)
    finish(sphere(0.014), "bouche", toon("bouche", BLACK if face_m is W else WHITE), loc=(0, -0.122, z_head - 0.06), scale=(1.5, 0.4, 0.55), subsurf=0, outline=0)

    # --- cheveux : une longue chute dans le dos, des mèches de chaque côté du visage
    hl = opt.get("hairlen", 0.95)
    for i in range(9):
        sx = (i - 4) / 4.0
        top = V((sx * 0.1, 0.07, z_head + 0.11 - abs(sx) * 0.04))
        ctrl = [top, V((sx * 0.13, 0.13, z_head + 0.02)), V((sx * 0.15 + 0.01, 0.15, z_head - 0.22)),
                V((sx * 0.16 - 0.015, 0.17, z_head - 0.2 - hl * 0.45)), V((sx * 0.14 + 0.03, 0.15, z_head - 0.15 - hl))]
        path = smooth_path(ctrl, 5)
        ws = [0.05 * (1 - 0.8 * k / len(path)) for k in range(len(path))]
        finish(ribbon(path, ws), f"meche{i}", hairm, subsurf=1, outline=0.004)
    for s in (-1, 1):
        ctrl = [V((s * 0.11, -0.04, z_head + 0.07)), V((s * 0.15, -0.06, z_head - 0.05)), V((s * 0.17, -0.07, z_head - 0.3)), V((s * 0.15, -0.08, z_head - 0.62))]
        path = smooth_path(ctrl, 5)
        finish(ribbon(path, [0.03 * (1 - 0.85 * k / len(path)) for k in range(len(path))]), f"meche_av{s}", hairm, subsurf=1, outline=0.004)
    finish(sphere(0.133), "calotte", hairm, loc=(0, 0.012, z_head + 0.012), scale=(0.97, 0.98, 1.0), subsurf=1, outline=0.006)
    # frange
    finish(sphere(0.134), "frange", hairm, loc=(0, -0.012, z_head + 0.075), scale=(0.98, 0.9, 0.62), subsurf=1, outline=0.005)

    if opt.get("pieces"): opt["pieces"](opt, z_head)
    return opt

# ------------------------------------------------------------------ les cinq personnages

def piece_pion(opt, zh):
    m = opt["bun"]
    finish(lathe([(0.0, 0.0), (0.09, 0.0), (0.1, 0.018), (0.07, 0.05), (0.0, 0.05)], 36), "col_pion", toon("or", GREY), loc=(0, 0.01, zh + 0.17), subsurf=1, outline=0.005)
    finish(sphere(0.13), "boule", m, loc=(0, 0.01, zh + 0.34), subsurf=1, outline=0.008)
    finish(sphere(0.035), "reflet", toon("reflet", WHITE), loc=(-0.06, -0.06, zh + 0.38), scale=(1, 0.4, 1), subsurf=0, outline=0)
    # lance
    spear(opt, toon("bois", GREY))

def spear(opt, shaft):
    h = opt["hands"][1] + V((0, 0, 0.02))
    finish(tube([h + V((0.0, 0.0, -0.62)), h + V((0.0, 0.0, 0.9))], [0.012, 0.011], 8), "hampe", shaft, subsurf=0, outline=0.004)
    finish(cone(0.03, 0.002, 0.16, 12), "fer", toon("fer", SILVER), loc=tuple(h + V((0, 0, 0.9))), subsurf=0, outline=0.004)
    finish(box(0.1, 0.012, 0.014), "garde", toon("fer", SILVER), loc=tuple(h + V((0, 0, 0.88))), subsurf=0, outline=0.003)
    fl = [h + V((0.0, 0.0, 0.72 - k * 0.0)) for k in range(1)]

def piece_fou(opt, zh):
    # La mitre : un ovoïde fendu sur le devant, comme la tête du fou aux échecs
    prof = [(0.0, 0.0), (0.12, 0.0), (0.145, 0.05), (0.135, 0.13), (0.1, 0.23), (0.05, 0.31), (0.0, 0.34)]
    finish(lathe(prof, 40), "mitre", toon("mitre", WHITE), loc=(0, 0.005, zh + 0.12), subsurf=1, outline=0.008)
    fente = [V((0.02, -0.15, zh + 0.19)), V((0.0, -0.145, zh + 0.3)), V((-0.04, -0.12, zh + 0.4))]
    finish(tube(fente, [0.012, 0.016, 0.008], 6), "fente", toon("fente", BLACK), subsurf=1, outline=0)
    finish(sphere(0.03), "bouton", toon("or", GREY), loc=(0, 0.005, zh + 0.485), subsurf=1, outline=0.004)
    finish(lathe([(0.13, 0.0), (0.15, 0.0), (0.15, 0.025), (0.13, 0.025)], 36), "bandeau", toon("bandeau", BLACK), loc=(0, 0.005, zh + 0.15), subsurf=0, outline=0.004)
    # bâton à la sphère
    h = opt["hands"][1] + V((0, 0, 0.02))
    finish(tube([h + V((0, 0, -0.62)), h + V((0, 0, 0.85))], [0.013, 0.012], 8), "baton", toon("bois", BLACK), subsurf=0, outline=0.004)
    finish(sphere(0.06), "orbe", toon("orbe", WHITE), loc=tuple(h + V((0, 0, 0.93))), subsurf=1, outline=0.006)
    finish(tube(smooth_path([h + V((0.04, 0, 0.82)), h + V((0.06, 0, 0.95)), h + V((0.02, 0, 1.03))], 5), [0.008] * 16, 6), "griffe", toon("or", GREY), subsurf=0, outline=0.003)

def piece_tour(opt, zh):
    # La couronne de créneaux : une petite tour sur la tête
    finish(lathe([(0.0, 0.0), (0.135, 0.0), (0.15, 0.04), (0.14, 0.17), (0.0, 0.17)], 28), "tour", toon("pierre", WHITE), loc=(0, 0.005, zh + 0.14), subsurf=0, outline=0.008)
    for i in range(7):
        a = 2 * PI * i / 7
        finish(box(0.06, 0.05, 0.07), f"creneau{i}", toon("pierre", WHITE), loc=(math.cos(a) * 0.125, 0.005 + math.sin(a) * 0.125, zh + 0.345), rot=(0, 0, a), subsurf=0, outline=0.005)
    finish(box(0.035, 0.012, 0.085), "porte", toon("porte", BLACK), loc=(0, -0.148, zh + 0.22), subsurf=0, outline=0)
    # briques sur la jupe + épaulières crénelées
    for s in (-1, 1):
        for k in range(3):
            finish(box(0.05, 0.05, 0.04), f"merlon{s}{k}", toon("pierre", WHITE), loc=(s * (0.115 + (k - 1) * 0.035), 0, 1.115 + (0.012 if k % 2 == 0 else 0.0)), subsurf=0, outline=0.004)
    # canon à l'épaule
    h = opt["hands"][1]
    finish(tube([V((0.13, 0.12, 0.98)), V((0.13, -0.3, 1.1))], [0.06, 0.05], 16), "canon", toon("canon", BLACK), subsurf=1, outline=0.006)
    finish(lathe([(0.05, 0.0), (0.07, 0.0), (0.07, 0.03), (0.05, 0.03)], 20), "bague", toon("bague", WHITE), loc=(0.13, -0.28, 1.095), rot=(PI / 2 + 0.2, 0, 0), subsurf=0, outline=0.004)

def piece_cavalier(opt, zh):
    # La tête de cheval en coiffure : un profil extrudé, sur un chignon rond
    finish(sphere(0.12), "chignon", toon("chignon", WHITE), loc=(0, 0.02, zh + 0.19), subsurf=1, outline=0.007)
    sil = [(-0.08, 0.0), (0.09, 0.0), (0.11, 0.1), (0.06, 0.19), (0.16, 0.24), (0.17, 0.33), (0.02, 0.45), (-0.04, 0.44), (-0.1, 0.32), (-0.12, 0.15)]
    bm = bmesh.new()
    vs = [bm.verts.new((x, 0, z)) for x, z in sil]
    f = bm.faces.new(vs)
    r = bmesh.ops.extrude_face_region(bm, geom=[f])
    verts = [v for v in r["geom"] if isinstance(v, bmesh.types.BMVert)]
    for v in verts: v.co.y += 0.075
    for v in bm.verts: v.co.y -= 0.0375
    me = bpy.data.meshes.new("cheval"); bm.to_mesh(me); bm.free()
    ob = finish(me, "tete_cheval", toon("cheval", BLACK), loc=(0, 0.02, zh + 0.25), rot=(0, 0, -PI / 2), subsurf=0, outline=0.007)
    b = ob.modifiers.new("bev", "BEVEL"); b.width = 0.012; b.segments = 3
    s = ob.modifiers.new("sub", "SUBSURF"); s.levels = 1; s.render_levels = 1
    ob.modifiers.move(len(ob.modifiers) - 1, 1)
    for sgn in (-1, 1):
        finish(cone(0.02, 0.002, 0.06, 10), f"oreille_cheval{sgn}", toon("cheval", BLACK), loc=(sgn * 0.035, 0.0, zh + 0.64), subsurf=0, outline=0.003)
    # cape sur une épaule et épée
    cape = [V((0.0, 0.1, 1.08)), V((0.04, 0.13, 0.8)), V((0.0, 0.16, 0.5)), V((-0.05, 0.14, 0.3))]
    finish(ribbon(smooth_path(cape, 6), [0.16, 0.18, 0.22, 0.2] * 6), "cape", toon("cape", BLACK), subsurf=1, outline=0.005)
    h = opt["hands"][1] + V((0, 0, 0.0))
    finish(tube([h + V((0, 0, -0.07)), h + V((0, 0, 0.03))], [0.012, 0.012], 8), "poignee", toon("cuir", BLACK), subsurf=0, outline=0.003)
    finish(box(0.16, 0.02, 0.025), "garde", toon("fer", SILVER), loc=tuple(h + V((0, 0, 0.04))), subsurf=0, outline=0.004)
    finish(tube([h + V((0, 0, 0.05)), h + V((0, 0, 0.95))], [0.022, 0.012], 4, squash=(1, 0.28)), "lame", toon("fer", SILVER), subsurf=0, outline=0.004)

def piece_roi(opt, zh):
    n = 9
    finish(lathe([(0.0, 0.0), (0.13, 0.0), (0.135, 0.06), (0.12, 0.08), (0.0, 0.08)], 36), "diademe", toon("or", GREY), loc=(0, 0.005, zh + 0.12), subsurf=0, outline=0.005)
    for i in range(n):
        a = 2 * PI * i / n
        finish(cone(0.022, 0.002, 0.12, 8), f"pointe{i}", toon("or", GREY), loc=(math.cos(a) * 0.125, 0.005 + math.sin(a) * 0.125, zh + 0.19), subsurf=0, outline=0.004)
        finish(sphere(0.013), f"perle{i}", toon("perle", WHITE), loc=(math.cos(a) * 0.125, 0.005 + math.sin(a) * 0.125, zh + 0.315), subsurf=0, outline=0.002)
    finish(box(0.034, 0.034, 0.2), "croix_v", toon("or", GREY), loc=(0, 0.005, zh + 0.34), subsurf=0, outline=0.005)
    finish(box(0.13, 0.034, 0.034), "croix_h", toon("or", GREY), loc=(0, 0.005, zh + 0.38), subsurf=0, outline=0.005)
    # longue cape
    cape = [V((0.0, 0.1, 1.08)), V((0.0, 0.2, 0.8)), V((0.0, 0.26, 0.45)), V((0.0, 0.3, 0.1))]
    finish(ribbon(smooth_path(cape, 7), [0.15, 0.2, 0.28, 0.34] * 7), "cape", toon("cape", WHITE), subsurf=1, outline=0.006)
    # épée tenue pointe en bas devant lui
    h = opt["hands"][1]
    finish(tube([h + V((0, 0, 0.05)), h + V((0, 0, -0.75))], [0.02, 0.012], 4, squash=(1, 0.28)), "lame", toon("lame", SILVER), subsurf=0, outline=0.004)
    finish(box(0.15, 0.02, 0.025), "garde", toon("or", GREY), loc=tuple(h + V((0, 0, 0.07))), subsurf=0, outline=0.004)
    finish(tube([h + V((0, 0, 0.08)), h + V((0, 0, 0.18))], [0.012, 0.012], 8), "poignee", toon("cuir", BLACK), subsurf=0, outline=0.003)

CHARS = {
    # eye = couleur de l'attaque de la pièce (la seule couleur du personnage)
    "roi":      lambda: dict(face="white", hair=toon("blanc", WHITE), skirt=toon("blanc", WHITE), bodice=toon("blanc", WHITE), sleeve=toon("blanc", WHITE), boots=toon("blanc", WHITE), glove=toon("blanc", WHITE), eye=(0.75, 0.9, 1.0), hairlen=1.0, pieces=piece_roi),
    "pion":     lambda: dict(face="black", hair=toon("blanc", WHITE), skirt=toon("blanc", WHITE), bodice=toon("noir", BLACK), sleeve=toon("blanc", WHITE), boots=toon("blanc", WHITE), glove=toon("noir", BLACK), eye=(1.0, 0.85, 0.45), bun=toon("blanc", WHITE), hairlen=0.55, pieces=piece_pion),
    "cavalier": lambda: dict(face="white", hair=toon("gris", GREY), skirt=toon("noir", BLACK), bodice=toon("blanc", WHITE), sleeve=toon("noir", BLACK), boots=toon("noir", BLACK), eye=(0.7, 0.85, 1.0), hairlen=0.8, pieces=piece_cavalier),
    "fou":      lambda: dict(face="white", hair=toon("noir", BLACK), skirt=toon("noir", BLACK), bodice=toon("blanc", WHITE), sleeve=toon("blanc", WHITE), boots=toon("noir", BLACK), eye=(1.0, 0.45, 0.1), robe=True, hairlen=1.1, pieces=piece_fou),
    "tour":     lambda: dict(face="black", hair=toon("noir", BLACK), skirt=toon("blanc", WHITE), bodice=toon("noir", BLACK), sleeve=toon("blanc", WHITE), boots=toon("noir", BLACK), eye=(0.15, 0.9, 1.0), hairlen=0.7, pieces=piece_tour),
}

# ------------------------------------------------------------------ rendu

def setup_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    try: sc.render.engine = "BLENDER_EEVEE"
    except TypeError: sc.render.engine = "BLENDER_EEVEE_NEXT"
    sc.render.resolution_x, sc.render.resolution_y = 900, 1300
    sc.render.film_transparent = False
    sc.view_settings.view_transform = "Standard"
    w = bpy.data.worlds.new("w"); sc.world = w; w.use_nodes = True
    bg = w.node_tree.nodes["Background"]; bg.inputs[0].default_value = (0.02, 0.02, 0.024, 1); bg.inputs[1].default_value = 1.0
    cam = bpy.data.cameras.new("cam"); cam.lens = 58
    co = bpy.data.objects.new("cam", cam); sc.collection.objects.link(co); sc.camera = co
    for name, loc, energy in (("key", (-2.5, -3.2, 3.2), 14.0), ("rim", (3, 3, 2.5), 5.0)):
        l = bpy.data.lights.new(name, "SUN"); l.energy = energy
        lo = bpy.data.objects.new(name, l); sc.collection.objects.link(lo)
        lo.location = loc
        d = (V((0, 0, 0.8)) - V(loc)); lo.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    # le sol : un disque sombre qui reçoit l'ombre
    bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, radius=2.2, segments=64)
    me = bpy.data.meshes.new("sol"); bm.to_mesh(me); bm.free()
    sol = bpy.data.objects.new("sol", me); sc.collection.objects.link(sol)
    sol.data.materials.append(toon("sol", (0.07, 0.07, 0.08)))
    return sc, co

def render(name, outdir, sc, cam, azimuth):
    d = 3.9
    a = math.radians(azimuth)
    cam.location = (math.sin(a) * d, -math.cos(a) * d, 0.85)
    tgt = V((0, 0, 0.8))
    cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
    sc.render.filepath = f"{outdir}/{name}_{int(azimuth)}.png"
    bpy.ops.render.render(write_still=True)

def main():
    global COLL
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    outdir = args[0] if args else "."
    which = args[1:] or list(CHARS)
    sc, cam = setup_scene()
    for name in which:
        COLL = bpy.data.collections.new(name); sc.collection.children.link(COLL)
        doll(CHARS[name]())
        for az in (0, 38):
            render(name, outdir, sc, cam, az)
        COLL.hide_render = True
        for o in COLL.objects: o.hide_render = True

main()
