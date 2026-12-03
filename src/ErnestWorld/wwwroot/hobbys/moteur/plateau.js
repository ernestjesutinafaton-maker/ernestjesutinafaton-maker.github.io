/* =========================================================================
   Un échiquier en HTML, pour les « cases » : 64 boutons, des pièces en SVG.
   Il ne connaît pas les règles : il affiche ce qu'on lui donne (pièces, marques,
   numéros) et signale les clics et les glisser-déposer. Au clavier : les flèches
   pour se déplacer, Entrée ou Espace pour choisir.
   ========================================================================= */

import { svgPiece, nomPiece } from "./pieces.js";

export const COLONNES = "abcdefgh";
export const nomCase = (col, rang) => COLONNES[col] + (rang + 1);
export const colRang = sq => [COLONNES.indexOf(sq[0]), Number(sq[1]) - 1];

const MOTS = {
  fr: { visite: "déjà visitée", cible: "coup possible", choisi: "choisie", dernier: "dernier coup", echec: "en échec", menace: "menacée", indice: "indice" },
  en: { visite: "visited", cible: "possible move", choisi: "selected", dernier: "last move", echec: "in check", menace: "attacked", indice: "hint" }
};

export class Plateau {
  /**
   * @param {HTMLElement} el  le conteneur (vidé)
   * @param {object} o  { orientation: "w"|"b", etiquette, langue: () => "fr"|"en", glisser: sq => bool }
   */
  constructor(el, o = {}) {
    this.el = el;
    this.orientation = o.orientation || "w";
    this.langue = o.langue || (() => document.documentElement.lang === "en" ? "en" : "fr");
    this.peutGlisser = o.glisser || null;
    this.surCase = () => {};
    this.surGlisser = () => {};
    this.pieces = {};
    this.marques = {};
    this.nombres = {};
    this.focus = "e4";

    el.classList.add("plateau");
    el.setAttribute("role", "grid");
    if (o.etiquette) el.setAttribute("aria-label", o.etiquette);
    this.construire();
    this.brancherSouris();
  }

  construire() {
    this.el.textContent = "";
    this.cases = {};
    const rangees = [];
    for (let ligne = 0; ligne < 8; ligne++) {
      const rangee = document.createElement("div");
      rangee.setAttribute("role", "row");
      rangee.className = "plateau-rangee";
      for (let colonne = 0; colonne < 8; colonne++) {
        const col = this.orientation === "w" ? colonne : 7 - colonne;
        const rang = this.orientation === "w" ? 7 - ligne : ligne;
        const sq = nomCase(col, rang);
        const b = document.createElement("button");
        b.type = "button";
        b.className = "plateau-case " + ((col + rang) % 2 === 1 ? "claire" : "foncee");
        b.dataset.case = sq;
        b.setAttribute("role", "gridcell");
        b.tabIndex = sq === this.focus ? 0 : -1;
        if (ligne === 7) b.insertAdjacentHTML("beforeend", `<span class="coord coord-col" aria-hidden="true">${COLONNES[col]}</span>`);
        if (colonne === 0) b.insertAdjacentHTML("beforeend", `<span class="coord coord-rang" aria-hidden="true">${rang + 1}</span>`);
        rangee.appendChild(b);
        this.cases[sq] = b;
      }
      rangees.push(rangee);
    }
    rangees.forEach(r => this.el.appendChild(r));
  }

  orienter(orientation) {
    if (orientation === this.orientation) return;
    this.orientation = orientation;
    this.construire();
    this.dessiner();
  }

  /** Affiche des pièces : { e4: "wp", g8: "bn" … } (couleur puis type, comme chess.js). */
  afficher(pieces, { marques = {}, nombres = {}, animer = null } = {}) {
    this.pieces = pieces || {};
    this.marques = marques;
    this.nombres = nombres;
    this.dessiner();
    if (animer) this.animer(animer.de, animer.a);
  }

  marquer(marques) { this.marques = marques || {}; this.dessiner(); }

  dessiner() {
    const lang = this.langue();
    const mots = MOTS[lang] || MOTS.fr;
    for (const [sq, b] of Object.entries(this.cases)) {
      const p = this.pieces[sq];
      const marques = this.marques[sq] || [];
      const nombre = this.nombres[sq];
      let piece = b.querySelector(".piece");
      if (p) {
        if (!piece || piece.dataset.p !== p) {
          if (piece) piece.remove();
          piece = document.createElement("span");
          piece.className = "piece";
          piece.dataset.p = p;
          piece.innerHTML = svgPiece(p[0], p[1]);
          b.appendChild(piece);
        }
      } else if (piece) piece.remove();

      let num = b.querySelector(".numero");
      if (nombre != null) {
        if (!num) { num = document.createElement("span"); num.className = "numero"; num.setAttribute("aria-hidden", "true"); b.appendChild(num); }
        num.textContent = nombre;
      } else if (num) num.remove();

      b.className = b.className.split(" ").filter(c => c === "plateau-case" || c === "claire" || c === "foncee").join(" ")
        + (marques.length ? " " + marques.map(m => "m-" + m).join(" ") : "");

      const morceaux = [sq];
      if (p) morceaux.push(nomPiece(p[0], p[1], lang));
      if (nombre != null) morceaux.push(String(nombre));
      marques.forEach(m => { if (mots[m]) morceaux.push(mots[m]); });
      b.setAttribute("aria-label", morceaux.join(", "));
    }
  }

