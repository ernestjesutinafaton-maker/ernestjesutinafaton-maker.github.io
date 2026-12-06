/* =========================================================================
   Les pièces : un jeu dessiné pour ce site (formes simples, style diagramme).
   Les mêmes dessins servent deux fois : en SVG dans les échiquiers des « cases »
   (un sprite <symbol> par pièce), et en image dans la texture du shader de la chute.
   ========================================================================= */

// Couleurs des pièces : ivoire cerné d'encre pour les Blancs, ébène avec des détails clairs pour les Noirs.
const TEINTES = {
  w: { corps: "#f3ead6", trait: "#1c1611", detail: "#1c1611" },
  b: { corps: "#241e19", trait: "#0b0907", detail: "#e6d8bb" }
};

// Chaque pièce : des formes pleines (corps) et des traits de détail. viewBox 0 0 45 45.
const FORMES = {
  p: {
    corps: [
      '<circle cx="22.5" cy="12.6" r="5"/>',
      '<path d="M16 19.4h13l-1.3 3.1H17.3z"/>',
      '<path d="M18.2 22.5c0 5-2.7 8-4.7 11.5h18c-2-3.5-4.7-6.5-4.7-11.5z"/>',
      '<rect x="11" y="34" width="23" height="4.6" rx="1.6"/>'
    ],
    details: []
  },
  r: {
    corps: [
      '<path d="M12 9h4.5v3h3.7V9h4.6v3h3.7V9H33v7.5H12z"/>',
      '<path d="M13 16.5h19l-1.5 3h-16z"/>',
      '<path d="M15 19.5h15l1.5 14h-18z"/>',
      '<rect x="11" y="33.5" width="23" height="5" rx="1.6"/>'
    ],
    details: ['<path d="M15.6 23h13.8"/>']
  },
  b: {
    corps: [
      '<circle cx="22.5" cy="7.3" r="2.4"/>',
      '<path d="M22.5 9.7c-6.5 4.8-6.7 11.8-4.3 15.3h8.6c2.4-3.5 2.2-10.5-4.3-15.3z"/>',
      '<rect x="16.5" y="25" width="12" height="3" rx="1"/>',
      '<path d="M18.5 28c0 2.5-2.5 4.5-4 6h16c-1.5-1.5-4-3.5-4-6z"/>',
      '<rect x="11" y="34" width="23" height="4.6" rx="1.6"/>'
    ],
    details: ['<path d="M20.6 15.6l4.4 4.3"/>']
  },
  n: {
    corps: [
      '<path d="M14.5 34c0-6 2-9.5 5-12.5-2.5.3-4.7 1.1-6.5 2.1-2 1-3.6-.4-3-2.6.8-3.4 3.2-7.4 6.5-9.8l.5-3.4 3 2.4c7-.2 11.5 5.3 12 12.8.3 4.5-.5 8-1.2 11z"/>',
      '<rect x="11" y="34" width="23" height="4.6" rx="1.6"/>'
    ],
    details: [
      '<path d="M24.4 12.8c3.2 2.5 4.6 6.3 4.6 11.2"/>',
      '<circle cx="18.4" cy="15.3" r="1.1" class="plein"/>'
    ]
  },
  q: {
    corps: [
      '<path d="M13.5 33l-3-18.5 5 8.5.5-11.5 4 10.5 2.5-12.5 2.5 12.5 4-10.5.5 11.5 5-8.5-3 18.5z"/>',
      '<circle cx="10.5" cy="13" r="2"/>',
      '<circle cx="16" cy="10" r="2"/>',
      '<circle cx="22.5" cy="8" r="2"/>',
      '<circle cx="29" cy="10" r="2"/>',
      '<circle cx="34.5" cy="13" r="2"/>',
      '<rect x="11" y="33" width="23" height="5.6" rx="1.6"/>'
    ],
    details: ['<path d="M14.2 29.5h16.6"/>']
  },
  k: {
    corps: [
      '<path d="M21.2 3.4h2.6v2.8h2.7v2.6h-2.7V12h-2.6V8.8h-2.7V6.2h2.7z"/>',
      '<path d="M12.5 33l1.3-8c-4.3-3-3.8-10 1.7-10.5 3-.3 5.5 2 7 4.5 1.5-2.5 4-4.8 7-4.5 5.5.5 6 7.5 1.7 10.5l1.3 8z"/>',
      '<path d="M22.5 19.2c-1.6-3-1.6-5.6 0-7.2 1.6 1.6 1.6 4.2 0 7.2z"/>',
      '<rect x="11" y="33" width="23" height="5.6" rx="1.6"/>'
    ],
    details: ['<path d="M14.4 28.6h16.2"/>']
  }
};

