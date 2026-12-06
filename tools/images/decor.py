"""Fonds, bannières et stickers en noir et blanc pur pour le portfolio.

    python tools/images/decor.py   ->  src/ErnestWorld/wwwroot/site/img/{bg,st}-*.webp
Les stickers sont détourés (le damier est dessiné dans le JPG d'origine).
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

SRC = Path("C:/Users/Epsi/Downloads/images-profil")
OUT = Path(__file__).resolve().parents[2] / "src/ErnestWorld/wwwroot/site/img"
OUT.mkdir(parents=True, exist_ok=True)

FONDS = {"carte-monde": "fond-carte-monde-bleue.jpg", "tissu": "fond-tissu-noir.jpg", "lune": "fond-lune-nuages.jpg",
         "infini": "fond-infini-lumineux.jpg", "lignes": "fond-lignes-courbes-lumineuses.jpg",
         "montagnes": "fond-montagnes-noir-blanc.jpg", "trou-noir": "fond-trou-noir.jpg"}
STICKERS = {"couronne": "sticker-couronne.jpg", "globe": "sticker-globe-terrestre.jpg", "livre": "sticker-livre.jpg",
            "roi": "sticker-roi-echecs.jpg", "toque": "sticker-toque-diplome.jpg", "wifi": "sticker-wifi.jpg"}
ILLUS = {"robot": "illustration-main-robot-main-humaine.jpg", "horloge": "illustration-horloge-planete.jpg",
         "rubik": "illustration-rubik-formules-science.jpg", "mains": "illustration-deux-mains-sombre.jpg"}


def gray(im, contrast=1.15, bright=.8):
    g = ImageOps.autocontrast(im.convert("L"), cutoff=1)
    return ImageEnhance.Brightness(ImageEnhance.Contrast(g).enhance(contrast)).enhance(bright)


def cutout(path, size=360):
    im = Image.open(path).convert("RGB")
    g = im.convert("L")
    outline = g.point(lambda v: 255 if v > 236 else 0).filter(ImageFilter.MaxFilter(5))
    flood = outline.copy()
    w, h = flood.size
    for xy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if flood.getpixel(xy) == 0:
            ImageDraw.floodfill(flood, xy, 128)
    alpha = flood.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1))
    out = g.convert("RGB")
    out.putalpha(alpha)
    out = out.crop(out.getbbox() or (0, 0, w, h))
    out.thumbnail((size, size), Image.LANCZOS)
    return out


def wifi(path, size=360):
    """Le damier de ce sticker est clair : on garde les parties sombres et on redessine le contour blanc."""
    g = Image.open(path).convert("L")
    body = g.point(lambda v: 255 if v < 40 else 0).filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.MinFilter(11))
    body = body.filter(ImageFilter.MinFilter(3))
    edge = body.filter(ImageFilter.MaxFilter(17)).filter(ImageFilter.GaussianBlur(1.2))
    out = Image.new("RGB", g.size, (250, 250, 250))
    out.paste(g.point(lambda v: min(v, 90)).convert("RGB"), mask=body)
    out.putalpha(edge)
    out = out.crop(out.getbbox())
    out.thumbnail((size, size), Image.LANCZOS)
    return out


for k, f in FONDS.items():
    im = gray(Image.open(SRC / "fonds" / f))
    im.thumbnail((1400, 800), Image.LANCZOS)
    im.save(OUT / f"bg-{k}.webp", quality=72)
for k, f in ILLUS.items():
    im = gray(Image.open(SRC / "illustrations" / f), bright=.9)
    im.thumbnail((900, 900), Image.LANCZOS)
    im.save(OUT / f"bg-{k}.webp", quality=74)
for k, f in STICKERS.items():
    (wifi if k == "wifi" else cutout)(SRC / "stickers" / f).save(OUT / f"st-{k}.webp", quality=85)
print(sorted(p.name for p in OUT.glob("*")))
