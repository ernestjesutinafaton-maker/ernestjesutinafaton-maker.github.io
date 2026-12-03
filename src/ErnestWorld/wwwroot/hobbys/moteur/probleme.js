/* =========================================================================
   Le problème du jour de Chess.com (https://api.chess.com/pub/puzzle), sur un vrai échiquier.
   Le visiteur joue les coups du camp au trait ; l'échiquier répond avec la suite de la solution.
   Un coup qui fait mat est toujours accepté, même s'il n'est pas celui de la solution.
   Si l'API ne répond pas : un mat en 2 tiré de la partie de l'Opéra.
   ========================================================================= */

import { Chess } from "../lib/chess/chess.js";
import { t, langue, date } from "./textes.js";
import { Plateau, piecesDe, notation } from "./plateau.js";
import { OPERA } from "./descente.js";

const echapper = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const nu = san => san.replace(/[+#!?]/g, "");

/** Les coups d'une solution en PGN : sans en-têtes, commentaires, variantes, numéros ni résultat. */
export function coupsDuPgn(pgn) {
  return pgn
    .replace(/\[[^\]]*\]/g, " ")
    .replace(/\{[^}]*\}/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/\$\d+/g, " ")
    .replace(/\d+\.(\.\.)?/g, " ")
    .split(/\s+/)
    .filter(m => m && !/^(\*|1-0|0-1|1\/2-1\/2)$/.test(m));
}

function secours() {
  const jeu = new Chess();
  OPERA.slice(0, 30).forEach(c => jeu.move(c)); // après 15… Cxd7 : 16. Db8+ ! Cxb8 17. Td8#
  return { titre: t("prob.secoursTitre"), fen: jeu.fen(), solution: OPERA.slice(30), url: null, publie: null, secours: true };
}

async function charger() {
  try {
    const r = await fetch("https://api.chess.com/pub/puzzle", { headers: { Accept: "application/json" } });
    if (!r.ok) throw new Error(String(r.status));
    const p = await r.json();
    const solution = coupsDuPgn(p.pgn || "");
    const essai = new Chess(p.fen);
    solution.forEach(c => essai.move(c)); // lève une erreur si la solution ne se joue pas
    if (!solution.length) throw new Error("solution vide");
    return { titre: p.title, fen: p.fen, solution, url: p.url, publie: p.publish_time ? new Date(p.publish_time * 1000) : null, secours: false };
  } catch (e) {
    return secours();
  }
}

export class Probleme {
  constructor(conteneur, son) {
    this.el = conteneur;
    this.son = son;
  }

  async demarrer() {
    this.donnees = await charger();
    this.construire();
    this.recommencer();
    document.addEventListener("langue", () => { this.construire(); this.dessiner(); this.direEtat(); });
  }

  construire() {
    const d = this.donnees;
    const camp = new Chess(d.fen).turn();
    this.camp = camp;
    this.el.innerHTML = `
      <div class="probleme-tete">
        <p class="probleme-titre" ${d.secours ? "" : 'lang="en"'}>${echapper(d.titre)}</p>
        <p class="probleme-meta">${d.secours ? t("prob.secours") : `${t("prob.source")}${d.publie ? " · " + date(d.publie, { day: "numeric", month: "long", year: "numeric" }) : ""}`}</p>
      </div>
      <p class="trait trait-${camp}"><span class="pastille" aria-hidden="true"></span>${t("prob.trait", { camp: t(camp === "w" ? "prob.blancs" : "prob.noirs") })}</p>
      <div class="plateau-cadre"><div class="plateau-probleme"></div></div>
      <p class="etat" aria-live="polite"></p>
      <div class="boutons">
        <button type="button" class="bouton" data-action="indice"></button>
        <button type="button" class="bouton" data-action="solution">${t("prob.voirSolution")}</button>
        <button type="button" class="bouton" data-action="recommencer"></button>
      </div>
      ${d.url ? `<p class="note"><a href="${echapper(d.url)}" target="_blank" rel="noopener">${t("prob.source")} <span aria-hidden="true">↗</span></a></p>` : ""}`;
    // Les libellés partagés viennent de la page (déjà traduits)
    const libelle = cle => (document.querySelector(`[data-i18n="${cle}"]`) || {}).textContent || "";
    this.el.querySelector('[data-action="indice"]').textContent = libelle("indice");
    this.el.querySelector('[data-action="recommencer"]').textContent = libelle("recommencer");
    this.etat = this.el.querySelector(".etat");

    this.plateau = new Plateau(this.el.querySelector(".plateau-probleme"), {
      orientation: camp,
      etiquette: t("prob.plateau"),
      glisser: sq => this.peutJouer() && this.jeu && this.jeu.get(sq) && this.jeu.get(sq).color === this.camp
    });
    this.plateau.el.classList.add("glissable");
    this.plateau.surCase = (sq, o) => this.clic(sq, o);
    this.plateau.surGlisser = (de, a) => this.essayer(de, a);
    this.el.querySelector(".boutons").addEventListener("click", e => {
      const b = e.target.closest("[data-action]");
      if (!b) return;
      if (b.dataset.action === "indice") this.indice();
      if (b.dataset.action === "solution") this.montrerSolution();
      if (b.dataset.action === "recommencer") this.recommencer();
    });
  }

