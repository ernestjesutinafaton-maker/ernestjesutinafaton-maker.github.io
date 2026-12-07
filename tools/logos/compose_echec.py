"""Logo « Échec et Abyme » : le roi des échecs (sticker d'origine) fondu dans un infini, en couleurs.

    python tools/logos/compose_echec.py sortie.png
Le roi est détouré, passé en dégradé violet > magenta > cyan > blanc (carte de dégradé),
posé devant un ruban infini lumineux et un échiquier qui s'enfonce (mise en abyme).
"""
import math, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

SRC = "C:/Users/Epsi/Downloads/images-profil/stickers/sticker-roi-echecs.jpg"
out = sys.argv[1]
S = 1280                       # dessiné en grand, réduit à la fin (lissage)
yy, xx = np.mgrid[0:S, 0:S].astype("float32") / S


def cutout(path, size):
    im = Image.open(path).convert("RGB"); g = im.convert("L")
    outline = g.point(lambda v: 255 if v > 236 else 0).filter(ImageFilter.MaxFilter(5))
    flood = outline.copy(); w, h = flood.size
    for xy in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)):
        if flood.getpixel(xy) == 0:
            ImageDraw.floodfill(flood, xy, 128)
    alpha = flood.point(lambda v: 0 if v == 128 else 255).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    o = g.convert("RGB"); o.putalpha(alpha); o = o.crop(o.getbbox())
    o.thumbnail((size, size), Image.LANCZOS)
    return o


def gradient_map(lum, stops):
    out = np.zeros(lum.shape + (3,), "float32")
    for (a, ca), (b, cb) in zip(stops, stops[1:]):
        m = (lum >= a) & (lum <= b)
        t = ((lum - a) / (b - a))[..., None]
        out = np.where(m[..., None], np.array(ca) * (1 - t) + np.array(cb) * t, out)
    return out


# fond : indigo profond, plus clair au centre
d = np.hypot(xx - .5, yy - .52) / .72
bg = (np.array([84, 34, 168]) * np.clip(1 - d, 0, 1)[..., None] ** 1.6 + np.array([5, 2, 18]) * (1 - np.clip(1 - d, 0, 1)[..., None] ** 1.6))
base = Image.fromarray(np.clip(bg, 0, 255).astype("uint8")).convert("RGBA")

# échiquier qui s'enfonce : carrés emboîtés, tournés, de plus en plus petits
tun = Image.new("RGBA", (S, S), (0, 0, 0, 0)); td = ImageDraw.Draw(tun)
for k in range(1, 11):
    sc = .86 ** k; rot = math.radians(8 * k); r = S * .5 * 1.02 * sc
    pts = [(S / 2 + r * math.cos(rot + math.radians(45 + 90 * i)) * 1.414, S / 2 + r * math.sin(rot + math.radians(45 + 90 * i)) * 1.414) for i in range(4)]
    t = k / 10
    col = (int(34 + 200 * t), int(211 - 100 * t), 238, int(255 * max(.18, .85 - .07 * k)))
    td.line(pts + [pts[0]], fill=col, width=max(2, int(11 - k)), joint="curve")
    if k % 2 == 0:                                     # une case sur deux : l'échiquier
        td.polygon(pts, fill=(255, 255, 255, 9))
base = Image.alpha_composite(base, tun.filter(ImageFilter.GaussianBlur(2)))
base = Image.alpha_composite(base, Image.eval(tun, lambda v: v))

# ruban infini (lemniscate), dégradé cyan > violet > rose, avec halo
pts = []
for i in range(361):
    t = 2 * math.pi * i / 360; dd = 1 + math.sin(t) ** 2
    pts.append((S / 2 + S * .43 * math.cos(t) / dd, S * .56 + S * .43 * math.sin(t) * math.cos(t) / dd * 1.1))
ribbon_mask = Image.new("L", (S, S), 0); ImageDraw.Draw(ribbon_mask).line(pts, fill=255, width=int(S * .052), joint="curve")
inner_mask = Image.new("L", (S, S), 0); ImageDraw.Draw(inner_mask).line(pts, fill=255, width=int(S * .014), joint="curve")
gx = np.clip(xx, 0, 1)[..., None]
grad = (np.array([34, 211, 238]) * (1 - gx) * (1 - np.clip(gx - .5, 0, 1) * 2) + np.array([167, 139, 250]) * np.clip(1 - np.abs(gx - .5) * 2.2, 0, 1) + np.array([240, 171, 252]) * np.clip((gx - .5) * 2, 0, 1) + np.array([34, 211, 238]) * np.clip(1 - gx * 2, 0, 1))
gradim = Image.fromarray(np.clip(grad, 0, 255).astype("uint8")).convert("RGBA")
halo = Image.new("RGBA", (S, S), (0, 0, 0, 0)); halo.paste(gradim, (0, 0), ribbon_mask.filter(ImageFilter.GaussianBlur(S * .03)))
base = Image.alpha_composite(base, halo)
rb = Image.new("RGBA", (S, S), (0, 0, 0, 0)); rb.paste(gradim, (0, 0), ribbon_mask)
base = Image.alpha_composite(base, rb)
white = Image.new("RGBA", (S, S), (255, 255, 255, 0)); white.putalpha(inner_mask.point(lambda v: int(v * .8)))
base = Image.alpha_composite(base, white)

