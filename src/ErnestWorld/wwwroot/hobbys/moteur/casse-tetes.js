/* =========================================================================
   Deux casse-tête classiques de l'échiquier :
   - les huit dames (Max Bezzel, 1848) : 92 solutions, retenues d'une visite à l'autre ;
   - le tour du cavalier (étudié par Euler en 1759), avec la règle de Warnsdorff (1823).
   ========================================================================= */

import { t } from "./textes.js";
import { Plateau, nomCase, colRang } from "./plateau.js";

const lire = (cle, defaut) => { try { return JSON.parse(localStorage.getItem(cle)) ?? defaut; } catch (e) { return defaut; } };
const ecrire = (cle, v) => { try { localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* navigation privée */ } };

/* ------------------------------------------------------------------ les huit dames */

const CLE_DAMES = "hobbys-dames";

function seMenacent(a, b) {
  const [c1, r1] = colRang(a), [c2, r2] = colRang(b);
  return c1 === c2 || r1 === r2 || Math.abs(c1 - c2) === Math.abs(r1 - r2);
}

// Complète les dames déjà posées (sans conflit) en une solution : une dame par rangée, par retour en arrière.
function completer(dames) {
  const parRang = new Array(8).fill(-1);
  for (const sq of dames) {
    const [c, r] = colRang(sq);
    if (parRang[r] !== -1) return null;
    parRang[r] = c;
  }
  const ok = (r, c) => {
    for (let r2 = 0; r2 < 8; r2++) {
      const c2 = parRang[r2];
      if (r2 === r || c2 === -1) continue;
      if (c2 === c || Math.abs(c2 - c) === Math.abs(r2 - r)) return false;
    }
    return true;
  };
  const poser = r => {
    if (r === 8) return true;
    if (parRang[r] !== -1) return ok(r, parRang[r]) && poser(r + 1);
    for (let c = 0; c < 8; c++) {
      if (ok(r, c)) { parRang[r] = c; if (poser(r + 1)) return true; parRang[r] = -1; }
    }
    return false;
  };
  return poser(0) ? parRang.slice() : null;
}

export class HuitDames {
  constructor(el, { etat, compteur, indice, effacer, son }) {
    this.etatEl = etat;
    this.compteurEl = compteur;
    this.son = son;
    this.dames = new Set();
    this.trouvees = new Set(lire(CLE_DAMES, []));
    this.plateau = new Plateau(el, { etiquette: t("dames.plateau") });
    this.plateau.surCase = sq => this.basculer(sq);
    indice.addEventListener("click", () => this.indice());
    effacer.addEventListener("click", () => { this.dames.clear(); this.message = null; this.dessiner(); });
    document.addEventListener("langue", () => { this.plateau.el.setAttribute("aria-label", t("dames.plateau")); this.dessiner(); });
    this.dessiner();
  }

  conflits() {
    const liste = [...this.dames], en = new Set();
    for (let i = 0; i < liste.length; i++) for (let j = i + 1; j < liste.length; j++) {
      if (seMenacent(liste[i], liste[j])) { en.add(liste[i]); en.add(liste[j]); }
    }
    return en;
  }

  basculer(sq) {
    this.message = null;
    this.indiceCase = null;
    if (this.dames.has(sq)) this.dames.delete(sq);
    else if (this.dames.size >= 8) { this.message = { cle: "dames.trop" }; this.plateau.secouer(); }
    else { this.dames.add(sq); this.son && this.son.toc({ force: 0.6, aigu: 0.6 }); }
    this.dessiner();
    const conflits = this.conflits();
    if (this.dames.size === 8 && conflits.size === 0) this.gagner();
  }

  gagner() {
    const parRang = new Array(8);
    this.dames.forEach(sq => { const [c, r] = colRang(sq); parRang[r] = "abcdefgh"[c]; });
    const cle = parRang.join("");
    const nouvelle = !this.trouvees.has(cle);
    this.trouvees.add(cle);
    ecrire(CLE_DAMES, [...this.trouvees]);
    this.message = nouvelle ? { cle: "dames.gagne", vars: { num: this.trouvees.size }, type: "bien" } : { cle: "dames.dejaVue", type: "bien" };
    this.son && this.son.reussite();
    this.dessiner();
  }

