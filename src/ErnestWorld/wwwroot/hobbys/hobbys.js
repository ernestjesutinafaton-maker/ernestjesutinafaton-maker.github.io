/* =========================================================================
   Échec et Abyme · le chef d'orchestre de la page.
   - le prélude (la pendule) pendant que le shader et les pièces se préparent ;
   - la chute : la molette, le doigt ou les flèches font descendre d'étage en étage,
     et la chute s'arrête à chaque « case » (un chapitre) ;
   - les instruments (profondeur, coup joué, chute libre, son, langue) ;
   - les tiroirs, qui s'ouvrent depuis les cases : Chess.com, le problème du jour, les casse-tête.
   ========================================================================= */

import { appliquerLangue, langue, t, nombre } from "./moteur/textes.js";
import { installerSprite } from "./moteur/pieces.js";
import { Descente, ARRETS, CYCLE, OPERA } from "./moteur/descente.js";
import { Son } from "./moteur/son.js";
import { remplirCase, afficherStats, afficherOuvertures, chargerStats } from "./moteur/chesscom.js";
import { Probleme } from "./moteur/probleme.js";
import { HuitDames, TourCavalier } from "./moteur/casse-tetes.js";
import { notation } from "./moteur/plateau.js";

const root = document.documentElement;
const $ = sel => document.querySelector(sel);
const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lisse = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const ROMAINS = ["I", "II", "III", "IV", "V", "VI", "VII"];

appliquerLangue(langue());
installerSprite();

const son = new Son();
const descente = new Descente($("#abyme"), { reduit });
const cases = [...document.querySelectorAll(".case")];
const idsCases = cases.map(c => c.id);

/* ------------------------------------------------------------ l'état de la chute */

const VITESSES = [1.1, 2, 3.2, 5.2]; // étages par seconde
const etat = {
  d: 0, cible: 0, vel: 0,
  vitesse: 2,
  auto: !reduit,
  rapide: false,
  entre: false,
  pret: false,
  aRecaler: false,
  dir: 0,
  derniereEntree: 0,
  arriveeA: 0,
  niveauSon: 0,
  caseActive: -1,
  souris: [0, 0],
  decalage: [0, 0],
  survol: false
};

// Les arrêts se répètent à chaque cycle de la partie (la chute n'a pas de fond)
function arretSuivant(x) {
  const c = Math.max(0, Math.floor(x / CYCLE));
  for (let k = c; k <= c + 1; k++) for (const a of ARRETS) { const L = a + k * CYCLE; if (L > x + 0.02) return L; }
  return x;
}
function arretPrecedent(x) {
  const c = Math.max(0, Math.floor(x / CYCLE));
  for (let k = c; k >= Math.max(0, c - 1); k--) for (let i = ARRETS.length - 1; i >= 0; i--) {
    const L = ARRETS[i] + k * CYCLE;
    if (L < x - 0.02) return L;
  }
  return 0;
}
const niveauCase = (k, x) => ARRETS[k] + Math.max(0, Math.round((x - ARRETS[k]) / CYCLE)) * CYCLE;
const indiceArret = L => ARRETS.indexOf(((Math.round(L) % CYCLE) + CYCLE) % CYCLE);

function aller(L, rapide = false) {
  etat.cible = Math.max(0, L);
  etat.rapide = rapide;
  etat.aRecaler = false;
  etat.arriveeA = 0;
  etat.derniereEntree = performance.now();
}

// Une poussée de la molette ou du doigt : on ne dépasse pas la case suivante d'un seul geste
function pousser(delta) {
  if (!etat.entre || dialogueOuvert()) return;
  etat.derniereEntree = performance.now();
  etat.dir = Math.sign(delta) || etat.dir;
  etat.rapide = false;
  const bas = Math.max(0, arretPrecedent(etat.d) - 0.35), haut = arretSuivant(etat.d) + 0.35;
  etat.cible = clamp(etat.cible + delta, bas, haut);
  etat.aRecaler = true;
  etat.arriveeA = 0;
}

// Quand le geste s'arrête, la chute va jusqu'à la case la plus proche dans le sens du geste
function recaler() {
  const c = etat.cible;
  let L;
  if (etat.dir >= 0) {
    L = arretSuivant(c - 0.3 - 0.02);
  } else {
    L = arretPrecedent(c + 0.3 + 0.02);
  }
  etat.cible = Math.max(0, L);
  etat.aRecaler = false;
}