  // La pièce arrivée en `a` part de `de`, puis glisse jusqu'à sa case
  animer(de, a) {
    const piece = this.cases[a] && this.cases[a].querySelector(".piece");
    if (!piece || !de || de === a || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const [c1, r1] = colRang(de), [c2, r2] = colRang(a);
    const sens = this.orientation === "w" ? 1 : -1;
    const dx = (c1 - c2) * sens, dy = (r2 - r1) * sens;
    piece.style.transition = "none";
    piece.style.transform = `translate(${dx * 100}%, ${dy * 100}%)`;
    piece.getBoundingClientRect();
    piece.style.transition = "";
    piece.style.transform = "";
  }

  caseSous(x, y) {
    const el = document.elementFromPoint(x, y);
    const b = el && el.closest && el.closest(".plateau-case");
    return b && this.el.contains(b) ? b.dataset.case : null;
  }

  brancherSouris() {
    let appui = null;
    this.el.addEventListener("pointerdown", e => {
      const b = e.target.closest(".plateau-case");
      if (!b || e.button !== 0) return;
      const sq = b.dataset.case;
      const piece = b.querySelector(".piece");
      if (piece && this.peutGlisser && this.peutGlisser(sq)) {
        appui = { sq, x: e.clientX, y: e.clientY, piece, glisse: false, id: e.pointerId };
        this.el.setPointerCapture(e.pointerId);
      }
    });
    this.el.addEventListener("pointermove", e => {
      if (!appui || e.pointerId !== appui.id) return;
      const dx = e.clientX - appui.x, dy = e.clientY - appui.y;
      if (!appui.glisse && Math.hypot(dx, dy) > 6) {
        appui.glisse = true;
        appui.piece.classList.add("en-main");
        this.surCase(appui.sq, { debutGlisser: true });
      }
      if (appui.glisse) appui.piece.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
    });
    const finir = e => {
      if (!appui || e.pointerId !== appui.id) return;
      const a = appui;
      appui = null;
      if (!a.glisse) return; // un simple clic : géré par l'événement « click »
      a.piece.classList.remove("en-main");
      a.piece.style.transition = "none";
      a.piece.style.transform = "";
      a.piece.getBoundingClientRect();
      a.piece.style.transition = "";
      const cible = e.type === "pointerup" ? this.caseSous(e.clientX, e.clientY) : null;
      this.ignorerClic = true;
      setTimeout(() => { this.ignorerClic = false; }, 0);
      if (cible && cible !== a.sq) this.surGlisser(a.sq, cible);
    };
    this.el.addEventListener("pointerup", finir);
    this.el.addEventListener("pointercancel", finir);

    this.el.addEventListener("click", e => {
      const b = e.target.closest(".plateau-case");
      if (!b || this.ignorerClic) return;
      this.deplacerFocus(b.dataset.case, false);
      this.surCase(b.dataset.case, {});
    });

    this.el.addEventListener("keydown", e => {
      const b = e.target.closest(".plateau-case");
      if (!b) return;
      const [c, r] = colRang(b.dataset.case);
      const sens = this.orientation === "w" ? 1 : -1;
      const pas = { ArrowLeft: [-sens, 0], ArrowRight: [sens, 0], ArrowUp: [0, sens], ArrowDown: [0, -sens] }[e.key];
      if (pas) {
        e.preventDefault();
        e.stopPropagation();
        const nc = Math.min(7, Math.max(0, c + pas[0])), nr = Math.min(7, Math.max(0, r + pas[1]));
        this.deplacerFocus(nomCase(nc, nr), true);
      }
    });
  }

  deplacerFocus(sq, donner) {
    const avant = this.cases[this.focus];
    if (avant) avant.tabIndex = -1;
    this.focus = sq;
    const b = this.cases[sq];
    b.tabIndex = 0;
    if (donner) b.focus();
  }

  /** Secoue l'échiquier (mauvais coup). */
  secouer() {
    this.el.classList.remove("secoue");
    this.el.getBoundingClientRect();
    this.el.classList.add("secoue");
  }
}

/** Convertit un échiquier chess.js en dictionnaire { case: "wp" }. */
export function piecesDe(jeu) {
  const pieces = {};
  jeu.board().forEach(rangee => rangee.forEach(p => { if (p) pieces[p.square] = p.color + p.type; }));
  return pieces;
}

/** La notation française : C (cavalier), F (fou), T (tour), D (dame), R (roi). */
export function notation(san, lang) {
  if (!san || lang === "en") return san;
  return san.replace(/[NBRQK]/g, l => ({ N: "C", B: "F", R: "T", Q: "D", K: "R" })[l]);
}