  indice() {
    const conflits = this.conflits();
    if (conflits.size) { this.message = { cle: "dames.indiceConflit", type: "faux" }; this.dessiner(); return; }
    if (this.dames.size >= 8) return;
    const solution = completer([...this.dames]);
    if (!solution) { this.message = { cle: "dames.impossible", type: "faux" }; this.plateau.secouer(); this.dessiner(); return; }
    const r = solution.findIndex((c, r) => ![...this.dames].some(sq => colRang(sq)[1] === r));
    const sq = nomCase(solution[r], r);
    this.indiceCase = sq;
    this.message = { cle: "dames.indice", vars: { sq } };
    this.dessiner();
  }

  dessiner() {
    const pieces = {}, marques = {};
    const conflits = this.conflits();
    const ajouter = (sq, m) => { (marques[sq] = marques[sq] || []).push(m); };
    for (let c = 0; c < 8; c++) for (let r = 0; r < 8; r++) {
      const sq = nomCase(c, r);
      if (this.dames.has(sq)) continue;
      if ([...this.dames].some(d => seMenacent(d, sq))) ajouter(sq, "menace");
    }
    this.dames.forEach(sq => { pieces[sq] = "wq"; if (conflits.has(sq)) ajouter(sq, "conflit"); });
    if (this.indiceCase) ajouter(this.indiceCase, "indice");
    this.plateau.afficher(pieces, { marques });

    let m = this.message;
    if (!m) m = conflits.size ? { cle: "dames.conflit", vars: { n: conflits.size }, type: "faux" } : { cle: "dames.etat", vars: { n: this.dames.size } };
    this.etatEl.textContent = t(m.cle, m.vars);
    this.etatEl.className = "etat" + (m.type ? " etat-" + m.type : "");
    this.compteurEl.textContent = t("dames.compteur", { n: this.trouvees.size });
  }
}

/* ------------------------------------------------------------------ le tour du cavalier */

const SAUTS = [[1, 2], [2, 1], [2, -1], [1, -2], [-1, -2], [-2, -1], [-2, 1], [-1, 2]];
function sauts(sq) {
  const [c, r] = colRang(sq);
  return SAUTS.map(([dc, dr]) => [c + dc, r + dr]).filter(([x, y]) => x >= 0 && x < 8 && y >= 0 && y < 8).map(([x, y]) => nomCase(x, y));
}

export class TourCavalier {
  constructor(el, { etat, indice, annuler, finir, recommencer, son }) {
    this.etatEl = etat;
    this.son = son;
    this.chemin = [];
    this.plateau = new Plateau(el, { etiquette: t("cav.plateau") });
    this.plateau.surCase = sq => this.clic(sq);
    indice.addEventListener("click", () => this.indice());
    annuler.addEventListener("click", () => { this.arreter(); this.chemin.pop(); this.message = null; this.dessiner(); });
    recommencer.addEventListener("click", () => { this.arreter(); this.chemin = []; this.message = null; this.dessiner(); });
    finir.addEventListener("click", () => this.finir());
    document.addEventListener("langue", () => { this.plateau.el.setAttribute("aria-label", t("cav.plateau")); this.dessiner(); });
    this.dessiner();
  }

  libres(sq, visites) { return sauts(sq).filter(s => !visites.has(s)); }

  clic(sq) {
    if (this.auto) return;
    this.indiceCase = null;
    this.message = null;
    if (!this.chemin.length) { this.chemin.push(sq); this.son && this.son.toc({ force: 0.7 }); this.dessiner(); return; }
    const ici = this.chemin[this.chemin.length - 1];
    const visites = new Set(this.chemin);
    if (!this.libres(ici, visites).includes(sq)) { if (sq !== ici) this.plateau.secouer(); this.dessiner(); return; }
    this.avancer(sq);
  }