/* ------------------------------------------------------------ les tiroirs */

const dialogueOuvert = () => !!document.querySelector("dialog[open]");
const initialises = new Set();
let probleme = null;

const PREPARER = {
  "tiroir-echiquier": () => afficherStats($("#contenu-echiquier")),
  "tiroir-ouvertures": () => afficherOuvertures($("#contenu-ouvertures")),
  "tiroir-probleme": () => { probleme = new Probleme($("#contenu-probleme"), son); return probleme.demarrer(); },
  "tiroir-dames": () => new HuitDames($("#plateau-dames"), {
    etat: $("#etat-dames"), compteur: $("#compteur-dames"), indice: $("#dames-indice"), effacer: $("#dames-effacer"), son
  }),
  "tiroir-cavalier": () => new TourCavalier($("#plateau-cavalier"), {
    etat: $("#etat-cavalier"), indice: $("#cavalier-indice"), annuler: $("#cavalier-annuler"),
    finir: $("#cavalier-finir"), recommencer: $("#cavalier-recommencer"), son
  })
};

function ouvrir(id) {
  const d = document.getElementById(id);
  if (!d) return;
  document.querySelectorAll("dialog[open]").forEach(o => { if (o !== d) o.close(); });
  if (!d.open) d.showModal();
  root.classList.add("tiroir-ouvert");
  if (!initialises.has(id) && PREPARER[id]) {
    initialises.add(id);
    Promise.resolve(PREPARER[id]()).catch(err => console.error(err));
  }
}

document.querySelectorAll("dialog.tiroir").forEach(d => {
  d.addEventListener("close", () => {
    if (!dialogueOuvert()) root.classList.remove("tiroir-ouvert");
    etat.arriveeA = 0;
    etat.derniereEntree = performance.now();
  });
  // Un clic sur le fond (hors du tiroir) le referme
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.querySelectorAll("[data-fermer]").forEach(b => b.addEventListener("click", () => d.close()));
});

document.addEventListener("click", e => {
  const ouvreur = e.target.closest("[data-ouvrir]");
  if (ouvreur) { ouvrir(ouvreur.dataset.ouvrir); return; }
  const lien = e.target.closest("[data-aller]");
  if (lien) {
    e.preventDefault();
    const d = lien.closest("dialog");
    if (d) d.close();
    const k = Number(lien.dataset.aller);
    aller(niveauCase(k, etat.d), Math.abs(niveauCase(k, etat.d) - etat.d) > 12);
    return;
  }
  if (e.target.closest("[data-remonter]")) aller(0, true);
  if (e.target.closest("[data-continuer]")) aller(arretSuivant(etat.d));
});

// Quand la langue change, les tiroirs déjà remplis sont refaits dans la nouvelle langue
document.addEventListener("langue", () => {
  if (initialises.has("tiroir-echiquier")) afficherStats($("#contenu-echiquier"));
  if (initialises.has("tiroir-ouvertures")) afficherOuvertures($("#contenu-ouvertures"));
  majCaseVivante();
  majInstruments(true);
  majBoutons();
  if (elEtat.dataset.cle) elEtat.textContent = t(elEtat.dataset.cle);
});

document.querySelectorAll("[data-set-lang]").forEach(b => b.addEventListener("click", () => appliquerLangue(b.dataset.setLang, true)));

/* ------------------------------------------------------------ les cases vivantes */

function majCaseVivante() {
  const titre = $("#c1-titre"), texte = document.querySelector('[data-vivant="c1.texte"]');
  if (!titre.querySelector(".chiffre-vivant")) { titre.textContent = t("c1.titreSecours"); texte.textContent = t("c1.texteSecours"); }
  remplirCase(titre, texte).catch(() => {});
  document.querySelector('[data-vivant="c6.sur"]').textContent = t("c6.sur");
}
majCaseVivante();

/* ------------------------------------------------------------ les instruments */

const elProfondeur = $("#profondeur"), elCoup = $("#coup"), repere = $(".rail-repere");
ARRETS.forEach(a => {
  const tic = document.createElement("span");
  tic.className = "rail-tic";
  tic.style.top = (a / (CYCLE - 1)) * 100 + "%";
  $(".rail").appendChild(tic);
});
const boutonSon = $("#bouton-son"), boutonChute = $("#bouton-chute");
let dernierNiveauAffiche = -1;

