"""Logos NAS (ton cube cyan) et RPG Re:Zero (ton image) : même tuile lumineuse que les autres.

    python tools/logos/compose_images.py <dossier de sortie>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
S = 640
yy, xx = np.mgrid[0:S, 0:S].astype("float32") / S


def tile(inner, glow, deep, art, radius=.233, ring=None):
    d = np.hypot(xx - .5, yy - .45) / .75
    k = np.clip(1 - d, 0, 1)
    bg = np.array(deep) * (1 - k[..., None] ** 1.5) + np.array(inner) * k[..., None] ** 1.5
    base = Image.fromarray(np.clip(bg, 0, 255).astype("uint8")).convert("RGBA")
    a = np.clip(1 - np.hypot(xx - .5, yy - .5) / .46, 0, 1) ** 2
    g = Image.new("RGBA", (S, S), tuple(glow) + (0,)); g.putalpha(Image.fromarray((a * 200).astype("uint8")))
    base = Image.alpha_composite(base, g)
    rng = np.random.default_rng(3); dr = ImageDraw.Draw(base)
    for _ in range(28):
        x, y = rng.uniform(0, S), rng.uniform(0, S); r = rng.uniform(1, 3)
        dr.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, int(rng.uniform(80, 220))))
    if ring:
        dr.ellipse((S * .5 - S * .33, S * .5 - S * .33, S * .5 + S * .33, S * .5 + S * .33), outline=ring + (200,), width=6)
    sil = art.split()[3]
    halo = Image.new("RGBA", (S, S), tuple(glow) + (0,)); halo.putalpha(sil.filter(ImageFilter.GaussianBlur(22)).point(lambda v: int(v * .9)))
    base = Image.alpha_composite(base, halo)
    base = Image.alpha_composite(base, art)
    arr = np.asarray(base.convert("RGB"), "float32")
    bl = np.asarray(Image.fromarray((np.clip((arr - 180) / 75, 0, 1) * arr).astype("uint8")).filter(ImageFilter.GaussianBlur(12)), "float32")
    res = Image.fromarray(np.clip(arr + bl * .7, 0, 255).astype("uint8")).convert("RGBA")
    m = Image.new("L", (S, S), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, S - 1, S - 1), radius=int(S * radius), fill=255)
    res.putalpha(m)
    rim = Image.new("RGBA", (S, S), (0, 0, 0, 0)); ImageDraw.Draw(rim).rounded_rectangle((1, 1, S - 2, S - 2), radius=int(S * radius), outline=(255, 255, 255, 46), width=3)
    return Image.alpha_composite(res, rim)


# --- NAS : le cube, fond blanc retiré
nas = Image.open("C:/Users/Epsi/Downloads/NAS.jpg").convert("RGBA")
px = nas.load()
for y in range(nas.height):
    for x in range(nas.width):
        r, g, b, a = px[x, y]
        if r > 232 and g > 232 and b > 232:
            px[x, y] = (255, 255, 255, 0)
nas = nas.resize((420, int(420 * nas.height / nas.width)), Image.LANCZOS)
art = Image.new("RGBA", (S, S), (0, 0, 0, 0)); art.paste(nas, ((S - nas.width) // 2, (S - nas.height) // 2 + 6), nas)
tile((8, 70, 86), (60, 240, 255), (2, 10, 18), art).resize((320, 320), Image.LANCZOS).save(OUT / "nas.png")

# --- RPG : l'image dans un médaillon rond, anneau rouge
rpg = Image.open("C:/Users/Epsi/Downloads/rpgrezero.jpg").convert("RGB").crop((60, 20, 700, 660)).resize((400, 400), Image.LANCZOS)
m = Image.new("L", (400, 400), 0); ImageDraw.Draw(m).ellipse((0, 0, 399, 399), fill=255)
rpg.putalpha(m.filter(ImageFilter.GaussianBlur(1)))
art = Image.new("RGBA", (S, S), (0, 0, 0, 0)); art.paste(rpg, ((S - 400) // 2, (S - 400) // 2), rpg)
tile((120, 20, 24), (255, 70, 60), (14, 2, 4), art, ring=(255, 120, 100)).resize((320, 320), Image.LANCZOS).save(OUT / "rpg.png")
print("ok")
