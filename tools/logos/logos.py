"""Logos SVG des projets (propositions). Chaque logo : tuile arrondie en dégradé + pictogramme.

    python tools/logos/logos.py <dossier de sortie>
"""
import math, sys
from pathlib import Path

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "logos")
OUT.mkdir(parents=True, exist_ok=True)


def mix(c, k, w="#ffffff"):
    """Éclaircit (k>0, vers le blanc) ou assombrit (k<0, vers le noir) une couleur #rrggbb."""
    t = w if k > 0 else "#000000"
    k = abs(k)
    a = [int(c[i:i + 2], 16) for i in (1, 3, 5)]
    b = [int(t[i:i + 2], 16) for i in (1, 3, 5)]
    return "#%02x%02x%02x" % tuple(round(x * (1 - k) + y * k) for x, y in zip(a, b))


def svg(name, c1, c2, body, defs=""):
    """Tuile lumineuse : fond dégradé sombre, aura de la couleur du projet, pictogramme en relief qui rayonne."""
    hi, lo, deep = mix(c1, .45), mix(c2, -.55), mix(c2, -.85)
    tint = mix(c1, .62)                              # le blanc du pictogramme prend la teinte du projet
    tr, tg, tb = (int(tint[i:i + 2], 16) / 255 for i in (1, 3, 5))
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Logo {name}">
<defs><clipPath id="t"><rect width="120" height="120" rx="28"/></clipPath>
<radialGradient id="bg" cx=".5" cy=".42" r=".8"><stop offset="0" stop-color="{c2}"/><stop offset=".55" stop-color="{lo}"/><stop offset="1" stop-color="{deep}"/></radialGradient>
<radialGradient id="aura" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="{hi}" stop-opacity=".85"/><stop offset=".45" stop-color="{c1}" stop-opacity=".35"/><stop offset="1" stop-color="{c1}" stop-opacity="0"/></radialGradient>
<linearGradient id="gloss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>
<filter id="glow" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="2.4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur" filterUnits="userSpaceOnUse" x="-30" y="-30" width="180" height="180"><feGaussianBlur stdDeviation="9"/></filter>
<filter id="blur2" filterUnits="userSpaceOnUse" x="-30" y="-30" width="180" height="180"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="relief" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160" color-interpolation-filters="sRGB">
<feGaussianBlur in="SourceAlpha" stdDeviation="2.2" result="h"/>
<feSpecularLighting in="h" surfaceScale="4.5" specularConstant="1.25" specularExponent="22" lighting-color="#ffffff" result="sp"><fePointLight x="22" y="6" z="55"/></feSpecularLighting>
<feComposite in="sp" in2="SourceAlpha" operator="in" result="sp2"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="3.4" result="dsh"/><feOffset in="dsh" dy="3" result="dsh2"/>
<feFlood flood-color="{deep}" flood-opacity=".6"/><feComposite in2="dsh2" operator="in" result="shadow"/>
<feColorMatrix in="SourceGraphic" type="matrix" values="{tr:.3f} 0 0 0 0  0 {tg:.3f} 0 0 0  0 0 {tb:.3f} 0 0  0 0 0 1 0" result="tint"/>
<feMerge><feMergeNode in="shadow"/><feMergeNode in="tint"/><feMergeNode in="sp2"/></feMerge></filter>{defs}</defs>
<g clip-path="url(#t)">
<rect width="120" height="120" fill="url(#bg)"/>
<circle cx="60" cy="62" r="52" fill="url(#aura)"/>
<g fill="none" stroke="{hi}" stroke-opacity=".16"><circle cx="60" cy="62" r="46"/><circle cx="60" cy="62" r="36" stroke-opacity=".1"/></g>
<g fill="#fff"><circle cx="14" cy="22" r="1.1" opacity=".8"/><circle cx="100" cy="16" r="1.4" opacity=".9"/><circle cx="108" cy="92" r="1" opacity=".6"/><circle cx="20" cy="98" r="1.2" opacity=".7"/><circle cx="88" cy="106" r=".9" opacity=".5"/></g>
<g filter="url(#blur)" opacity=".8"><g transform="translate(0 0)">{body}</g></g>
<g filter="url(#relief)">{body}</g>
<ellipse cx="60" cy="-6" rx="78" ry="42" fill="url(#gloss)" opacity=".55"/>
</g>
<rect x=".6" y=".6" width="118.8" height="118.8" rx="27.4" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1.2"/></svg>'''
    (OUT / f"{name}.svg").write_text(s, encoding="utf-8")


