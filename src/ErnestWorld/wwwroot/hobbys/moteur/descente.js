/* =========================================================================
   La chute : un échiquier sans fond, dessiné par un shader WebGL2.

   Chaque case vide contient un autre échiquier, posé dans la case avec une petite marge.
   La caméra plonge vers la case d5 : un étage plus bas, l'échiquier de d5 a exactement
   la taille du précédent, et tout recommence. Comme la géométrie est calculée pour
   chaque pixel (et non pas avec des images), on peut descendre sans fin, sans couture.

   Chaque étage montre une position de la « partie de l'Opéra » (Morphy, Paris 1858) :
   l'étage n est la position après n demi-coups. La case d5 reste vide pendant toute la
   partie : c'est par elle qu'on tombe.
   ========================================================================= */

import { Chess } from "../lib/chess/chess.js";
import { atlasPieces, TYPES } from "./pieces.js";

// Paul Morphy contre le duc de Brunswick et le comte Isouard, Paris, 1858.
export const OPERA = [
  "e4", "e5", "Nf3", "d6", "d4", "Bg4", "dxe5", "Bxf3", "Qxf3", "dxe5", "Bc4", "Nf6",
  "Qb3", "Qe7", "Nc3", "c6", "Bg5", "b5", "Nxb5", "cxb5", "Bxb5+", "Nbd7", "O-O-O", "Rd8",
  "Rxd7", "Rxd7", "Rd1", "Qe6", "Bxd7+", "Nxd7", "Qb8+", "Nxb8", "Rd8#"
];
/** Nombre de positions dans un cycle de la chute (position initiale + 33 demi-coups). */
export const CYCLE = OPERA.length + 1;

/** Les étages où la chute s'arrête : une « case » (un chapitre) à chacun. */
export const ARRETS = [0, 5, 10, 15, 21, 27, 33];

// Les couleurs des cases à chaque arrêt : [claire, foncée]. Entre deux arrêts, on passe de l'une à l'autre.
const PALETTES = [
  ["#d6b68a", "#5c3a25"], // buis et palissandre
  ["#e4dac4", "#2e2823"], // ivoire et ébène
  ["#e6e1c8", "#4f7558"], // l'échiquier vert des tournois
  ["#b6c2cf", "#293950"], // minuit
  ["#e2cfc1", "#74302a"], // sang-de-bœuf
  ["#d8cea4", "#4a5331"], // olive
  ["#e6cc86", "#2a2017"]  // or
];
const TABLE = ["#4a3627", "#2d2017"]; // l'échiquier géant, au-dessus du premier

// Géométrie de l'emboîtement (voir l'explication en tête de fichier).
const MARGE = 0.08;                       // marge autour d'un échiquier posé dans une case
const CIBLE = [3, 4];                     // d5 : colonne d, 5e rangée
const S = 1 / 8;
const R = S * (1 - 2 * MARGE);            // rapport de taille entre deux étages
export const ZOOM_ETAGE = 1 / R;          // ≈ 9,5 : on grossit d'autant à chaque étage
const O = [CIBLE[0] / 8, CIBLE[1] / 8];
const C = [(O[0] + S * MARGE) / (1 - R), (O[1] + S * MARGE) / (1 - R)]; // le point fixe, dans d5

const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
const PAL = PALETTES.map(p => p.map(hex));
const PAL_TABLE = TABLE.map(hex);
const lisse = t => t * t * (3 - 2 * t);
const melange = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

/** Les couleurs [claire, foncée] de l'étage `niveau` (un entier, éventuellement négatif). */
export function palettePour(niveau) {
  if (niveau < 0) return PAL_TABLE;
  const l = niveau % CYCLE;
  for (let i = 0; i < ARRETS.length; i++) {
    const a = ARRETS[i], b = i + 1 < ARRETS.length ? ARRETS[i + 1] : CYCLE;
    if (l < b) {
      const t = lisse((l - a) / (b - a));
      const suivante = PAL[(i + 1) % PAL.length];
      return [melange(PAL[i][0], suivante[0], t), melange(PAL[i][1], suivante[1], t)];
    }
  }
  return PAL[0];
}

/**
 * L'angle de la vue : entre deux arrêts, la chute fait un tour complet en vrille ;
 * à chaque arrêt, l'échiquier est de nouveau droit, Blancs en bas.
 */