function coupDuNiveau(n) {
  const ply = ((n % CYCLE) + CYCLE) % CYCLE;
  if (ply === 0) return t("hud.depart");
  return `${Math.ceil(ply / 2)}${ply % 2 === 0 ? "…" : "."} ${notation(OPERA[ply - 1], langue())}`;
}

function majInstruments(force) {
  const n = Math.round(etat.d);
  if (n !== dernierNiveauAffiche || force) {
    dernierNiveauAffiche = n;
    elProfondeur.textContent = nombre(n);
    elCoup.textContent = coupDuNiveau(n);
  }
  const dansCycle = (etat.d % CYCLE) / (CYCLE - 1);
  repere.style.transform = `translateY(${clamp(dansCycle, 0, 1) * 100}cqh)`;
}

function majBoutons() {
  boutonSon.setAttribute("aria-pressed", son.actif ? "true" : "false");
  boutonChute.setAttribute("aria-pressed", etat.auto ? "true" : "false");
}

let minuteurToast = 0;
function toast(texte) {
  let el = $(".toast");
  if (!el) { el = document.createElement("p"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
  el.textContent = texte;
  el.classList.add("visible");
  clearTimeout(minuteurToast);
  minuteurToast = setTimeout(() => el.classList.remove("visible"), 1800);
}

boutonSon.addEventListener("click", () => {
  if (!son.ctx) son.demarrer(true); else son.basculer();
  majBoutons();
  toast(t(son.actif ? "son.oui" : "son.non"));
});
boutonChute.addEventListener("click", () => basculerChute());

function basculerChute() {
  etat.auto = !etat.auto;
  etat.arriveeA = 0;
  etat.derniereEntree = performance.now() - 2000;
  majBoutons();
  toast(t(etat.auto ? "chute.oui" : "chute.non"));
}

function changerVitesse(sens) {
  etat.vitesse = clamp(etat.vitesse + sens, 0, VITESSES.length - 1);
  toast(t("vitesse", { v: t("vitesses")[etat.vitesse] }));
}

/* ------------------------------------------------------------ les gestes */

addEventListener("wheel", e => {
  if (!etat.entre || dialogueOuvert()) return;
  e.preventDefault();
  let dy = e.deltaY;
  if (e.deltaMode === 1) dy *= 32;
  else if (e.deltaMode === 2) dy *= innerHeight;
  pousser(clamp(dy, -300, 300) * 0.0035);
}, { passive: false });

let doigt = null;
addEventListener("touchstart", e => {
  if (!etat.entre || dialogueOuvert() || e.touches.length !== 1) return;
  doigt = { y: e.touches[0].clientY };
}, { passive: true });
addEventListener("touchmove", e => {
  if (!doigt || dialogueOuvert()) return;
  const y = e.touches[0].clientY;
  const dy = y - doigt.y;
  doigt.y = y;
  if (Math.abs(dy) > 0) { e.preventDefault(); pousser(-dy * 0.012); }
}, { passive: false });
addEventListener("touchend", () => { doigt = null; });

addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse") return;
  etat.souris = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5];
});

document.querySelector(".cases").addEventListener("pointerenter", () => { etat.survol = true; }, true);
document.querySelector(".cases").addEventListener("pointerleave", () => { etat.survol = false; }, true);

