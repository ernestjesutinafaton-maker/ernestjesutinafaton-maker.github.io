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
# 3 Le Monde d'Ernest : île flottante, tour, arbre, cascade
svg("monde", "#60cbff", "#1e3a9f", f'''
<defs><linearGradient id="rockL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a6a45"/><stop offset="1" stop-color="#4a3022"/></linearGradient>
<linearGradient id="rockR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c08556"/><stop offset="1" stop-color="#5e3d2a"/></linearGradient>
<linearGradient id="grass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#86efac"/><stop offset="1" stop-color="#22c55e"/></linearGradient></defs>
<circle cx="96" cy="26" r="9" fill="#fff7c2" filter="url(#glow)"/>
<path d="M14 40q4-8 12-6q4-6 12 0q8-2 8 6z" fill="#fff" opacity=".9"/><path d="M84 92q4-6 10-4q4-5 10 0q6 0 6 4z" fill="#fff" opacity=".7"/>
<g filter="url(#glow)"><path d="M18 62L60 80V110L46 98L36 84L26 74Z" fill="url(#rockL)"/><path d="M102 62L60 80V110L74 98L84 84L94 74Z" fill="url(#rockR)"/>
<path d="M18 62L60 44L102 62L60 80Z" fill="url(#grass)"/><path d="M18 62L60 80L102 62" fill="none" stroke="#15803d" stroke-width="2" stroke-linejoin="round"/></g>
<path d="M92 66q5 8 3 22" fill="none" stroke="#bae6fd" stroke-width="3.5" stroke-linecap="round" opacity=".95"/>
<rect x="63" y="42" width="11" height="18" fill="#f5f5f4"/><rect x="63" y="42" width="5" height="18" fill="#d6d3d1"/><path d="M60 43L68.5 28L77 43Z" fill="#ef4444"/><rect x="67" y="49" width="3" height="5" rx="1" fill="#1e3a9f"/>
<rect x="38" y="56" width="3.5" height="8" fill="#78350f"/><circle cx="39.5" cy="50" r="8.5" fill="#15803d"/><circle cx="34" cy="55" r="5.5" fill="#22c55e"/><circle cx="44" cy="53" r="5" fill="#4ade80"/>''')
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
# 17 Échec et Abyme : le cavalier au centre d'infinis qui s'emboîtent (mise en abyme)
svg("echec-abyme", "#3b1a7a", "#04010f", f'''
<defs><linearGradient id="inf" x1="0" x2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#f0abfc"/></linearGradient></defs>
<g fill="none" stroke="url(#inf)" stroke-linecap="round" stroke-linejoin="round" filter="url(#glow)">
<path d="M108.0 60.0 L107.8 62.9 L107.2 65.7 L106.3 68.3 L105.0 70.8 L103.5 72.9 L101.7 74.8 L99.7 76.4 L97.6 77.6 L95.5 78.5 L93.3 79.1 L91.0 79.4 L88.9 79.5 L86.7 79.3 L84.6 79.0 L82.6 78.4 L80.7 77.7 L78.8 76.8 L77.1 75.9 L75.3 74.8 L73.7 73.7 L72.1 72.4 L70.6 71.2 L69.2 69.9 L67.8 68.5 L66.4 67.1 L65.1 65.7 L63.8 64.3 L62.5 62.9 L61.3 61.4 L60.0 60.0 L58.7 58.6 L57.5 57.1 L56.2 55.7 L54.9 54.3 L53.6 52.9 L52.2 51.5 L50.8 50.1 L49.4 48.8 L47.9 47.6 L46.3 46.3 L44.7 45.2 L42.9 44.1 L41.2 43.2 L39.3 42.3 L37.4 41.6 L35.4 41.0 L33.3 40.7 L31.1 40.5 L29.0 40.6 L26.7 40.9 L24.5 41.5 L22.4 42.4 L20.3 43.6 L18.3 45.2 L16.5 47.1 L15.0 49.2 L13.7 51.7 L12.8 54.3 L12.2 57.1 L12.0 60.0 L12.2 62.9 L12.8 65.7 L13.7 68.3 L15.0 70.8 L16.5 72.9 L18.3 74.8 L20.3 76.4 L22.4 77.6 L24.5 78.5 L26.7 79.1 L29.0 79.4 L31.1 79.5 L33.3 79.3 L35.4 79.0 L37.4 78.4 L39.3 77.7 L41.2 76.8 L42.9 75.9 L44.7 74.8 L46.3 73.7 L47.9 72.4 L49.4 71.2 L50.8 69.9 L52.2 68.5 L53.6 67.1 L54.9 65.7 L56.2 64.3 L57.5 62.9 L58.7 61.4 L60.0 60.0 L61.3 58.6 L62.5 57.1 L63.8 55.7 L65.1 54.3 L66.4 52.9 L67.8 51.5 L69.2 50.1 L70.6 48.8 L72.1 47.6 L73.7 46.3 L75.3 45.2 L77.1 44.1 L78.8 43.2 L80.7 42.3 L82.6 41.6 L84.6 41.0 L86.7 40.7 L88.9 40.5 L91.0 40.6 L93.3 40.9 L95.5 41.5 L97.6 42.4 L99.7 43.6 L101.7 45.2 L103.5 47.1 L105.0 49.2 L106.3 51.7 L107.2 54.3 L107.8 57.1 L108.0 60.0z" stroke-width="6"/><path d="M93.0 60.0 L92.9 62.0 L92.5 63.9 L91.8 65.7 L90.9 67.4 L89.9 68.9 L88.6 70.2 L87.3 71.3 L85.9 72.1 L84.4 72.7 L82.9 73.1 L81.3 73.4 L79.8 73.4 L78.4 73.3 L76.9 73.0 L75.6 72.7 L74.2 72.2 L72.9 71.6 L71.7 70.9 L70.6 70.2 L69.4 69.4 L68.4 68.6 L67.3 67.7 L66.3 66.8 L65.4 65.9 L64.4 64.9 L63.5 63.9 L62.6 63.0 L61.7 62.0 L60.9 61.0 L60.0 60.0 L59.1 59.0 L58.3 58.0 L57.4 57.0 L56.5 56.1 L55.6 55.1 L54.6 54.1 L53.7 53.2 L52.7 52.3 L51.6 51.4 L50.6 50.6 L49.4 49.8 L48.3 49.1 L47.1 48.4 L45.8 47.8 L44.4 47.4 L43.1 47.0 L41.6 46.7 L40.2 46.6 L38.7 46.6 L37.1 46.9 L35.6 47.3 L34.1 47.9 L32.7 48.7 L31.4 49.8 L30.1 51.1 L29.1 52.6 L28.2 54.3 L27.5 56.1 L27.1 58.0 L27.0 60.0 L27.1 62.0 L27.5 63.9 L28.2 65.7 L29.1 67.4 L30.1 68.9 L31.4 70.2 L32.7 71.3 L34.1 72.1 L35.6 72.7 L37.1 73.1 L38.7 73.4 L40.2 73.4 L41.6 73.3 L43.1 73.0 L44.4 72.7 L45.8 72.2 L47.1 71.6 L48.3 70.9 L49.4 70.2 L50.6 69.4 L51.6 68.6 L52.7 67.7 L53.7 66.8 L54.6 65.9 L55.6 64.9 L56.5 63.9 L57.4 63.0 L58.3 62.0 L59.1 61.0 L60.0 60.0 L60.9 59.0 L61.7 58.0 L62.6 57.0 L63.5 56.1 L64.4 55.1 L65.4 54.1 L66.3 53.2 L67.3 52.3 L68.4 51.4 L69.4 50.6 L70.6 49.8 L71.7 49.1 L72.9 48.4 L74.2 47.8 L75.6 47.4 L76.9 47.0 L78.4 46.7 L79.8 46.6 L81.3 46.6 L82.9 46.9 L84.4 47.3 L85.9 47.9 L87.3 48.7 L88.6 49.8 L89.9 51.1 L90.9 52.6 L91.8 54.3 L92.5 56.1 L92.9 58.0 L93.0 60.0z" stroke-width="3.6" opacity=".65"/><path d="M79.0 60.0 L78.9 61.1 L78.7 62.2 L78.3 63.3 L77.8 64.3 L77.2 65.1 L76.5 65.9 L75.7 66.5 L74.9 67.0 L74.0 67.3 L73.2 67.6 L72.3 67.7 L71.4 67.7 L70.6 67.7 L69.8 67.5 L69.0 67.3 L68.2 67.0 L67.5 66.7 L66.7 66.3 L66.1 65.9 L65.4 65.4 L64.8 64.9 L64.2 64.4 L63.6 63.9 L63.1 63.4 L62.5 62.8 L62.0 62.3 L61.5 61.7 L61.0 61.1 L60.5 60.6 L60.0 60.0 L59.5 59.4 L59.0 58.9 L58.5 58.3 L58.0 57.7 L57.5 57.2 L56.9 56.6 L56.4 56.1 L55.8 55.6 L55.2 55.1 L54.6 54.6 L53.9 54.1 L53.3 53.7 L52.5 53.3 L51.8 53.0 L51.0 52.7 L50.2 52.5 L49.4 52.3 L48.6 52.3 L47.7 52.3 L46.8 52.4 L46.0 52.7 L45.1 53.0 L44.3 53.5 L43.5 54.1 L42.8 54.9 L42.2 55.7 L41.7 56.7 L41.3 57.8 L41.1 58.9 L41.0 60.0 L41.1 61.1 L41.3 62.2 L41.7 63.3 L42.2 64.3 L42.8 65.1 L43.5 65.9 L44.3 66.5 L45.1 67.0 L46.0 67.3 L46.8 67.6 L47.7 67.7 L48.6 67.7 L49.4 67.7 L50.2 67.5 L51.0 67.3 L51.8 67.0 L52.5 66.7 L53.3 66.3 L53.9 65.9 L54.6 65.4 L55.2 64.9 L55.8 64.4 L56.4 63.9 L56.9 63.4 L57.5 62.8 L58.0 62.3 L58.5 61.7 L59.0 61.1 L59.5 60.6 L60.0 60.0 L60.5 59.4 L61.0 58.9 L61.5 58.3 L62.0 57.7 L62.5 57.2 L63.1 56.6 L63.6 56.1 L64.2 55.6 L64.8 55.1 L65.4 54.6 L66.1 54.1 L66.7 53.7 L67.5 53.3 L68.2 53.0 L69.0 52.7 L69.8 52.5 L70.6 52.3 L71.4 52.3 L72.3 52.3 L73.2 52.4 L74.0 52.7 L74.9 53.0 L75.7 53.5 L76.5 54.1 L77.2 54.9 L77.8 55.7 L78.3 56.7 L78.7 57.8 L78.9 58.9 L79.0 60.0z" stroke-width="2.2" opacity=".4"/></g>
<g transform="translate(60 62) scale(.5) translate(-50 -50)"><path d="M20 94H80V84C80 72 76 62 71 54C84 46 88 30 80 20C74 12 64 9 55 11L49 2L42 12C30 18 19 30 17 45L14 55C14 61 19 64 24 61L34 53C39 51 42 53 39 58C32 66 24 76 20 94Z" fill="#fff" stroke="#0b0420" stroke-width="5" stroke-linejoin="round" paint-order="stroke"/>
<path d="M30 40C34 36 40 34 45 35" stroke="#0b0420" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="37" cy="40" r="3.2" fill="#0b0420"/><path d="M52 14C56 24 56 34 50 44M62 18C68 28 66 40 60 48" stroke="#c4b5fd" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="18" y="86" width="64" height="9" rx="3" fill="#fff" stroke="#0b0420" stroke-width="4" paint-order="stroke"/></g>''')
print(sorted(p.name for p in OUT.glob("*.svg")))