export function rotationPour(profondeur) {
  const c = Math.floor(profondeur / CYCLE), l = profondeur - c * CYCLE;
  for (let i = 0; i < ARRETS.length; i++) {
    const a = ARRETS[i], b = i + 1 < ARRETS.length ? ARRETS[i + 1] : CYCLE;
    if (l < b) {
      const t = (l - a) / (b - a);
      return t * t * t * (t * (t * 6 - 15) + 10) * Math.PI * 2;
    }
  }
  return 0;
}

/** Les 34 positions de la partie, en codes 0 (vide), 1-6 (Blancs : k q r b n p), 7-12 (Noirs). */
function positionsOpera() {
  const jeu = new Chess();
  const lignes = [];
  const photo = () => {
    const codes = new Uint8Array(64);
    jeu.board().forEach((rangee, i) => rangee.forEach((p, col) => {
      if (!p) return;
      const rang = 7 - i;
      codes[col + rang * 8] = TYPES.indexOf(p.type) + 1 + (p.color === "b" ? 6 : 0);
    }));
    return codes;
  };
  lignes.push(photo());
  for (const coup of OPERA) { jeu.move(coup); lignes.push(photo()); }
  lignes.push(new Uint8Array(64)); // ligne 34 : un échiquier vide (l'étage au-dessus du premier)
  if (lignes.some(l => l[CIBLE[0] + CIBLE[1] * 8] !== 0)) console.warn("La case d5 devrait rester vide.");
  return lignes;
}

const VERTEX = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAGMENT = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uRes;
uniform vec2 uCentre;
uniform float uF;
uniform int uN;
uniform float uRot;
uniform float uB;
uniform float uTemps;
uniform vec3 uClair[5];
uniform vec3 uFonce[5];
uniform int uPly[5];
uniform sampler2D uPos;
uniform sampler2D uAtlas;
uniform float uAtlasPx;
uniform vec2 uLampe;
out vec4 sortie;