addEventListener("keydown", e => {
  if (!etat.entre) {
    if (etat.pret && !e.ctrlKey && !e.metaKey && !e.altKey && !["Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) {
      const cible = document.activeElement;
      if (cible && cible.id === "entrer-muet" && (e.key === "Enter" || e.key === " ")) return;
      if (cible && cible.tagName === "A" && e.key === "Enter") return;
      e.preventDefault();
      entrer(true);
    }
    return;
  }
  if (dialogueOuvert() || e.ctrlKey || e.metaKey || e.altKey) return;
  const surBouton = e.target.closest && e.target.closest("button, a, input, select, textarea");
  switch (e.key) {
    case "ArrowDown": case "PageDown": case "j":
      e.preventDefault(); aller(arretSuivant(Math.max(etat.d, etat.cible))); break;
    case "ArrowUp": case "PageUp": case "k":
      e.preventDefault(); aller(arretPrecedent(Math.min(etat.d, etat.cible))); break;
    case "Home": e.preventDefault(); aller(0, true); break;
    case "End": e.preventDefault(); aller(ARRETS[ARRETS.length - 1] + Math.floor(etat.d / CYCLE) * CYCLE); break;
    case " ":
      if (surBouton) return;
      e.preventDefault(); basculerChute(); break;
    case "f": case "F": ouvrir("tiroir-feuille"); break;
    case "m": case "M": boutonSon.click(); break;
    case "?": ouvrir("tiroir-aide"); break;
    case "[": changerVitesse(-1); break;
    case "]": changerVitesse(1); break;
    default:
      if (/^[1-7]$/.test(e.key)) { const k = Number(e.key) - 1; aller(niveauCase(k, etat.d), Math.abs(niveauCase(k, etat.d) - etat.d) > 12); }
  }
});

/* ------------------------------------------------------------ le prélude */

const prelude = $("#prelude"), elEtat = $("#prelude-etat"), bobine = $(".bobine i");

// Les graduations des deux cadrans de la pendule
document.querySelectorAll(".graduations").forEach(g => {
  let html = "";
  for (let i = 0; i < 60; i++) {
    const grand = i % 5 === 0, a = (i / 60) * Math.PI * 2;
    const r1 = grand ? 33 : 36.5, r2 = 39.5;
    html += `<line x1="${(Math.sin(a) * r1).toFixed(2)}" y1="${(-Math.cos(a) * r1).toFixed(2)}" x2="${(Math.sin(a) * r2).toFixed(2)}" y2="${(-Math.cos(a) * r2).toFixed(2)}" class="${grand ? "tic-grand" : "tic"}"/>`;
  }
  g.innerHTML = html;
});
$(".cadran-g").classList.add("tourne");

function entrer(avecSon) {
  if (etat.entre || !etat.pret) return;
  etat.entre = true;
  son.demarrer(avecSon);
  son.pendule();
  prelude.classList.add("leve");
  $(".cadran-g").classList.remove("tourne");
  $(".cadran-d").classList.add("tourne");
  root.classList.add("dedans");
  majBoutons();
  setTimeout(() => { prelude.hidden = true; }, 1400);
  etat.derniereEntree = performance.now();
  etat.arriveeA = performance.now() + 2500;
  const k = idsCases.indexOf(decodeURIComponent(location.hash.slice(1)));
  if (k > 0) setTimeout(() => aller(ARRETS[k], ARRETS[k] > 12), 900);
  $("#cases").focus({ preventScroll: true });
}

$("#entrer").addEventListener("click", e => { e.stopPropagation(); entrer(true); });
$("#entrer-muet").addEventListener("click", e => { e.stopPropagation(); entrer(false); });
prelude.addEventListener("click", e => { if (!e.target.closest("a, button")) entrer(true); });

async function preparer() {
  const debut = performance.now();
  const avancer = p => {
    bobine.style.transform = `scaleX(${p})`;
    const cle = p < 0.35 ? "prelude.etat0" : p < 0.8 ? "prelude.etat1" : "prelude.etat2";
    if (elEtat.dataset.cle !== cle) {
      elEtat.dataset.cle = cle;
      elEtat.removeAttribute("data-i18n");
      elEtat.textContent = t(cle);
    }
  };
  avancer(0.05);
  chargerStats(); // en avance : les chiffres seront là quand on arrivera à la case II
  let message = "prelude.pret";
  try {
    await descente.preparer(avancer);
  } catch (err) {
    console.warn("La chute ne peut pas être dessinée :", err);
    root.classList.add("sans-webgl");
    message = "prelude.sansWebgl";
  }
  await Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 2500))]);
  const reste = 1700 - (performance.now() - debut);
  if (reste > 0) await new Promise(r => setTimeout(r, reste));
  avancer(1);
  elEtat.dataset.cle = message;
  elEtat.textContent = t(message);
  etat.pret = true;
  prelude.classList.add("pret");
  $("#entrer").focus({ preventScroll: true });
}
preparer();

/* ------------------------------------------------------------ chaque image */

let avant = performance.now(), derniereD = -1;

