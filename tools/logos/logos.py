"""Logos SVG des projets (propositions). Chaque logo : tuile arrondie en dégradé + pictogramme.

    python tools/logos/logos.py <dossier de sortie>
"""
import math, sys
from pathlib import Path

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else "logos")
OUT.mkdir(parents=True, exist_ok=True)


def svg(name, c1, c2, body, defs=""):
    s = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120" role="img" aria-label="Logo {name}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>
<radialGradient id="shine" cx=".3" cy=".2" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>{defs}</defs>
<rect width="120" height="120" rx="28" fill="url(#g)"/><rect width="120" height="120" rx="28" fill="url(#shine)"/>
{body}</svg>'''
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
# 3 Le Monde d'Ernest : île flottante au crépuscule, cristaux lumineux, cascade
svg_free("monde", f'''
<rect width="120" height="120" fill="url(#sky)"/>
<circle cx="60" cy="52" r="46" fill="url(#sun)"/><circle cx="60" cy="52" r="15" fill="#fff4cf" opacity=".95" filter="url(#blur1)"/>
<path d="M16 15Q16 18 19 18Q16 18 16 21Q16 18 13 18Q16 18 16 15z" fill="#fff" opacity="0.9"/><path d="M40 8Q40 10 42 10Q40 10 40 12Q40 10 38 10Q40 10 40 8z" fill="#fff" opacity="0.7"/><path d="M98 10.8Q98 14 101.2 14Q98 14 98 17.2Q98 14 94.8 14Q98 14 98 10.8z" fill="#fff" opacity="0.95"/><path d="M78 24.2Q78 26 79.8 26Q78 26 78 27.8Q78 26 76.2 26Q78 26 78 24.2z" fill="#fff" opacity="0.6"/><path d="M24 38.4Q24 40 25.6 40Q24 40 24 41.6Q24 40 22.4 40Q24 40 24 38.4z" fill="#fff" opacity="0.6"/><path d="M106 46.2Q106 48 107.8 48Q106 48 106 49.8Q106 48 104.2 48Q106 48 106 46.2z" fill="#fff" opacity="0.7"/>
<path d="M-4 84q20-12 40-4t44-2 44 6V124H-4z" fill="#f9a8d4" opacity=".28" filter="url(#blur3)"/>
<path d="M8 70q6-9 16-6 6-8 16 0 10-2 12 6z" fill="#fbcfe8" opacity=".55"/><path d="M84 64q5-7 13-5 5-6 13 0 7 0 8 5z" fill="#fce7f3" opacity=".5"/>
<ellipse cx="60" cy="104" rx="26" ry="5" fill="#22d3ee" opacity=".35" filter="url(#blur3)"/>
<g filter="url(#blur3)" opacity=".8"><path d="M42 76L50 100L56 76z" fill="#22d3ee"/><path d="M66 76L72 104L78 76z" fill="#a78bfa"/></g>
<path d="M43 75L50 99L57 75z" fill="url(#crys)"/><path d="M65 75L72 103L79 75z" fill="url(#crys2)"/><path d="M56 78L60 96L64 78z" fill="url(#crys)" opacity=".9"/>
<path d="M17 62L60 80V90L50 87L42 80L32 76L24 70Z" fill="url(#rockL)"/><path d="M103 62L60 80V90L70 87L78 80L88 76L96 70Z" fill="url(#rockR)"/>
<path d="M17 62L60 42L103 62L60 80Z" fill="url(#grass)"/>
<path d="M17 62L60 80L103 62" fill="none" stroke="#a7f3d0" stroke-opacity=".75" stroke-width="1.6" stroke-linejoin="round"/>
<path d="M95 66q4 8 2 20" fill="none" stroke="#67e8f9" stroke-width="3.2" stroke-linecap="round" filter="url(#glow2)"/><path d="M95 66q4 8 2 20" fill="none" stroke="#ecfeff" stroke-width="1.2" stroke-linecap="round"/>
<ellipse cx="97" cy="88" rx="7" ry="2.4" fill="#cffafe" opacity=".55" filter="url(#blur1)"/>
<rect x="62" y="41" width="9" height="18" fill="url(#tower)"/><path d="M59 42L66.5 25L74 42z" fill="url(#roof)"/><rect x="65" y="46" width="3.4" height="5.6" rx="1.4" fill="#fde68a" filter="url(#glow2)"/>
<circle cx="66.5" cy="24" r="1.8" fill="#fde68a" filter="url(#glow2)"/>
<rect x="36.5" y="56" width="3.2" height="8" fill="#064e3b"/><circle cx="38" cy="50" r="8" fill="url(#leaf)"/><circle cx="33" cy="55" r="5" fill="#10b981"/><circle cx="43" cy="54" r="4.6" fill="#34d399"/>
<circle cx="35" cy="49" r="1.3" fill="#fde68a"/><circle cx="41" cy="52" r="1.2" fill="#fde68a"/>
<path d="M104 89.6Q104 92 106.4 92Q104 92 104 94.4Q104 92 101.6 92Q104 92 104 89.6z" fill="#fff" opacity="0.8"/><path d="M14 90Q14 92 16 92Q14 92 14 94Q14 92 12 92Q14 92 14 90z" fill="#fff" opacity="0.7"/>''', defs='''
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1160"/><stop offset=".5" stop-color="#6d28d9"/><stop offset=".82" stop-color="#ec4899"/><stop offset="1" stop-color="#fdba74"/></linearGradient>
<radialGradient id="sun"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".35" stop-color="#fbcfe8" stop-opacity=".45"/><stop offset="1" stop-color="#f472b6" stop-opacity="0"/></radialGradient>
<linearGradient id="grass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#059669"/></linearGradient>
<linearGradient id="rockL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b4a7a"/><stop offset="1" stop-color="#2b1646"/></linearGradient>
<linearGradient id="rockR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a0709a"/><stop offset="1" stop-color="#3b1d57"/></linearGradient>
<linearGradient id="crys" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cffafe"/><stop offset="1" stop-color="#06b6d4"/></linearGradient>
<linearGradient id="crys2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ede9fe"/><stop offset="1" stop-color="#8b5cf6"/></linearGradient>
<linearGradient id="tower" x1="0" x2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#c4b5fd"/></linearGradient>
<linearGradient id="roof" x1="0" x2="1"><stop offset="0" stop-color="#f472b6"/><stop offset="1" stop-color="#9d174d"/></linearGradient>
<radialGradient id="leaf" cx=".4" cy=".35"><stop offset="0" stop-color="#6ee7b7"/><stop offset="1" stop-color="#047857"/></radialGradient>''')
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
# 17 Échec et Abyme : cavalier lumineux, infini en ruban, échiquier qui s'enfonce
svg_free("echec-abyme", f'''
<rect width="120" height="120" fill="url(#bg)"/>
<g fill="none" stroke="url(#ring)" filter="url(#blur1)"><rect x="18.00" y="18.00" width="84.00" height="84.00" rx="5.0" transform="rotate(7 60 60)" stroke-opacity="0.70" stroke-width="1.62"/><rect x="24.72" y="24.72" width="70.56" height="70.56" rx="4.2" transform="rotate(14 60 60)" stroke-opacity="0.60" stroke-width="1.44"/><rect x="30.36" y="30.36" width="59.27" height="59.27" rx="3.6" transform="rotate(21 60 60)" stroke-opacity="0.50" stroke-width="1.26"/><rect x="35.11" y="35.11" width="49.79" height="49.79" rx="3.0" transform="rotate(28 60 60)" stroke-opacity="0.40" stroke-width="1.08"/><rect x="39.09" y="39.09" width="41.82" height="41.82" rx="2.5" transform="rotate(35 60 60)" stroke-opacity="0.30" stroke-width="0.90"/><rect x="42.44" y="42.44" width="35.13" height="35.13" rx="2.1" transform="rotate(42 60 60)" stroke-opacity="0.20" stroke-width="0.72"/><rect x="45.25" y="45.25" width="29.51" height="29.51" rx="1.8" transform="rotate(49 60 60)" stroke-opacity="0.12" stroke-width="0.70"/><rect x="47.61" y="47.61" width="24.79" height="24.79" rx="1.5" transform="rotate(56 60 60)" stroke-opacity="0.12" stroke-width="0.70"/><rect x="49.59" y="49.59" width="20.82" height="20.82" rx="1.2" transform="rotate(63 60 60)" stroke-opacity="0.12" stroke-width="0.70"/></g>
<g fill="none" stroke="url(#ring)"><rect x="18.00" y="18.00" width="84.00" height="84.00" rx="5.0" transform="rotate(7 60 60)" stroke-opacity="0.70" stroke-width="1.62"/><rect x="24.72" y="24.72" width="70.56" height="70.56" rx="4.2" transform="rotate(14 60 60)" stroke-opacity="0.60" stroke-width="1.44"/><rect x="30.36" y="30.36" width="59.27" height="59.27" rx="3.6" transform="rotate(21 60 60)" stroke-opacity="0.50" stroke-width="1.26"/><rect x="35.11" y="35.11" width="49.79" height="49.79" rx="3.0" transform="rotate(28 60 60)" stroke-opacity="0.40" stroke-width="1.08"/><rect x="39.09" y="39.09" width="41.82" height="41.82" rx="2.5" transform="rotate(35 60 60)" stroke-opacity="0.30" stroke-width="0.90"/><rect x="42.44" y="42.44" width="35.13" height="35.13" rx="2.1" transform="rotate(42 60 60)" stroke-opacity="0.20" stroke-width="0.72"/><rect x="45.25" y="45.25" width="29.51" height="29.51" rx="1.8" transform="rotate(49 60 60)" stroke-opacity="0.12" stroke-width="0.70"/><rect x="47.61" y="47.61" width="24.79" height="24.79" rx="1.5" transform="rotate(56 60 60)" stroke-opacity="0.12" stroke-width="0.70"/><rect x="49.59" y="49.59" width="20.82" height="20.82" rx="1.2" transform="rotate(63 60 60)" stroke-opacity="0.12" stroke-width="0.70"/></g>
<circle cx="60" cy="62" r="40" fill="url(#aura)"/>
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<path d="M108.0 60.0 L107.9 62.4 L107.4 64.7 L106.7 66.9 L105.8 69.0 L104.6 70.9 L103.2 72.6 L101.7 74.2 L100.0 75.5 L98.2 76.5 L96.4 77.4 L94.5 78.0 L92.6 78.4 L90.7 78.6 L88.9 78.7 L87.0 78.5 L85.2 78.3 L83.5 77.8 L81.8 77.3 L80.2 76.7 L78.6 76.0 L77.1 75.2 L75.6 74.3 L74.2 73.4 L72.8 72.4 L71.5 71.4 L70.2 70.3 L69.0 69.3 L67.8 68.1 L66.6 67.0 L65.5 65.9 L64.4 64.7 L63.3 63.5 L62.2 62.4 L61.1 61.2 L60.0 60.0 L58.9 58.8 L57.8 57.6 L56.7 56.5 L55.6 55.3 L54.5 54.1 L53.4 53.0 L52.2 51.9 L51.0 50.7 L49.8 49.7 L48.5 48.6 L47.2 47.6 L45.8 46.6 L44.4 45.7 L42.9 44.8 L41.4 44.0 L39.8 43.3 L38.2 42.7 L36.5 42.2 L34.8 41.7 L33.0 41.5 L31.1 41.3 L29.3 41.4 L27.4 41.6 L25.5 42.0 L23.6 42.6 L21.8 43.5 L20.0 44.5 L18.3 45.8 L16.8 47.4 L15.4 49.1 L14.2 51.0 L13.3 53.1 L12.6 55.3 L12.1 57.6 L12.0 60.0 L12.1 62.4 L12.6 64.7 L13.3 66.9 L14.2 69.0 L15.4 70.9 L16.8 72.6 L18.3 74.2 L20.0 75.5 L21.8 76.5 L23.6 77.4 L25.5 78.0 L27.4 78.4 L29.3 78.6 L31.1 78.7 L33.0 78.5 L34.8 78.3 L36.5 77.8 L38.2 77.3 L39.8 76.7 L41.4 76.0 L42.9 75.2 L44.4 74.3 L45.8 73.4 L47.2 72.4 L48.5 71.4 L49.8 70.3 L51.0 69.3 L52.2 68.1 L53.4 67.0 L54.5 65.9 L55.6 64.7 L56.7 63.5 L57.8 62.4 L58.9 61.2 L60.0 60.0 L61.1 58.8 L62.2 57.6 L63.3 56.5 L64.4 55.3 L65.5 54.1 L66.6 53.0 L67.8 51.9 L69.0 50.7 L70.2 49.7 L71.5 48.6 L72.8 47.6 L74.2 46.6 L75.6 45.7 L77.1 44.8 L78.6 44.0 L80.2 43.3 L81.8 42.7 L83.5 42.2 L85.2 41.7 L87.0 41.5 L88.9 41.3 L90.7 41.4 L92.6 41.6 L94.5 42.0 L96.4 42.6 L98.2 43.5 L100.0 44.5 L101.7 45.8 L103.2 47.4 L104.6 49.1 L105.8 51.0 L106.7 53.1 L107.4 55.3 L107.9 57.6 L108.0 60.0z" stroke="url(#inf)" stroke-width="10" opacity=".55" filter="url(#blur6)"/>
<path d="M108.0 60.0 L107.9 62.4 L107.4 64.7 L106.7 66.9 L105.8 69.0 L104.6 70.9 L103.2 72.6 L101.7 74.2 L100.0 75.5 L98.2 76.5 L96.4 77.4 L94.5 78.0 L92.6 78.4 L90.7 78.6 L88.9 78.7 L87.0 78.5 L85.2 78.3 L83.5 77.8 L81.8 77.3 L80.2 76.7 L78.6 76.0 L77.1 75.2 L75.6 74.3 L74.2 73.4 L72.8 72.4 L71.5 71.4 L70.2 70.3 L69.0 69.3 L67.8 68.1 L66.6 67.0 L65.5 65.9 L64.4 64.7 L63.3 63.5 L62.2 62.4 L61.1 61.2 L60.0 60.0 L58.9 58.8 L57.8 57.6 L56.7 56.5 L55.6 55.3 L54.5 54.1 L53.4 53.0 L52.2 51.9 L51.0 50.7 L49.8 49.7 L48.5 48.6 L47.2 47.6 L45.8 46.6 L44.4 45.7 L42.9 44.8 L41.4 44.0 L39.8 43.3 L38.2 42.7 L36.5 42.2 L34.8 41.7 L33.0 41.5 L31.1 41.3 L29.3 41.4 L27.4 41.6 L25.5 42.0 L23.6 42.6 L21.8 43.5 L20.0 44.5 L18.3 45.8 L16.8 47.4 L15.4 49.1 L14.2 51.0 L13.3 53.1 L12.6 55.3 L12.1 57.6 L12.0 60.0 L12.1 62.4 L12.6 64.7 L13.3 66.9 L14.2 69.0 L15.4 70.9 L16.8 72.6 L18.3 74.2 L20.0 75.5 L21.8 76.5 L23.6 77.4 L25.5 78.0 L27.4 78.4 L29.3 78.6 L31.1 78.7 L33.0 78.5 L34.8 78.3 L36.5 77.8 L38.2 77.3 L39.8 76.7 L41.4 76.0 L42.9 75.2 L44.4 74.3 L45.8 73.4 L47.2 72.4 L48.5 71.4 L49.8 70.3 L51.0 69.3 L52.2 68.1 L53.4 67.0 L54.5 65.9 L55.6 64.7 L56.7 63.5 L57.8 62.4 L58.9 61.2 L60.0 60.0 L61.1 58.8 L62.2 57.6 L63.3 56.5 L64.4 55.3 L65.5 54.1 L66.6 53.0 L67.8 51.9 L69.0 50.7 L70.2 49.7 L71.5 48.6 L72.8 47.6 L74.2 46.6 L75.6 45.7 L77.1 44.8 L78.6 44.0 L80.2 43.3 L81.8 42.7 L83.5 42.2 L85.2 41.7 L87.0 41.5 L88.9 41.3 L90.7 41.4 L92.6 41.6 L94.5 42.0 L96.4 42.6 L98.2 43.5 L100.0 44.5 L101.7 45.8 L103.2 47.4 L104.6 49.1 L105.8 51.0 L106.7 53.1 L107.4 55.3 L107.9 57.6 L108.0 60.0z" stroke="url(#inf)" stroke-width="6.4"/><path d="M108.0 60.0 L107.9 62.4 L107.4 64.7 L106.7 66.9 L105.8 69.0 L104.6 70.9 L103.2 72.6 L101.7 74.2 L100.0 75.5 L98.2 76.5 L96.4 77.4 L94.5 78.0 L92.6 78.4 L90.7 78.6 L88.9 78.7 L87.0 78.5 L85.2 78.3 L83.5 77.8 L81.8 77.3 L80.2 76.7 L78.6 76.0 L77.1 75.2 L75.6 74.3 L74.2 73.4 L72.8 72.4 L71.5 71.4 L70.2 70.3 L69.0 69.3 L67.8 68.1 L66.6 67.0 L65.5 65.9 L64.4 64.7 L63.3 63.5 L62.2 62.4 L61.1 61.2 L60.0 60.0 L58.9 58.8 L57.8 57.6 L56.7 56.5 L55.6 55.3 L54.5 54.1 L53.4 53.0 L52.2 51.9 L51.0 50.7 L49.8 49.7 L48.5 48.6 L47.2 47.6 L45.8 46.6 L44.4 45.7 L42.9 44.8 L41.4 44.0 L39.8 43.3 L38.2 42.7 L36.5 42.2 L34.8 41.7 L33.0 41.5 L31.1 41.3 L29.3 41.4 L27.4 41.6 L25.5 42.0 L23.6 42.6 L21.8 43.5 L20.0 44.5 L18.3 45.8 L16.8 47.4 L15.4 49.1 L14.2 51.0 L13.3 53.1 L12.6 55.3 L12.1 57.6 L12.0 60.0 L12.1 62.4 L12.6 64.7 L13.3 66.9 L14.2 69.0 L15.4 70.9 L16.8 72.6 L18.3 74.2 L20.0 75.5 L21.8 76.5 L23.6 77.4 L25.5 78.0 L27.4 78.4 L29.3 78.6 L31.1 78.7 L33.0 78.5 L34.8 78.3 L36.5 77.8 L38.2 77.3 L39.8 76.7 L41.4 76.0 L42.9 75.2 L44.4 74.3 L45.8 73.4 L47.2 72.4 L48.5 71.4 L49.8 70.3 L51.0 69.3 L52.2 68.1 L53.4 67.0 L54.5 65.9 L55.6 64.7 L56.7 63.5 L57.8 62.4 L58.9 61.2 L60.0 60.0 L61.1 58.8 L62.2 57.6 L63.3 56.5 L64.4 55.3 L65.5 54.1 L66.6 53.0 L67.8 51.9 L69.0 50.7 L70.2 49.7 L71.5 48.6 L72.8 47.6 L74.2 46.6 L75.6 45.7 L77.1 44.8 L78.6 44.0 L80.2 43.3 L81.8 42.7 L83.5 42.2 L85.2 41.7 L87.0 41.5 L88.9 41.3 L90.7 41.4 L92.6 41.6 L94.5 42.0 L96.4 42.6 L98.2 43.5 L100.0 44.5 L101.7 45.8 L103.2 47.4 L104.6 49.1 L105.8 51.0 L106.7 53.1 L107.4 55.3 L107.9 57.6 L108.0 60.0z" stroke="#fff" stroke-opacity=".75" stroke-width="1.5"/>
<path d="M93.0 60.0 L92.9 61.6 L92.6 63.2 L92.1 64.7 L91.5 66.2 L90.7 67.5 L89.7 68.7 L88.6 69.7 L87.5 70.6 L86.3 71.4 L85.0 71.9 L83.7 72.4 L82.4 72.7 L81.1 72.8 L79.8 72.8 L78.6 72.7 L77.3 72.6 L76.1 72.3 L75.0 71.9 L73.9 71.5 L72.8 71.0 L71.7 70.4 L70.7 69.8 L69.7 69.2 L68.8 68.5 L67.9 67.8 L67.0 67.1 L66.2 66.4 L65.4 65.6 L64.6 64.8 L63.8 64.0 L63.0 63.2 L62.2 62.4 L61.5 61.6 L60.7 60.8 L60.0 60.0 L59.3 59.2 L58.5 58.4 L57.8 57.6 L57.0 56.8 L56.2 56.0 L55.4 55.2 L54.6 54.4 L53.8 53.6 L53.0 52.9 L52.1 52.2 L51.2 51.5 L50.3 50.8 L49.3 50.2 L48.3 49.6 L47.2 49.0 L46.1 48.5 L45.0 48.1 L43.9 47.7 L42.7 47.4 L41.4 47.3 L40.2 47.2 L38.9 47.2 L37.6 47.3 L36.3 47.6 L35.0 48.1 L33.7 48.6 L32.5 49.4 L31.4 50.3 L30.3 51.3 L29.3 52.5 L28.5 53.8 L27.9 55.3 L27.4 56.8 L27.1 58.4 L27.0 60.0 L27.1 61.6 L27.4 63.2 L27.9 64.7 L28.5 66.2 L29.3 67.5 L30.3 68.7 L31.4 69.7 L32.5 70.6 L33.7 71.4 L35.0 71.9 L36.3 72.4 L37.6 72.7 L38.9 72.8 L40.2 72.8 L41.4 72.7 L42.7 72.6 L43.9 72.3 L45.0 71.9 L46.1 71.5 L47.2 71.0 L48.3 70.4 L49.3 69.8 L50.3 69.2 L51.2 68.5 L52.1 67.8 L53.0 67.1 L53.8 66.4 L54.6 65.6 L55.4 64.8 L56.2 64.0 L57.0 63.2 L57.8 62.4 L58.5 61.6 L59.3 60.8 L60.0 60.0 L60.7 59.2 L61.5 58.4 L62.2 57.6 L63.0 56.8 L63.8 56.0 L64.6 55.2 L65.4 54.4 L66.2 53.6 L67.0 52.9 L67.9 52.2 L68.8 51.5 L69.7 50.8 L70.7 50.2 L71.7 49.6 L72.8 49.0 L73.9 48.5 L75.0 48.1 L76.1 47.7 L77.3 47.4 L78.6 47.3 L79.8 47.2 L81.1 47.2 L82.4 47.3 L83.7 47.6 L85.0 48.1 L86.3 48.6 L87.5 49.4 L88.6 50.3 L89.7 51.3 L90.7 52.5 L91.5 53.8 L92.1 55.3 L92.6 56.8 L92.9 58.4 L93.0 60.0z" stroke="url(#inf)" stroke-width="3.2" opacity=".75"/><path d="M79.0 60.0 L78.9 60.9 L78.8 61.9 L78.5 62.7 L78.1 63.6 L77.6 64.3 L77.1 65.0 L76.5 65.6 L75.8 66.1 L75.1 66.5 L74.4 66.9 L73.7 67.1 L72.9 67.3 L72.2 67.4 L71.4 67.4 L70.7 67.3 L70.0 67.2 L69.3 67.1 L68.6 66.9 L68.0 66.6 L67.4 66.3 L66.7 66.0 L66.2 65.7 L65.6 65.3 L65.1 64.9 L64.6 64.5 L64.0 64.1 L63.6 63.7 L63.1 63.2 L62.6 62.8 L62.2 62.3 L61.7 61.9 L61.3 61.4 L60.9 60.9 L60.4 60.5 L60.0 60.0 L59.6 59.5 L59.1 59.1 L58.7 58.6 L58.3 58.1 L57.8 57.7 L57.4 57.2 L56.9 56.8 L56.4 56.3 L56.0 55.9 L55.4 55.5 L54.9 55.1 L54.4 54.7 L53.8 54.3 L53.3 54.0 L52.6 53.7 L52.0 53.4 L51.4 53.1 L50.7 52.9 L50.0 52.8 L49.3 52.7 L48.6 52.6 L47.8 52.6 L47.1 52.7 L46.3 52.9 L45.6 53.1 L44.9 53.5 L44.2 53.9 L43.5 54.4 L42.9 55.0 L42.4 55.7 L41.9 56.4 L41.5 57.3 L41.2 58.1 L41.1 59.1 L41.0 60.0 L41.1 60.9 L41.2 61.9 L41.5 62.7 L41.9 63.6 L42.4 64.3 L42.9 65.0 L43.5 65.6 L44.2 66.1 L44.9 66.5 L45.6 66.9 L46.3 67.1 L47.1 67.3 L47.8 67.4 L48.6 67.4 L49.3 67.3 L50.0 67.2 L50.7 67.1 L51.4 66.9 L52.0 66.6 L52.6 66.3 L53.3 66.0 L53.8 65.7 L54.4 65.3 L54.9 64.9 L55.4 64.5 L56.0 64.1 L56.4 63.7 L56.9 63.2 L57.4 62.8 L57.8 62.3 L58.3 61.9 L58.7 61.4 L59.1 60.9 L59.6 60.5 L60.0 60.0 L60.4 59.5 L60.9 59.1 L61.3 58.6 L61.7 58.1 L62.2 57.7 L62.6 57.2 L63.1 56.8 L63.6 56.3 L64.0 55.9 L64.6 55.5 L65.1 55.1 L65.6 54.7 L66.2 54.3 L66.7 54.0 L67.4 53.7 L68.0 53.4 L68.6 53.1 L69.3 52.9 L70.0 52.8 L70.7 52.7 L71.4 52.6 L72.2 52.6 L72.9 52.7 L73.7 52.9 L74.4 53.1 L75.1 53.5 L75.8 53.9 L76.5 54.4 L77.1 55.0 L77.6 55.7 L78.1 56.4 L78.5 57.3 L78.8 58.1 L78.9 59.1 L79.0 60.0z" stroke="url(#inf)" stroke-width="1.8" opacity=".5"/></g>
<g transform="translate(60 62) scale(.5) translate(-50 -50)">
<path d="M20 94H80V84C80 72 76 62 71 54C84 46 88 30 80 20C74 12 64 9 55 11L49 2L42 12C30 18 19 30 17 45L14 55C14 61 19 64 24 61L34 53C39 51 42 53 39 58C32 66 24 76 20 94Z" fill="#22d3ee" opacity=".8" transform="translate(-3 0)" filter="url(#blur1)"/><path d="M20 94H80V84C80 72 76 62 71 54C84 46 88 30 80 20C74 12 64 9 55 11L49 2L42 12C30 18 19 30 17 45L14 55C14 61 19 64 24 61L34 53C39 51 42 53 39 58C32 66 24 76 20 94Z" fill="#f0abfc" opacity=".8" transform="translate(3 0)" filter="url(#blur1)"/>
<path d="M20 94H80V84C80 72 76 62 71 54C84 46 88 30 80 20C74 12 64 9 55 11L49 2L42 12C30 18 19 30 17 45L14 55C14 61 19 64 24 61L34 53C39 51 42 53 39 58C32 66 24 76 20 94Z" fill="url(#knight)" stroke="#fff" stroke-width="1.5" stroke-opacity=".9"/>
<path d="M30 40C34 36 40 34 45 35" stroke="#2e1065" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="37" cy="40" r="3.2" fill="#2e1065"/>
<path d="M52 14C56 24 56 34 50 44M62 18C68 28 66 40 60 48" stroke="#a78bfa" stroke-width="2.4" fill="none" stroke-linecap="round"/>
<rect x="18" y="86" width="64" height="9" rx="3" fill="url(#knight)" stroke="#fff" stroke-opacity=".9"/></g>
<path d="M18 19Q18 22 21 22Q18 22 18 25Q18 22 15 22Q18 22 18 19z" fill="#fff" opacity="0.9"/><path d="M102 94.8Q102 98 105.2 98Q102 98 102 101.2Q102 98 98.8 98Q102 98 102 94.8z" fill="#e9d5ff" opacity="0.9"/><path d="M100 22Q100 24 102 24Q100 24 100 26Q100 24 98 24Q100 24 100 22z" fill="#a5f3fc" opacity="0.8"/><path d="M20 94.2Q20 96 21.8 96Q20 96 20 97.8Q20 96 18.2 96Q20 96 20 94.2z" fill="#fff" opacity="0.7"/>''', defs='''
<radialGradient id="bg" cx=".5" cy=".5" r=".75"><stop offset="0" stop-color="#4c1d95"/><stop offset=".55" stop-color="#1e0b4b"/><stop offset="1" stop-color="#03010c"/></radialGradient>
<linearGradient id="ring" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#e879f9"/></linearGradient>
<linearGradient id="inf" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset=".5" stop-color="#a78bfa"/><stop offset="1" stop-color="#f0abfc"/></linearGradient>
<radialGradient id="aura"><stop offset="0" stop-color="#e9d5ff" stop-opacity=".75"/><stop offset=".5" stop-color="#a78bfa" stop-opacity=".25"/><stop offset="1" stop-color="#a78bfa" stop-opacity="0"/></radialGradient>
<linearGradient id="knight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#d8c8ff"/></linearGradient>''')
print(sorted(p.name for p in OUT.glob("*.svg")))