  peutJouer() { return !this.fini && !this.attente && this.jeu.turn() === this.camp; }

  recommencer() {
    clearTimeout(this.minuteur);
    this.jeu = new Chess(this.donnees.fen);
    this.etape = 0;
    this.fini = false;
    this.attente = false;
    this.choisie = null;
    this.indiceCase = null;
    this.dernier = null;
    this.message = { cle: "prob.aToi" };
    this.dessiner();
    this.direEtat();
  }

  direEtat() {
    const m = this.message;
    if (!m || !this.etat) return;
    let texte = t(m.cle, m.vars ? m.vars() : { camp: t(this.camp === "w" ? "prob.blancs" : "prob.noirs") });
    this.etat.textContent = texte;
    this.etat.className = "etat" + (m.type ? " etat-" + m.type : "");
  }

  dessiner(animer) {
    const marques = {};
    const ajouter = (sq, m) => { (marques[sq] = marques[sq] || []).push(m); };
    if (this.dernier) { ajouter(this.dernier.from, "dernier"); ajouter(this.dernier.to, "dernier"); }
    if (this.jeu.inCheck()) {
      const roi = this.jeu.board().flat().find(p => p && p.type === "k" && p.color === this.jeu.turn());
      if (roi) ajouter(roi.square, "echec");
    }
    if (this.choisie) {
      ajouter(this.choisie, "choisi");
      this.jeu.moves({ square: this.choisie, verbose: true }).forEach(c => ajouter(c.to, c.captured ? "cible-prise" : "cible"));
    }
    if (this.indiceCase) ajouter(this.indiceCase, "indice");
    this.plateau.afficher(piecesDe(this.jeu), { marques, animer });
  }

  clic(sq, o = {}) {
    if (!this.peutJouer()) return;
    const p = this.jeu.get(sq);
    if (o.debutGlisser) { this.choisie = sq; this.dessiner(); return; }
    if (p && p.color === this.camp) {
      this.choisie = this.choisie === sq ? null : sq;
      this.dessiner();
      return;
    }
    if (this.choisie) this.essayer(this.choisie, sq);
  }

  essayer(de, a) {
    if (!this.peutJouer()) return;
    const legaux = this.jeu.moves({ square: de, verbose: true }).filter(c => c.to === a);
    if (!legaux.length) { this.choisie = null; this.dessiner(); return; }
    const attendu = this.donnees.solution[this.etape];
    // Une promotion : on prend la pièce de la solution si c'est ce coup-là, sinon une dame
    let coup = legaux.find(c => nu(c.san) === nu(attendu)) || legaux.find(c => !c.promotion || c.promotion === "q") || legaux[0];
    const essai = new Chess(this.jeu.fen());
    essai.move(coup.san);
    const juste = nu(coup.san) === nu(attendu) || essai.isCheckmate();
    this.choisie = null;
    if (!juste) {
      this.plateau.secouer();
      this.son && this.son.erreur();
      this.message = { cle: "prob.faux", type: "faux" };
      this.dessiner();
      this.direEtat();
      return;
    }
    this.jouer(coup.san);
    if (essai.isCheckmate() || this.etape >= this.donnees.solution.length) return this.gagner();
    this.message = { cle: "prob.bien", type: "bien" };
    this.direEtat();
    this.attente = true;
    this.minuteur = setTimeout(() => {
      const reponse = this.donnees.solution[this.etape];
      const joue = this.jouer(reponse);
      this.attente = false;
      this.message = { cle: "prob.reponse", vars: () => ({ coup: notation(joue.san, langue()) }) };
      this.direEtat();
      if (this.etape >= this.donnees.solution.length) this.gagner();
    }, 650);
  }

  jouer(san) {
    const c = this.jeu.move(san);
    this.etape++;
    this.dernier = c;
    this.indiceCase = null;
    this.dessiner({ de: c.from, a: c.to });
    this.son && this.son.toc({ prise: !!c.captured, echec: this.jeu.inCheck() });
    return c;
  }

  gagner() {
    this.fini = true;
    this.attente = false;
    this.message = { cle: "prob.gagne", type: "bien" };
    this.direEtat();
    this.son && this.son.reussite();
  }

  indice() {
    if (this.fini || this.attente) return;
    const attendu = this.donnees.solution[this.etape];
    const c = new Chess(this.jeu.fen()).move(attendu);
    this.indiceCase = c.from;
    this.message = { cle: "prob.indiceTexte" };
    this.dessiner();
    this.direEtat();
  }

  montrerSolution() {
    if (this.fini) return;
    clearTimeout(this.minuteur);
    this.attente = true;
    const suite = () => {
      if (this.etape >= this.donnees.solution.length) {
        this.fini = true;
        this.attente = false;
        const tous = this.donnees.solution.map(s => notation(s, langue())).join(" ");
        this.message = { cle: "prob.solution", vars: () => ({ coups: tous }) };
        this.direEtat();
        return;
      }
      this.jouer(this.donnees.solution[this.etape]);
      this.minuteur = setTimeout(suite, 750);
    };
    suite();
  }
}