function majCases(maintenant) {
  let active = -1;
  cases.forEach((el, k) => {
    const L = niveauCase(k, etat.d);
    const ecart = etat.d - L;
    const a = 1 - lisse(0.12, 0.6, Math.abs(ecart));
    if (Math.abs(ecart) < 0.4) active = k;
    el.style.opacity = a.toFixed(3);
    el.style.transform = reduit ? "" : `translate3d(0, ${(-ecart * 60).toFixed(1)}px, 0) scale(${(1 + ecart * 0.1).toFixed(4)})`;
    const visible = a > 0.02;
    if (el.classList.contains("visible") !== visible) el.classList.toggle("visible", visible);
  });
  if (active !== etat.caseActive) {
    if (etat.caseActive >= 0) { const ancien = cases[etat.caseActive]; ancien.inert = true; ancien.classList.remove("active"); }
    etat.caseActive = active;
    if (active >= 0) {
      const el = cases[active];
      el.inert = false;
      el.classList.add("active");
      if (etat.entre) {
        $("#annonce").textContent = t("annonce", { num: ROMAINS[active], titre: el.querySelector("h2").textContent });
        try { history.replaceState(null, "", active === 0 ? location.pathname + location.search : "#" + idsCases[active]); } catch (e) { /* fichier local */ }
      }
    }
  }
}
cases.forEach(c => { c.inert = true; });

function sonsDeChute() {
  const n = Math.floor(etat.d + 1e-4);
  if (n === etat.niveauSon) return;
  if (n > etat.niveauSon) {
    const ply = ((n % CYCLE) + CYCLE) % CYCLE;
    const san = ply ? OPERA[ply - 1] : "";
    if (san.endsWith("#")) son.mat();
    son.toc({ force: 0.75, prise: san.includes("x"), echec: san.includes("+"), aigu: (ply % 6) / 6 - 0.3 });
  } else {
    son.toc({ force: 0.35, aigu: 0.8 });
  }
  etat.niveauSon = n;
}

function image(maintenant) {
  requestAnimationFrame(image);
  const dt = Math.min(0.05, (maintenant - avant) / 1000);
  avant = maintenant;

  if (etat.entre) {
    // Le geste est fini : on va à la case la plus proche
    if (etat.aRecaler && maintenant - etat.derniereEntree > (doigt ? 1e9 : 200)) recaler();

    // La chute libre : on reste un moment à chaque case, puis on continue
    if (etat.auto && !dialogueOuvert() && !etat.rapide && !etat.survol && maintenant - etat.derniereEntree > 2500) {
      const surArret = Math.abs(etat.d - etat.cible) < 0.004 && indiceArret(etat.cible) >= 0 && Math.abs(etat.cible - Math.round(etat.cible)) < 1e-6;
      if (surArret) {
        if (!etat.arriveeA) etat.arriveeA = maintenant;
        const el = cases[indiceArret(etat.cible)];
        const lecture = clamp(3000 + el.textContent.trim().length * 25, 6000, 13000);
        if (maintenant - etat.arriveeA > lecture) aller(arretSuivant(etat.cible));
      }
    } else if (etat.survol || dialogueOuvert()) etat.arriveeA = 0;

    // Le mouvement : une vitesse qui s'adapte doucement, sans dépasser la cible
    const vmax = VITESSES[etat.vitesse] * (etat.rapide ? 4.5 : 1);
    const ecart = etat.cible - etat.d;
    const voulue = clamp(ecart * 2.6, -vmax, vmax);
    etat.vel += (voulue - etat.vel) * (1 - Math.exp(-dt * 5));
    const suivant = etat.d + etat.vel * dt;
    if (Math.sign(etat.cible - suivant) !== Math.sign(ecart) || Math.abs(ecart) < 0.0008) {
      etat.d = etat.cible; etat.vel = 0; etat.rapide = false;
    } else etat.d = suivant;
    if (etat.d < 0) { etat.d = 0; etat.vel = 0; }
    sonsDeChute();
  }

  // La souris décale un peu la vue
  etat.decalage[0] += (etat.souris[0] * 26 - etat.decalage[0]) * (1 - Math.exp(-dt * 2));
  etat.decalage[1] += (etat.souris[1] * 18 - etat.decalage[1]) * (1 - Math.exp(-dt * 2));

  if (etat.d !== derniereD) {
    majCases(maintenant);
    majInstruments(false);
    derniereD = etat.d;
  }

  // Sur un téléphone, un tiroir ouvert couvre tout l'écran : inutile de dessiner dessous
  const cache = dialogueOuvert() && innerWidth < 720;
  if (etat.pret && !cache && descente.pret) descente.rendre(etat.d, maintenant / 1000, reduit ? [0, 0] : etat.decalage);
}
requestAnimationFrame(image);
majCases(performance.now());
majInstruments(true);
majBoutons();

document.addEventListener("visibilitychange", () => { descente.reprendre(); avant = performance.now(); });