# aura derrière le roi
aura = Image.new("RGBA", (S, S), (233, 213, 255, 0))
am = np.clip(1 - np.hypot(xx - .5, yy - .52) / .34, 0, 1) ** 2
aura.putalpha(Image.fromarray((am * 170).astype("uint8")))
base = Image.alpha_composite(base, aura)

# le roi : détouré puis colorisé (violet > magenta > cyan > blanc)
king = cutout(SRC, 1400)
kh = int(S * .66); kw = int(king.width * kh / king.height)
king = king.resize((kw, kh), Image.LANCZOS)
ka = np.asarray(king, "float32")
lum = ka[..., 0] / 255
lum = np.clip((lum - .04) / .9, 0, 1) ** .62       # éclaircit : le roi doit être lumineux
col = gradient_map(lum, [(0, (46, 14, 120)), (.28, (150, 60, 235)), (.52, (245, 100, 215)), (.76, (90, 230, 255)), (1, (255, 255, 255))])
kc = Image.fromarray(np.dstack([np.clip(col, 0, 255), ka[..., 3]]).astype("uint8"), "RGBA")
kx, ky = (S - kw) // 2, int(S * .5 - kh / 2)
sil = Image.new("RGBA", (S, S), (0, 0, 0, 0)); sil.paste(kc, (kx, ky), kc)
a = sil.split()[3]
rim = Image.new("RGBA", (S, S), (160, 120, 255, 0)); rim.putalpha(a.filter(ImageFilter.GaussianBlur(S * .02)).point(lambda v: int(v * .9)))
base = Image.alpha_composite(base, rim)
base = Image.alpha_composite(base, sil)

# le ruban repasse DEVANT le roi, au croisement : l'infini et le roi sont tissés ensemble
seg = []
for i in range(0, 361):
    t = math.pi / 2 + (i - 180) / 180 * .55; dd = 1 + math.sin(t) ** 2
    seg.append((S / 2 + S * .43 * math.cos(t) / dd, S * .56 + S * .43 * math.sin(t) * math.cos(t) / dd * 1.1))
fm = Image.new("L", (S, S), 0); ImageDraw.Draw(fm).line(seg, fill=255, width=int(S * .052), joint="curve")
fi = Image.new("L", (S, S), 0); ImageDraw.Draw(fi).line(seg, fill=255, width=int(S * .014), joint="curve")
fm = fm.filter(ImageFilter.GaussianBlur(1.2))
front = Image.new("RGBA", (S, S), (0, 0, 0, 0)); front.paste(gradim, (0, 0), fm)
base = Image.alpha_composite(base, front)
fw = Image.new("RGBA", (S, S), (255, 255, 255, 0)); fw.putalpha(fi.point(lambda v: int(v * .8)))
base = Image.alpha_composite(base, fw)

# étincelles
rng = np.random.default_rng(11); dr = ImageDraw.Draw(base)
for _ in range(40):
    x, y = rng.uniform(0, S), rng.uniform(0, S); r = rng.uniform(1.5, 5)
    dr.ellipse((x - r, y - r, x + r, y + r), fill=(255, 255, 255, int(rng.uniform(80, 230))))

# bloom
arr = np.asarray(base.convert("RGB"), "float32")
bright = np.clip((arr - 170) / 85, 0, 1) * arr
bl = np.asarray(Image.fromarray(bright.astype("uint8")).filter(ImageFilter.GaussianBlur(S * .02)), "float32")
arr = np.clip(arr + bl * .9, 0, 255)
res = Image.fromarray(arr.astype("uint8")).convert("RGBA").resize((640, 640), Image.LANCZOS)
mask = Image.new("L", (640, 640), 0); ImageDraw.Draw(mask).rounded_rectangle((0, 0, 639, 639), radius=149, fill=255)
res.putalpha(mask)
rimline = Image.new("RGBA", (640, 640), (0, 0, 0, 0)); ImageDraw.Draw(rimline).rounded_rectangle((1, 1, 638, 638), radius=149, outline=(255, 255, 255, 46), width=3)
Image.alpha_composite(res, rimline).save(out)
print(out)