  avancer(sq) {
    const de = this.chemin[this.chemin.length - 1];
    this.chemin.push(sq);
    this.indiceCase = null;
    this.son && this.son.toc({ force: 0.55 + Math.random() * 0.2, aigu: (this.chemin.length % 8) / 8 });
    this.dessiner({ de, a: sq });
    if (this.chemin.length === 64) { this.son && this.son.reussite(); }
  }

  // Warnsdorff : le saut vers la case qui laisse le moins de sauts ensuite
  conseil() {
    const ici = this.chemin[this.chemin.length - 1];
    const visites = new Set(this.chemin);
    const options = this.libres(ici, visites).map(s => {
      visites.add(s);
      const n = this.libres(s, visites).length;
      visites.delete(s);
      return { s, n };
    });
    options.sort((a, b) => a.n - b.n);
    return options[0] || null;
  }

  indice() {
    if (!this.chemin.length || this.chemin.length === 64 || this.auto) return;
    const c = this.conseil();
    if (!c) return;
    this.indiceCase = c.s;
    this.message = { cle: "cav.indice", vars: { sq: c.s, n: c.n } };
    this.dessiner();
  }

  // Cherche la fin du tour (Warnsdorff, puis retour en arrière si besoin), puis la joue saut par saut
  finir() {
    if (this.auto || this.chemin.length === 64) return;
    if (!this.chemin.length) this.chemin.push("b1");
    this.message = { cle: "cav.cherche" };
    this.dessiner();
    const chemin = this.chemin.slice();
    const visites = new Set(chemin);
    let essais = 0;
    const chercher = () => {
      if (chemin.length === 64) return true;
      if (++essais > 250000) return false;
      const ici = chemin[chemin.length - 1];
      const options = this.libres(ici, visites).map(s => {
        visites.add(s);
        const n = this.libres(s, visites).length;
        visites.delete(s);
        return { s, n };
      }).sort((a, b) => a.n - b.n);
      for (const { s } of options) {
        chemin.push(s); visites.add(s);
        if (chercher()) return true;
        chemin.pop(); visites.delete(s);
      }
      return false;
    };
    if (!chercher()) { this.message = { cle: "cav.abandon", type: "faux" }; this.dessiner(); return; }
    const suite = chemin.slice(this.chemin.length);
    this.auto = true;
    const pas = () => {
      if (!this.auto) return;
      const s = suite.shift();
      if (!s) { this.auto = false; this.message = null; this.dessiner(); return; }
      this.avancer(s);
      this.minuteur = setTimeout(pas, 70);
    };
    this.message = null;
    pas();
  }

  arreter() { this.auto = false; clearTimeout(this.minuteur); this.indiceCase = null; }

  dessiner(animer) {
    const pieces = {}, marques = {}, nombres = {};
    const ajouter = (sq, m) => { (marques[sq] = marques[sq] || []).push(m); };
    this.chemin.forEach((sq, i) => { nombres[sq] = i + 1; ajouter(sq, "visite"); });
    let m = this.message;
    if (this.chemin.length) {
      const ici = this.chemin[this.chemin.length - 1];
      pieces[ici] = "wn";
      delete nombres[ici];
      const libres = this.libres(ici, new Set(this.chemin));
      if (!this.auto) libres.forEach(s => ajouter(s, "cible"));
      if (!m) {
        if (this.chemin.length === 64) {
          const ferme = sauts(ici).includes(this.chemin[0]);
          m = { texte: t("cav.gagne") + (ferme ? " " + t("cav.ferme") : ""), type: "bien" };
        } else if (!libres.length) m = { cle: "cav.bloque", vars: { sq: ici }, type: "faux" };
        else m = { cle: "cav.etat", vars: { n: this.chemin.length } };
      }
    } else if (!m) m = { cle: "cav.depart" };
    if (this.indiceCase) ajouter(this.indiceCase, "indice");
    this.plateau.afficher(pieces, { marques, nombres, animer });
    this.etatEl.textContent = m.texte || t(m.cle, m.vars);
    this.etatEl.className = "etat" + (m.type ? " etat-" + m.type : "");
  }
}