def svg_free(name, body, defs=""):
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Logo {name}">
<defs><clipPath id="tile"><rect width="120" height="120" rx="28"/></clipPath>
<filter id="blur6" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur3" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="blur1" filterUnits="userSpaceOnUse" x="-20" y="-20" width="160" height="160"><feGaussianBlur stdDeviation="1.1"/></filter>
<filter id="glow2" filterUnits="userSpaceOnUse" x="0" y="0" width="120" height="120"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>{defs}</defs>
<g clip-path="url(#tile)">{body}</g>
<rect x=".6" y=".6" width="118.8" height="118.8" rx="27.4" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="1.2"/></svg>'''
    (OUT / f"{name}.svg").write_text(s, encoding="utf-8")


def spark(x, y, r, fill="#fff", op=1):
    return f'<path d="M{x} {y-r}Q{x} {y} {x+r} {y}Q{x} {y} {x} {y+r}Q{x} {y} {x-r} {y}Q{x} {y} {x} {y-r}z" fill="{fill}" opacity="{op}"/>'


def hexp(cx, cy, r):
    return " ".join(f"{cx + r * math.cos(math.radians(60 * i - 30)):.1f},{cy + r * math.sin(math.radians(60 * i - 30)):.1f}" for i in range(6))


W = "#ffffff"
# 1 ÉcoPay : toque de diplômé posée sur une pièce
svg("ecopay", "#10b981", "#064e3b", f'''
<circle cx="60" cy="78" r="23" fill="#fcd34d" stroke="#fff" stroke-width="3"/><circle cx="60" cy="78" r="15" fill="none" stroke="#b45309" stroke-width="2.5"/>
<path d="M60 70v16M54 74h9a4 4 0 010 8h-9" stroke="#b45309" stroke-width="3" fill="none" stroke-linecap="round"/>
<polygon points="60,22 98,38 60,54 22,38" fill="{W}"/><path d="M40 47v11q20 10 40 0V47" fill="none" stroke="{W}" stroke-width="5" stroke-linejoin="round"/>
<path d="M98 38v18" stroke="#fcd34d" stroke-width="3" stroke-linecap="round"/><circle cx="98" cy="58" r="3.5" fill="#fcd34d"/>''')
# 2 Boutik : sac de boutique
svg("boutik", "#fb923c", "#be123c", f'''
<path d="M30 46h60l5 46a8 8 0 01-8 9H33a8 8 0 01-8-9z" fill="{W}"/><path d="M46 46v-8a14 14 0 0128 0v8" fill="none" stroke="{W}" stroke-width="6" stroke-linecap="round"/>
<path d="M46 66q14 14 28 0" fill="none" stroke="#be123c" stroke-width="6" stroke-linecap="round"/>''')
# 4 Metrics AI : barres + étincelle
svg("metrics", "#7c3aed", "#1e1b4b", f'''
<rect x="26" y="70" width="16" height="26" rx="4" fill="{W}"/><rect x="48" y="54" width="16" height="42" rx="4" fill="{W}"/><rect x="70" y="38" width="16" height="58" rx="4" fill="{W}"/>
<path d="M96 14l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#fcd34d" filter="url(#glow)"/>''')
# 5 Cascade Arena : accolades CSS + cascade
svg("cascade", "#1d4ed8", "#0b1220", f'''
<path d="M44 28q-12 0-12 12v8q0 8-8 12 8 4 8 12v8q0 12 12 12M76 28q12 0 12 12v8q0 8 8 12-8 4-8 12v8q0 12-12 12" fill="none" stroke="{W}" stroke-width="6" stroke-linecap="round"/>
<rect x="46" y="42" width="28" height="7" rx="3.5" fill="#facc15"/><rect x="50" y="56" width="20" height="7" rx="3.5" fill="#fde047"/><rect x="54" y="70" width="12" height="7" rx="3.5" fill="#fef08a"/>''')
# 6 readme-start : page + invite de commande
svg("readme", "#14b8a6", "#134e4a", f'''
<path d="M34 22h34l20 20v54a6 6 0 01-6 6H34a6 6 0 01-6-6V28a6 6 0 016-6z" fill="{W}"/><path d="M68 22v20h20" fill="#99f6e4"/>
<path d="M40 62l12 9-12 9" fill="none" stroke="#0f766e" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 82h20" stroke="#0f766e" stroke-width="6" stroke-linecap="round"/>''')
# 7 HiveTown : alvéoles
svg("hivetown", "#fbbf24", "#92400e", f'''
<polygon points="{hexp(60,46,19)}" fill="{W}"/><polygon points="{hexp(43,76,19)}" fill="#fff7d6"/><polygon points="{hexp(77,76,19)}" fill="#ffe08a"/>
<polygon points="{hexp(60,46,9)}" fill="#f59e0b"/>''')
# 8 ShadowCom : bulle de discussion + ombre
svg("shadowcom", "#ec4899", "#3b0764", f'''
<path d="M36 30h56a10 10 0 0110 10v34a10 10 0 01-10 10H62L44 98V84H36a10 10 0 01-10-10V40a10 10 0 0110-10z" fill="#000" opacity=".35" transform="translate(4 5)"/>
<path d="M36 28h56a10 10 0 0110 10v34a10 10 0 01-10 10H62L44 96V82H36a10 10 0 01-10-10V38a10 10 0 0110-10z" fill="{W}"/>
<circle cx="50" cy="55" r="6" fill="#3b0764"/><circle cx="76" cy="55" r="6" fill="#3b0764"/>''')
# 10 TP réseaux : topologie
svg("reseaux", "#3b82f6", "#172554", f'''
<g stroke="{W}" stroke-width="4" stroke-linecap="round" opacity=".9"><path d="M60 60L30 32M60 60l30-28M60 60L30 90M60 60l30 30M30 32h60M30 90h60"/></g>
<circle cx="60" cy="60" r="12" fill="#67e8f9"/><circle cx="30" cy="32" r="8" fill="{W}"/><circle cx="90" cy="32" r="8" fill="{W}"/><circle cx="30" cy="90" r="8" fill="{W}"/><circle cx="90" cy="90" r="8" fill="{W}"/>''')
# 11 Boîte à lecture NFC : tag + ondes
svg("nfc", "#f472b6", "#831843", f'''
<rect x="22" y="36" width="42" height="48" rx="9" fill="{W}"/><circle cx="43" cy="60" r="5" fill="#be185d"/>
<g fill="none" stroke="{W}" stroke-width="5.5" stroke-linecap="round"><path d="M72 46q12 14 0 28"/><path d="M84 36q20 24 0 48"/><path d="M96 28q27 32 0 64" opacity=".6"/></g>''')
# 12 Framework Wonka : chapeau haut-de-forme et ticket doré
svg("wonka", "#9333ea", "#2e1065", f'''
<path d="M40 76V40q0-14 20-14t20 14v36" fill="{W}"/><rect x="26" y="74" width="68" height="12" rx="6" fill="{W}"/><rect x="40" y="62" width="40" height="10" fill="#fbbf24"/>
<path d="M82 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" fill="#fcd34d" filter="url(#glow)"/>''')
# 13 TodoList Symfony : liste de tâches
svg("todo", "#fb7185", "#881337", f'''
<rect x="26" y="24" width="68" height="76" rx="10" fill="{W}"/>
<g fill="none" stroke="#e11d48" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"><path d="M36 44l5 5 9-10M36 66l5 5 9-10"/></g>
<g stroke="#9f1239" stroke-width="5.5" stroke-linecap="round" opacity=".55"><path d="M58 45h26M58 67h26M42 88h42"/></g>''')
# 14 Agenda : calendrier
svg("agenda", "#64748b", "#0f172a", f'''
<rect x="24" y="30" width="72" height="68" rx="10" fill="{W}"/><path d="M24 40a10 10 0 0110-10h52a10 10 0 0110 10v10H24z" fill="#ef4444"/>
<rect x="40" y="20" width="7" height="18" rx="3.5" fill="{W}"/><rect x="73" y="20" width="7" height="18" rx="3.5" fill="{W}"/>
<g fill="#94a3b8"><circle cx="42" cy="66" r="4"/><circle cx="60" cy="66" r="4"/><circle cx="78" cy="66" r="4"/><circle cx="42" cy="84" r="4"/><circle cx="78" cy="84" r="4"/></g><circle cx="60" cy="84" r="7" fill="#ef4444"/>''')
# 15 Budget Étudiant : camembert + pièce
def arc(cx, cy, r, a0, a1):
    x0, y0 = cx + r * math.cos(math.radians(a0)), cy + r * math.sin(math.radians(a0))
    x1, y1 = cx + r * math.cos(math.radians(a1)), cy + r * math.sin(math.radians(a1))
    return f"M{cx} {cy}L{x0:.1f} {y0:.1f}A{r} {r} 0 {1 if a1 - a0 > 180 else 0} 1 {x1:.1f} {y1:.1f}z"
svg("budget", "#84cc16", "#14532d", f'''
<path d="{arc(60,60,36,-90,60)}" fill="{W}"/><path d="{arc(60,60,36,60,170)}" fill="#fde047"/><path d="{arc(60,60,36,170,270)}" fill="#bbf7d0"/>
<circle cx="60" cy="60" r="12" fill="#14532d"/><path d="M56 60h8M60 56v8" stroke="#bef264" stroke-width="3" stroke-linecap="round"/>''')
print(sorted(p.name for p in OUT.glob("*.svg")))
