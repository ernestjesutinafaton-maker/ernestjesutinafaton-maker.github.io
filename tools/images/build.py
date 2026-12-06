#!/usr/bin/env python3
"""Génère les images du portfolio dans src/ErnestWorld/wwwroot/site/img/ (WebP).

    python tools/images/build.py

Sources : C:/Users/Epsi/Downloads/images-profil (personnages, fonds, illustrations), choisies par l'auteur.
Chaque personnage passe en noir et blanc contrasté avec une seule zone vive et un halo (personnages.py).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageEnhance, ImageFilter, ImageOps

sys.path.insert(0, str(Path(__file__).resolve().parent))
import personnages as P  # noqa: E402

OUT = Path(__file__).resolve().parents[2] / "src/ErnestWorld/wwwroot/site/img"
OUT.mkdir(parents=True, exist_ok=True)
FONDS, ILLUS = P.SRC / "fonds", P.SRC / "illustrations"
CW, CH = 800, 500  # image de carte (2x)


def rgb(c):
    return np.array([int(c[i:i + 2], 16) for i in (1, 3, 5)], dtype="float32")


def glow(size, center, radius, color, strength):
    w, h = size
    yy, xx = np.mgrid[0:h, 0:w].astype("float32")
    d = np.sqrt((xx - center[0]) ** 2 + (yy - center[1]) ** 2) / radius
    a = np.clip(1 - d, 0, 1) ** 2 * strength
    return Image.fromarray((a[..., None] * rgb(color)).clip(0, 255).astype("uint8"))


def to_bottom_fade(im, start=.55):
    w, h = im.size
    y = np.linspace(0, 1, h)[:, None]
    a = np.clip((1 - y) / (1 - start), 0, 1) ** 1.3
    a = np.where(y < start, 1.0, a)
    return Image.fromarray((np.asarray(im, dtype="float32") * a[..., None]).clip(0, 255).astype("uint8"))


def save(im, name, q=80):
    im.convert("RGB").save(OUT / name, "WEBP", quality=q, method=6)
    print(f"  {name:<22} {(OUT / name).stat().st_size // 1024:4d} Ko  {im.size}")


def perso_card(key, color, y0, flip=False, zoom=1.0):
    ch = P.character(key)
    if flip:
        ch = ImageOps.mirror(ch)
    side = int(CW * zoom)
    ch = ch.resize((side, side), Image.LANCZOS)
    x0 = (side - CW) // 2
    ch = ch.crop((x0, int(y0 * zoom), x0 + CW, int(y0 * zoom) + CH))
    ch = ImageChops.screen(ch, glow((CW, CH), (CW * .5, CH * .4), CW * .6, color, .35))
    return to_bottom_fade(ch)


def mood_card(path, color, gray=True, darken=.8, invert=False):
    """Fond d'ambiance (pas de personnage) : niveaux de gris, halo de couleur, fondu."""
    im = Image.open(path).convert("L" if gray else "RGB")
    im = ImageOps.fit(im, (CW, CH), Image.LANCZOS)
    if invert:
        im = ImageOps.invert(im)
    im = ImageOps.autocontrast(im, cutoff=1).convert("RGB")
    im = Image.eval(im, lambda v: int(v * darken))
    im = ImageChops.screen(im, glow((CW, CH), (CW * .5, CH * .45), CW * .55, color, .5))
    return to_bottom_fade(im, .5)


def hero(W=2000, H=900):
    canvas = Image.new("RGB", (W, H), (0, 0, 0))
    m = Image.open(FONDS / "fond-montagnes-noir-blanc.jpg").convert("L")
    m = ImageOps.fit(m, (W, int(W * m.height / m.width)), Image.LANCZOS)
    m = m.crop((0, m.height - int(H * .75), W, m.height)).convert("RGB")
    m = P.fade(m, left=.55, top=.55)
    m = Image.eval(m, lambda v: int(v * .7))
    layer = Image.new("RGB", (W, H)); layer.paste(m, (0, H - m.height))
    canvas = ImageChops.lighter(canvas, layer)
    c = Image.open(FONDS / "fond-lune-nuages.jpg").convert("L")
    c = ImageOps.fit(c, (W, H), Image.LANCZOS).convert("RGB")
    c = P.fade(c, left=.7, bottom=.7)
    c = Image.eval(c, lambda v: int(v * .55))
    canvas = ImageChops.screen(canvas, c)
    canvas = ImageChops.screen(canvas, glow((W, H), (W * .78, H * .42), W * .55, "#ff2a3a", .6))
    ch = P.character("02").resize((H, H), Image.LANCZOS)
    ch = P.fade(ch, left=.5, bottom=.1)
    layer = Image.new("RGB", (W, H)); layer.paste(ch, (W - H + 10, 0))
    return ImageChops.lighter(canvas, layer)


RED, AMBER, GREEN, BLUE, CYAN, PINK, LIME = "#ff2a3a", "#ffb000", "#2cff7a", "#3d7bff", "#00e5ff", "#ff4fd0", "#b6ff00"

if __name__ == "__main__":
    save(hero(), "hero.webp", 78)
    # personnages : un par projet personnel
    for key, color, y0, flip in (("07", RED, 40, False), ("04", PINK, 30, False), ("05", CYAN, 40, False), ("06", BLUE, 30, False),
                                 ("03", GREEN, 10, False), ("01", "#2e9bff", 150, False), ("02", RED, 70, True)):
        save(perso_card(key, color, y0, flip), f"perso-{key}.webp")
    # ambiances : projets de formation et ShadowCom
    for name, src, color, kw in (
            ("amb-nas", FONDS / "fond-trou-noir.jpg", GREEN, {}),
            ("amb-reseaux", FONDS / "fond-lignes-courbes-lumineuses.jpg", BLUE, {}),
            ("amb-nfc", ILLUS / "illustration-main-robot-main-humaine.jpg", CYAN, {"invert": True}),
            ("amb-wonka", FONDS / "fond-tissu-noir.jpg", AMBER, {"darken": 1.1}),
            ("amb-todo", FONDS / "fond-infini-lumineux.jpg", PINK, {}),
            ("amb-agenda", FONDS / "fond-montagnes-noir-blanc.jpg", LIME, {}),
            ("amb-budget", FONDS / "fond-carte-monde-bleue.jpg", BLUE, {}),
            ("amb-rpg", FONDS / "fond-lune-nuages.jpg", RED, {}),
            ("amb-shadow", ILLUS / "illustration-horloge-planete.jpg", CYAN, {})):
        save(mood_card(src, color, **kw), name + ".webp")