export const TYPES = ["k", "q", "r", "b", "n", "p"];

function dessin(couleur, type) {
  const t = TEINTES[couleur], f = FORMES[type];
  const corps = f.corps.join("");
  const details = f.details.map(d => d.replace('class="plein"', `fill="${t.detail}" stroke="none"`)).join("");
  return `<g fill="${t.corps}" stroke="${t.trait}" stroke-width="1.5" stroke-linejoin="round">${corps}</g>` +
    (details ? `<g fill="none" stroke="${t.detail}" stroke-width="1.3" stroke-linecap="round">${details}</g>` : "");
}

/** Ajoute à la page le sprite SVG des 12 pièces (symboles #p-wk, #p-bq…). */
export function installerSprite() {
  if (document.getElementById("sprite-pieces")) return;
  let symboles = "";
  for (const c of ["w", "b"]) for (const ty of TYPES) {
    symboles += `<symbol id="p-${c}${ty}" viewBox="0 0 45 45">${dessin(c, ty)}</symbol>`;
  }
  const div = document.createElement("div");
  div.innerHTML = `<svg id="sprite-pieces" xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${symboles}</svg>`;
  document.body.prepend(div.firstChild);
}

/** Le code SVG d'une pièce, à mettre dans une case. */
export function svgPiece(couleur, type) {
  return `<svg viewBox="0 0 45 45" aria-hidden="true" focusable="false"><use href="#p-${couleur}${type}"/></svg>`;
}

/**
 * Dessine les 12 pièces dans un canvas (6 colonnes × 2 lignes), pour la texture du shader.
 * Colonnes : k q r b n p ; ligne 0 : Blancs, ligne 1 : Noirs. Chaque cellule fait `taille` pixels.
 * (L'ombre portée des pièces est calculée par le shader, à partir du canal alpha.)
 */
export async function atlasPieces(taille = 128) {
  const canvas = document.createElement("canvas");
  canvas.width = taille * 6;
  canvas.height = taille * 2;
  const ctx = canvas.getContext("2d");
  const charger = src => new Promise((ok, ko) => {
    const img = new Image();
    img.onload = () => ok(img);
    img.onerror = ko;
    img.src = src;
  });
  const travaux = [];
  ["w", "b"].forEach((c, ligne) => TYPES.forEach((ty, col) => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}" viewBox="0 0 45 45">${dessin(c, ty)}</svg>`;
    travaux.push(charger("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)).then(img => {
      ctx.drawImage(img, col * taille, ligne * taille, taille, taille);
    }));
  }));
  await Promise.all(travaux);
  return canvas;
}

/** Nom lisible d'une pièce, pour les lecteurs d'écran. */
export function nomPiece(couleur, type, lang) {
  const noms = lang === "en"
    ? { k: "king", q: "queen", r: "rook", b: "bishop", n: "knight", p: "pawn" }
    : { k: "roi", q: "dame", r: "tour", b: "fou", n: "cavalier", p: "pion" };
  const coul = lang === "en"
    ? (couleur === "w" ? "white" : "black")
    : (couleur === "w" ? (type === "q" || type === "r" ? "blanche" : "blanc") : (type === "q" || type === "r" ? "noire" : "noir"));
  return lang === "en" ? `${coul} ${noms[type]}` : `${noms[type]} ${coul}`;
}
