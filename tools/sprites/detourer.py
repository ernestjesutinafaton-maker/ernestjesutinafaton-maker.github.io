"""Détoure un personnage : retire le fond uni/dégradé relié aux bords.
Usage : python detourer.py entree.jpg sortie.png [tolerance]"""
import sys
import numpy as np
from PIL import Image, ImageFilter

def detourer(src, dst, tol=22):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    # Fond estimé : interpolation entre les couleurs des 4 bords (moyennées sur 6 px)
    top = a[:6].mean(0); bot = a[-6:].mean(0)
    ty = np.linspace(0, 1, h)[:, None, None]
    bg = top[None] * (1 - ty) + bot[None] * ty
    left = a[:, :6].mean(1); right = a[:, -6:].mean(1)
    tx = np.linspace(0, 1, w)[None, :, None]
    bg2 = left[:, None] * (1 - tx) + right[:, None] * tx
    bg = (bg + bg2) / 2
    cand = np.abs(a - bg).max(2) < tol
    # Remplissage depuis les bords : on ne garde que le fond relié au bord
    reach = np.zeros((h, w), bool)
    reach[0, :] = cand[0, :]; reach[-1, :] = cand[-1, :]
    reach[:, 0] |= cand[:, 0]; reach[:, -1] |= cand[:, -1]
    while True:
        n = reach.copy()
        n[1:] |= reach[:-1]; n[:-1] |= reach[1:]
        n[:, 1:] |= reach[:, :-1]; n[:, :-1] |= reach[:, 1:]
        n &= cand
        if (n == reach).all():
            break
        reach = n
    alpha = Image.fromarray(((~reach) * 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.2))
    out = im.copy(); out.putalpha(alpha)
    bbox = alpha.point(lambda v: 255 if v > 20 else 0).getbbox()
    out = out.crop(bbox)
    out.save(dst)
    return out.size

if __name__ == "__main__":
    print(detourer(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 22))
