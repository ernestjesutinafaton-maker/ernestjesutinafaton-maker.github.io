"""Fond de l'accueil : la lune (vive, allumée) DERRIÈRE les montagnes, en haute définition.

    python tools/images/hero.py   ->  src/ErnestWorld/wwwroot/site/img/bg-hero-hd.webp

Sources (CC0, Wikimedia Commons), dans Downloads/images-profil/fonds :
  - cc0-montagne-nordkette.jpg : « Snow-covered limestone summit of the Nordkette, Innsbruck »
  - cc0-pleine-lune.jpg        : « Full Moon out eclipse on Jan. 20, 2019 »
Le ciel de la photo est d'un bleu uni : on le détoure par la couleur, ce qui donne une crête nette.
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = Path("C:/Users/Epsi/Downloads/images-profil/fonds")
OUT = Path(__file__).resolve().parents[2] / "src/ErnestWorld/wwwroot/site/img/bg-hero-hd.webp"
W, H = 2880, 1248
MOON_X, MOON_Y, MOON_R = round(.64 * W), round(.47 * H), 148
MOUNTAIN_TOP = 54                       # décalage vertical de la photo de montagne

# --- ciel noir étoilé (étoiles tirées au hasard, graine fixe : même image à chaque fois)
rng = np.random.default_rng(7)
sky = np.zeros((H, W), dtype="float32") + 3
stars = Image.new("L", (W, H), 0)
draw = ImageDraw.Draw(stars)
for _ in range(420):
    x, y = rng.uniform(0, W), rng.uniform(0, H * .65)
    r = rng.choice([.8, 1.1, 1.6, 2.4], p=[.5, .3, .17, .03])
    draw.ellipse((x - r, y - r, x + r, y + r), fill=int(rng.uniform(60, 210)))
sky += np.asarray(stars.filter(ImageFilter.GaussianBlur(.5)), dtype="float32")

# --- halo de la lune
halo = Image.new("L", (W, H), 0)
ImageDraw.Draw(halo).ellipse((MOON_X - MOON_R * 1.1, MOON_Y - MOON_R * 1.1, MOON_X + MOON_R * 1.1, MOON_Y + MOON_R * 1.1), fill=255)
sky += np.asarray(halo.filter(ImageFilter.GaussianBlur(70)), dtype="float32") * .55
canvas = Image.fromarray(np.clip(sky, 0, 255).astype("uint8"))

# --- la lune : on la découpe de sa photo (tout ce qui n'est pas noir), puis on relève sa lumière
photo = Image.open(SRC / "cc0-pleine-lune.jpg").convert("L")
x0, y0, x1, y1 = photo.point(lambda v: 255 if v > 35 else 0).filter(ImageFilter.MedianFilter(9)).getbbox()
d = 2 * MOON_R
moon = photo.crop((x0, y0, x1, y1)).resize((d, d), Image.LANCZOS)
moon = moon.point(lambda v: min(255, int(v * 1.18 + 28)))
disc = Image.new("L", (4 * d, 4 * d), 0)
ImageDraw.Draw(disc).ellipse((6, 6, 4 * d - 7, 4 * d - 7), fill=255)
canvas.paste(moon, (MOON_X - MOON_R, MOON_Y - MOON_R), disc.resize((d, d), Image.LANCZOS))

# --- la montagne : masque = tout sauf le ciel bleu relié au haut de la photo
m = Image.open(SRC / "cc0-montagne-nordkette.jpg").convert("RGB")
m = m.resize((W, round(W * m.height / m.width)), Image.LANCZOS)
rgb = np.asarray(m, dtype="int16")
blue = (rgb[..., 2] - rgb[..., 0] > 34) & (rgb[..., 2] - rgb[..., 1] > 24)
flood = Image.new("L", (m.width, m.height + 1), 255)
flood.paste(Image.fromarray(np.where(blue, 255, 0).astype("uint8")), (0, 1))     # ligne du haut = ciel
ImageDraw.floodfill(flood, (0, 0), 128)
is_sky = np.asarray(flood)[1:] == 128
alpha = Image.fromarray(np.where(is_sky, 0, 255).astype("uint8")).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(.8))

# ambiance de nuit : noir et blanc contrasté, qui s'assombrit vers le bas
g = np.asarray(m.convert("L"), dtype="float32") / 255
g = np.clip((g - .12) / .86, 0, 1) ** 1.65 * .86
g *= np.linspace(1, .55, m.height, dtype="float32")[:, None]
night = Image.fromarray((g * 255).astype("uint8")).filter(ImageFilter.UnsharpMask(1.6, 70, 2))

canvas.paste(night, (0, MOUNTAIN_TOP), alpha)
canvas.convert("RGB").save(OUT, quality=80, method=6)
print("ok", OUT.stat().st_size // 1024, "Ko")
