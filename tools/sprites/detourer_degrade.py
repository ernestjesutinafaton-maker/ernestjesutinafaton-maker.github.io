"""Détourage par dégradé : le fond est tout ce qui se relie aux bords par des
changements de couleur très doux (idéal pour les fonds en dégradé / vignette).
Usage : python detourer_degrade.py entree.jpg sortie.png [pas] [cap]"""
import sys
import numpy as np
from PIL import Image, ImageFilter

def detourer(src, dst, step=5.0, cap=90.0):
    im = Image.open(src).convert("RGB")
    a = np.asarray(im).astype(np.float32)
    h, w, _ = a.shape
    reach = np.zeros((h, w), bool)
    reach[0, :] = reach[-1, :] = True
    reach[:, 0] = reach[:, -1] = True
    for _ in range(4000):
        new = reach.copy()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            sh = np.roll(reach, (dy, dx), (0, 1))
            sa = np.roll(a, (dy, dx), (0, 1))
            ok = sh & (np.abs(a - sa).max(2) < step)
            new |= ok
        if (new == reach).all():
            break
        reach = new
    alpha = Image.fromarray(((~reach) * 255).astype(np.uint8))
    alpha = alpha.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.0))
    out = im.copy(); out.putalpha(alpha)
    out = out.crop(alpha.point(lambda v: 255 if v > 20 else 0).getbbox())
    out.save(dst)
    return out.size

if __name__ == "__main__":
    print(detourer(sys.argv[1], sys.argv[2], float(sys.argv[3]) if len(sys.argv) > 3 else 5.0))