const float MARGE = ${MARGE.toFixed(6)};
const float S = ${S.toFixed(6)};
const float R = ${R.toFixed(6)};
const float K = ${(1 / R).toFixed(6)};
const vec2 O = vec2(${O[0].toFixed(6)}, ${O[1].toFixed(6)});
const vec2 C = vec2(${C[0].toFixed(6)}, ${C[1].toFixed(6)});

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float bruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) { v += a * bruit(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return v;
}

// Le fil du bois : des veines le long des colonnes, différentes d'une case à l'autre.
vec3 bois(vec3 base, vec2 g, float graine, float detail) {
  if (detail <= 0.0) return base;
  vec2 p = g + vec2(graine * 3.7, graine * 1.9);
  float n = fbm(vec2(p.x * 9.0, p.y * 1.4));
  float veines = sin(p.x * 26.0 + n * 6.0) * 0.5 + 0.5;
  float f = 0.93 + 0.1 * veines * n + 0.08 * (n - 0.5);
  return base * mix(1.0, f, detail);
}

void main() {
  vec2 px = gl_FragCoord.xy - uCentre;
  float cs = cos(uRot), sn = sin(uRot);
  vec2 v = mat2(cs, sn, -sn, cs) * px;

  float echelle = uB * pow(K, uF);        // pixels par échiquier, à l'étage n
  vec2 q = O + S * MARGE + R * (C + v / echelle);   // coordonnées dans l'échiquier de l'étage n-1
  float pxPlateau = echelle * K;

  vec3 col = vec3(0.035, 0.028, 0.022);
  float petitCote = min(uRes.x, uRes.y);

  for (int j = 0; j < 5; j++) {
    if (q.x < 0.0 || q.y < 0.0 || q.x >= 1.0 || q.y >= 1.0) break;
    float niveau = float(uN - 1 + j);
    float pxCase = pxPlateau / 8.0;
    vec2 g = q * 8.0;
    vec2 cf = floor(g);
    ivec2 cell = ivec2(cf);
    vec2 u = g - cf;

    bool claire = ((cell.x + cell.y) & 1) == 1;
    vec3 base = claire ? uClair[j] : uFonce[j];
    vec3 moyenne = (uClair[j] + uFonce[j]) * 0.5;

    float detail = smoothstep(6.0, 40.0, pxCase);
    vec3 c = bois(base, g, float(cell.x * 8 + cell.y) * 0.37 + niveau * 1.13, detail);

    // Les joints entre les cases, et le bord de l'échiquier, légèrement plus sombre
    vec2 bordPx = min(u, 1.0 - u) * pxCase;
    c *= mix(0.74, 1.0, smoothstep(0.0, 1.3, min(bordPx.x, bordPx.y)));
    vec2 bordPl = min(q, 1.0 - q);
    c *= mix(0.62, 1.0, smoothstep(0.0, 0.018, min(bordPl.x, bordPl.y)));

    float net = smoothstep(0.6, 2.5, pxCase);
    col = mix(moyenne * 0.9, c, net);
    if (pxCase < 0.7) break;

    int code = int(texelFetch(uPos, ivec2(cell.x + cell.y * 8, uPly[j]), 0).r * 255.0 + 0.5);
    if (code > 0) {
      float visible = smoothstep(3.5, 8.0, pxCase);
      if (visible > 0.0) {
        int idx = code - 1;
        vec2 cellule = vec2(float(idx % 6), float(idx / 6));
        float lod = max(0.0, log2(uAtlasPx / pxCase));
        vec2 pu = (u - 0.5) * 1.04 + 0.5;
        // Ombre portée (la lampe est en haut à gauche)
        vec2 uo = vec2(pu.x - 0.04, 1.0 - (pu.y + 0.05));
        if (all(greaterThanEqual(uo, vec2(0.0))) && all(lessThanEqual(uo, vec2(1.0)))) {
          float a = textureLod(uAtlas, (cellule + uo) / vec2(6.0, 2.0), lod + 1.5).a;
          col *= 1.0 - 0.42 * a * visible;
        }
        vec2 up = vec2(pu.x, 1.0 - pu.y);
        if (all(greaterThanEqual(up, vec2(0.0))) && all(lessThanEqual(up, vec2(1.0)))) {
          vec4 p = textureLod(uAtlas, (cellule + up) / vec2(6.0, 2.0), lod);
          // Les pièces des étages du dessus, devenues immenses, ne sont plus que des ombres
          float f = visible * (1.0 - 0.6 * smoothstep(0.3, 1.1, pxCase / petitCote));
          col = col * (1.0 - p.a * f) + p.rgb * f;
        }
      }
      break;
    }

    // Une case vide : un échiquier plus petit y est posé
    vec2 su = (u - MARGE) / (1.0 - 2.0 * MARGE);
    if (su.x < 0.0 || su.y < 0.0 || su.x >= 1.0 || su.y >= 1.0) {
      // Dans la marge : l'ombre douce que l'échiquier posé projette sur la case
      vec2 d = max(abs(u - vec2(0.5 + 0.018, 0.5 - 0.026)) - vec2(0.5 - MARGE), 0.0);
      col *= 1.0 - 0.5 * (1.0 - smoothstep(0.0, 0.05, length(d))) * net;
      break;
    }
    q = su;
    pxPlateau *= R;
  }

  // La lampe, le vignettage et le grain
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 dl = (uv - uLampe) * vec2(aspect, 1.0);
  float lampe = exp(-dot(dl, dl) * 1.25);
  col *= 0.42 + 0.78 * lampe;
  vec2 dv = (uv - 0.5) * vec2(aspect, 1.0);
  col *= 1.0 - 0.55 * smoothstep(0.35, 1.15, length(dv));
  col += (hash(gl_FragCoord.xy + fract(uTemps * 7.0) * 97.0) - 0.5) * 0.028;
  sortie = vec4(max(col, 0.0), 1.0);
}`;

export class Descente {
  constructor(canvas, { reduit = false } = {}) {
    this.canvas = canvas;
    this.reduit = reduit;
    this.qualite = 1;
    this.pret = false;
    this.mesures = [];
  }

  /** Prépare WebGL2, le shader, la texture des pièces et celle des positions. */
  async preparer(progres = () => {}) {
    const gl = this.canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("WebGL2 indisponible");
    this.gl = gl;
    progres(0.15);

    const compiler = (type, source) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, source);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) || "shader");
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, compiler(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(prog, compiler(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) || "programme");
    this.prog = prog;
    gl.useProgram(prog);
    progres(0.35);

    // Un triangle qui couvre tout l'écran
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const tampon = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, tampon);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const u = {};
    ["uRes", "uCentre", "uF", "uN", "uRot", "uB", "uTemps", "uClair", "uFonce", "uPly", "uPos", "uAtlas", "uAtlasPx", "uLampe"]
      .forEach(n => { u[n] = gl.getUniformLocation(prog, n); });
    this.u = u;

    // Les positions de la partie : une ligne de 64 octets par position
    const lignes = positionsOpera();
    const donnees = new Uint8Array(64 * lignes.length);
    lignes.forEach((l, i) => donnees.set(l, i * 64));
    gl.activeTexture(gl.TEXTURE0);
    const texPos = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texPos);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, 64, lignes.length, 0, gl.RED, gl.UNSIGNED_BYTE, donnees);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(u.uPos, 0);
    this.ligneVide = lignes.length - 1;
    progres(0.5);

    // Les pièces, dessinées en SVG puis copiées dans une texture avec ses mipmaps
    const taille = 160;
    const atlas = await atlasPieces(taille);
    progres(0.8);
    gl.activeTexture(gl.TEXTURE1);
    const texAtlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texAtlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(u.uAtlas, 1);
    gl.uniform1f(u.uAtlasPx, taille);

    this.canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); this.pret = false; this.perdu = true; });
    this.dimensionner();
    this.pret = true;
    progres(1);
  }

  /** À appeler quand la fenêtre change de taille. */
  dimensionner() {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5) * this.qualite;
    const l = Math.max(1, Math.round(this.canvas.clientWidth * ratio));
    const h = Math.max(1, Math.round(this.canvas.clientHeight * ratio));
    if (this.canvas.width !== l || this.canvas.height !== h) {
      this.canvas.width = l;
      this.canvas.height = h;
    }
  }

  /**
   * Dessine la chute à la profondeur `profondeur` (en étages, réelle, ≥ 0).
   * `decalage` : petit décalage de la vue en pixels CSS (la souris), `temps` en secondes.
   */
  rendre(profondeur, temps, decalage = [0, 0]) {
    if (!this.pret) return;
    const gl = this.gl, u = this.u;
    this.dimensionner();
    const L = this.canvas.width, H = this.canvas.height;
    gl.viewport(0, 0, L, H);

    const n = Math.floor(profondeur);
    const f = profondeur - n;
    const ratio = L / Math.max(1, this.canvas.clientWidth);
    const large = L > H * 1.25;
    // Sur un écran large, l'échiquier se place à droite pour laisser la place au texte
    const cx = L * (large ? 0.6 : 0.5) + decalage[0] * ratio;
    const portrait = H > L * 1.2;
    const cy = H * (large ? 0.5 : portrait ? 0.61 : 0.56) - decalage[1] * ratio;
    const rotation = this.reduit ? 0 : rotationPour(profondeur) + Math.sin(temps * 0.13) * 0.02;

    gl.uniform2f(u.uRes, L, H);
    gl.uniform2f(u.uCentre, cx, cy);
    gl.uniform1f(u.uF, f);
    gl.uniform1i(u.uN, n);
    gl.uniform1f(u.uRot, rotation);
    gl.uniform1f(u.uB, Math.min(L, H) * (large ? 0.8 : 0.84));
    gl.uniform1f(u.uTemps, temps);
    gl.uniform2f(u.uLampe, (cx / L) - 0.18, (cy / H) + 0.3);

    const clairs = new Float32Array(15), fonces = new Float32Array(15), plies = new Int32Array(5);
    for (let j = 0; j < 5; j++) {
      const niveau = n - 1 + j;
      const [c, fo] = palettePour(niveau);
      clairs.set(c, j * 3);
      fonces.set(fo, j * 3);
      plies[j] = niveau < 0 ? this.ligneVide : niveau % CYCLE;
    }
    gl.uniform3fv(u.uClair, clairs);
    gl.uniform3fv(u.uFonce, fonces);
    gl.uniform1iv(u.uPly, plies);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    this.ajusterQualite();
  }

  // Si les images arrivent trop lentement, on baisse la résolution (et on la remonte si tout va bien).
  ajusterQualite() {
    const maintenant = performance.now();
    if (this.dernier) {
      this.mesures.push(maintenant - this.dernier);
      if (this.mesures.length >= 45) {
        const tri = this.mesures.slice().sort((a, b) => a - b);
        const median = tri[Math.floor(tri.length / 2)];
        if (median > 26 && this.qualite > 0.5) this.qualite = Math.max(0.5, this.qualite * 0.85);
        else if (median < 15 && this.qualite < 1) this.qualite = Math.min(1, this.qualite * 1.1);
        this.mesures = [];
      }
    }
    this.dernier = maintenant;
  }

  /** Oublie la dernière mesure (après une pause, pour ne pas croire que l'écran est lent). */
  reprendre() { this.dernier = 0; this.mesures = []; }
}
