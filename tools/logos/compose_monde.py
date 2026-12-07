"""Logo « Le Monde d'Ernest » : le rendu 3D de l'île posé sur un ciel de crépuscule, avec halo et lueur.

    python tools/logos/compose_monde.py ile.png sortie.png
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src, out = sys.argv[1], sys.argv[2]
S = 640
yy, xx = np.mgrid[0:S, 0:S].astype("float32") / S

# ciel : nuit violette qui monte vers un horizon rose et or
stops = [(0, (14, 8, 52)), (.42, (74, 28, 150)), (.72, (214, 70, 160)), (1, (253, 186, 116))]
sky = np.zeros((S, S, 3), "float32")
for (a, ca), (b, cb) in zip(stops, stops[1:]):
    m = (yy >= a) & (yy <= b)
    t = ((yy - a) / (b - a))[..., None]
    sky = np.where(m[..., None], np.array(ca) * (1 - t) + np.array(cb) * t, sky)
# halo chaud derrière l'île
d = np.hypot(xx - .5, yy - .5) / .55
sky += np.clip(1 - d, 0, 1)[..., None] ** 2 * np.array([255, 190, 120]) * .55
base = Image.fromarray(np.clip(sky, 0, 255).astype("uint8")).convert("RGBA")

# étoiles
rng = np.random.default_rng(7)
dr = ImageDraw.Draw(base)
for _ in range(46):
    x, y = rng.uniform(0, S), rng.uniform(0, S * .5)
    r = rng.uniform(.8, 2.2)
    dr.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, int(rng.uniform(120, 255))))

# l'île : rognée autour de la ville, mise à l'échelle, éclaircie et réchauffée
im = Image.open(src).convert("RGBA").crop((130, 150, 870, 770))
w = int(S * .84); h = int(im.height * w / im.width)
im = im.resize((w, h), Image.LANCZOS)
a = np.asarray(im, "float32")
rgb = a[..., :3] / 255
rgb = np.clip(rgb ** .82 * 1.12, 0, 1) * np.array([1.06, 1.0, .94])        # lumière plus vive, légèrement dorée
im = Image.fromarray(np.dstack([np.clip(rgb, 0, 1) * 255, a[..., 3]]).astype("uint8"), "RGBA")
px, py = (S - w) // 2, int(S * .45 - h / 2)

# ombre portée / lueur sous l'île
under = Image.new("RGBA", (S, S), (0, 0, 0, 0))
under.paste(im, (px, py), im)
alpha = under.split()[3]
glow = Image.new("RGBA", (S, S), (255, 170, 110, 0)); glow.putalpha(alpha.filter(ImageFilter.GaussianBlur(26)).point(lambda v: int(v * .55)))
base = Image.alpha_composite(base, glow)
cold = Image.new("RGBA", (S, S), (120, 220, 255, 0)); cold.putalpha(alpha.filter(ImageFilter.GaussianBlur(9)).point(lambda v: int(v * .35)))
base = Image.alpha_composite(base, cold)
base = Image.alpha_composite(base, under)

# nuages : doux, rosés, devant la base de l'île
cl = Image.new("RGBA", (S, S), (0, 0, 0, 0)); cd = ImageDraw.Draw(cl)
for cx, cy, rx, ry, al in ((.08, .84, .22, .045, 120), (.38, .90, .28, .04, 130), (.78, .85, .26, .045, 125), (.97, .92, .2, .04, 120), (.2, .7, .15, .03, 70)):
    cd.ellipse((cx * S - rx * S, cy * S - ry * S, cx * S + rx * S, cy * S + ry * S), fill=(255, 226, 236, al))
base = Image.alpha_composite(base, cl.filter(ImageFilter.GaussianBlur(20)))

# bloom général
arr = np.asarray(base.convert("RGB"), "float32")
bright = np.clip((arr - 190) / 65, 0, 1) * arr
bl = np.asarray(Image.fromarray(bright.astype("uint8")).filter(ImageFilter.GaussianBlur(14)), "float32")
arr = np.clip(arr + bl * .8, 0, 255)
# vignette douce
v = np.clip(1 - (np.hypot(xx - .5, yy - .5) - .38) * 1.1, .55, 1)[..., None]
arr = arr * v
res = Image.fromarray(arr.astype("uint8")).convert("RGBA")

# coins arrondis + filet clair
mask = Image.new("L", (S, S), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * .233), fill=255)
res.putalpha(mask)
rim = Image.new("RGBA", (S, S), (0, 0, 0, 0)); ImageDraw.Draw(rim).rounded_rectangle((1, 1, S - 2, S - 2), radius=int(S * .233), outline=(255, 255, 255, 46), width=3)
res = Image.alpha_composite(res, rim)
res.save(out)
print(out, res.size)
