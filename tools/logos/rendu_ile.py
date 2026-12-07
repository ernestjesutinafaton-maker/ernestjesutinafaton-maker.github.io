"""Rendu du logo « Le Monde d'Ernest » : l'île 3D (tools/blender/out/ile.blend), fond transparent.

    blender -b tools/blender/out/ile.blend --python tools/logos/rendu_ile.py -- sortie.png [echantillons] [taille]
"""
import math, sys
import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1:]
sortie = args[0]
samples = int(args[1]) if len(args) > 1 else 64
taille = int(args[2]) if len(args) > 2 else 900

sc = bpy.context.scene
objs = [o for o in sc.objects if o.type == "MESH" and not o.hide_render]
pts = [o.matrix_world @ Vector(c) for o in objs for c in o.bound_box]
mn = Vector((min(p.x for p in pts), min(p.y for p in pts), min(p.z for p in pts)))
mx = Vector((max(p.x for p in pts), max(p.y for p in pts), max(p.z for p in pts)))
centre = (mn + mx) / 2
rayon = (mx - mn).length / 2
print("ILE", tuple(round(v, 1) for v in mn), tuple(round(v, 1) for v in mx), "objets", len(objs))

cam = sc.camera or bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
if cam.name not in sc.objects:
    sc.collection.objects.link(cam)
sc.camera = cam
cam.data.lens = 60
centre = Vector((0, 0, -30))                      # l'île seule (sans la mer de nuages ni les îlots lointains)
d = 560
cam.location = centre + Vector((-.5, -1.0, .95)).normalized() * d
cam.rotation_euler = (centre - cam.location).to_track_quat("-Z", "Y").to_euler()

sc.render.engine = "CYCLES"
sc.cycles.samples = samples
sc.cycles.use_denoising = True
try:
    prefs = bpy.context.preferences.addons["cycles"].preferences
    prefs.compute_device_type = "OPTIX"
    prefs.get_devices()
    for dv in prefs.devices:
        dv.use = True
    sc.cycles.device = "GPU"
except Exception as e:
    print("GPU indisponible :", e)
sc.render.film_transparent = True
sc.view_settings.exposure = 1.3
sc.render.resolution_x = sc.render.resolution_y = taille
sc.render.image_settings.file_format = "PNG"
sc.render.image_settings.color_mode = "RGBA"
sc.render.filepath = sortie
bpy.ops.render.render(write_still=True)
print("RENDU", sortie)
