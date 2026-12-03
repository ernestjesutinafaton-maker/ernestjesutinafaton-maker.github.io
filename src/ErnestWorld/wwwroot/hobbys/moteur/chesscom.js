/* =========================================================================
   Mes parties, en direct de l'API publique de Chess.com (https://www.chess.com/news/view/published-data-api).
   Elle ne demande pas de clé et autorise les appels depuis n'importe quel site.
   - le profil et les statistiques : pour la case II et son tiroir ;
   - les parties du mois : pour les ouvertures, l'évolution du classement et la dernière partie.
   Si Chess.com ne répond pas, on affiche un instantané daté plutôt qu'une case vide.
   ========================================================================= */

import { Chess } from "../lib/chess/chess.js";
import { t, nombre, date, langue } from "./textes.js";
import { Plateau, piecesDe, notation } from "./plateau.js";

export const JOUEUR = "slazy-corps";
export const PROFIL = "https://www.chess.com/member/" + JOUEUR;
const API = "https://api.chess.com/pub/player/" + JOUEUR;

// Les chiffres relevés le 20 novembre 2026, au cas où l'API serait injoignable.
const INSTANTANE = {
  date: "2026-11-20",
  profil: { joined: 1750627945, location: "Lyon", league: "Legend" },
  stats: {
    chess_rapid: { last: { rating: 1608 }, best: { rating: 1686, game: "https://www.chess.com/game/live/184523546304" }, record: { win: 2448, loss: 2263, draw: 230 } },
    chess_blitz: { last: { rating: 1378 }, best: { rating: 1426, game: "https://www.chess.com/game/live/185233228040" }, record: { win: 1232, loss: 1082, draw: 89 } },
    chess_bullet: { last: { rating: 1404 }, best: { rating: 1412, game: "https://www.chess.com/game/live/187290584322" }, record: { win: 607, loss: 498, draw: 33 } },
    chess_daily: { last: { rating: 855 }, best: { rating: 1131 }, record: { win: 14, loss: 23, draw: 0 } },
    tactics: { highest: { rating: 1578 } },
    puzzle_rush: { best: { score: 26 } }
  }
};

async function json(url) {
  const r = await fetch(url, { headers: { Accept: "application/json" } });
  if (!r.ok) throw new Error(url + " : " + r.status);
  return r.json();
}

const echapper = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/* ------------------------------------------------------------ profil et statistiques */

let promesseStats = null;
/** { profil, stats, instantane } : chargé une seule fois. */
export function chargerStats() {
  if (!promesseStats) {
    promesseStats = Promise.all([json(API), json(API + "/stats")])
      .then(([profil, stats]) => ({ profil, stats, instantane: false }))
      .catch(() => ({ ...INSTANTANE, instantane: true }));
  }
  return promesseStats;
}

const CADENCES = [["chess_rapid", "rapid"], ["chess_blitz", "blitz"], ["chess_bullet", "bullet"]];

function totalParties(stats) {
  return ["chess_rapid", "chess_blitz", "chess_bullet", "chess_daily"].reduce((s, k) => {
    const r = stats[k] && stats[k].record;
    return s + (r ? (r.win || 0) + (r.loss || 0) + (r.draw || 0) : 0);
  }, 0);
}

/** Le titre et le texte de la case II, avec les vrais chiffres. */
export async function remplirCase(titre, texte) {
  const { profil, stats } = await chargerStats();
  const rapide = stats.chess_rapid;
  if (!rapide || !rapide.last) {
    titre.textContent = t("c1.titreSecours");
    texte.textContent = t("c1.texteSecours");
    return;
  }
  titre.innerHTML = t("c1.titre", { elo: `<span class="chiffre-vivant">${nombre(rapide.last.rating)}</span>` });
  texte.textContent = t("c1.texte", {
    parties: nombre(totalParties(stats)),
    depuis: date(new Date(profil.joined * 1000), { month: "long", year: "numeric" }),
    record: nombre(rapide.best ? rapide.best.rating : rapide.last.rating)
  });
}

function barre(record) {
  const v = record.win || 0, n = record.draw || 0, d = record.loss || 0, tot = Math.max(1, v + n + d);
  const pc = x => Math.round((x / tot) * 100);
  return `<div class="barre-resultats" role="img" aria-label="${echapper(t("stats.barre", { v: pc(v), n: pc(n), d: pc(d) }))}">` +
    `<span class="r-v" style="flex-grow:${v}"></span><span class="r-n" style="flex-grow:${n}"></span><span class="r-d" style="flex-grow:${d}"></span></div>`;
}

/** Le tiroir « Mon échiquier ». */
export async function afficherStats(conteneur) {
  const { profil, stats, instantane, date: dateInstantane } = await chargerStats();
  const cartes = CADENCES.filter(([k]) => stats[k] && stats[k].last).map(([k, nom]) => {
    const s = stats[k], r = s.record || {};
    const tot = (r.win || 0) + (r.loss || 0) + (r.draw || 0);
    const record = s.best
      ? (s.best.game
        ? `<a href="${echapper(s.best.game)}" target="_blank" rel="noopener" title="${echapper(t("stats.voirRecord"))}">${nombre(s.best.rating)}</a>`
        : nombre(s.best.rating))
      : "—";
    return `<article class="cadence">
      <h3>${t(nom)}</h3>
      <p class="cadence-elo">${nombre(s.last.rating)}</p>
      <p class="cadence-record">${t("stats.record", { r: record })}</p>
      ${barre(r)}
      <p class="cadence-bilan">${t("stats.bilan", { v: nombre(r.win || 0), n: nombre(r.draw || 0), d: nombre(r.loss || 0) })}</p>
      <p class="cadence-total">${t("stats.parties", { n: nombre(tot) })}</p>
    </article>`;
  }).join("");

  const autres = [];
  if (stats.tactics && stats.tactics.highest) autres.push([t("stats.problemes"), nombre(stats.tactics.highest.rating)]);
  if (stats.puzzle_rush && stats.puzzle_rush.best) autres.push([t("stats.rush"), nombre(stats.puzzle_rush.best.score)]);
  if (stats.chess_daily && stats.chess_daily.last) autres.push([t("stats.correspondance"), nombre(stats.chess_daily.last.rating)]);

  const membre = profil.joined ? t("stats.membre", { date: date(new Date(profil.joined * 1000), { month: "long", year: "numeric" }) }) : "";
  const lieu = [profil.location, profil.league ? t("stats.ligue", { ligue: profil.league }) : ""].filter(Boolean).map(echapper).join(" · ");

  conteneur.innerHTML = `
    <div class="joueur">
      <p class="joueur-nom mono">${JOUEUR}</p>
      <p class="joueur-meta">${[lieu, membre, t("stats.parties", { n: nombre(totalParties(stats)) })].filter(Boolean).join(" · ")}</p>
    </div>
    <div class="cadences">${cartes}</div>
    <dl class="autres-chiffres">${autres.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>
    <p class="note">${instantane ? t("stats.instantane", { date: date(new Date(dateInstantane), { day: "numeric", month: "long", year: "numeric" }) }) : t("stats.source")}</p>
    <p><a class="bouton bouton-plein" href="${PROFIL}" target="_blank" rel="noopener">${t("stats.profil")} <span aria-hidden="true">↗</span></a></p>`;
}

/* ------------------------------------------------------------ les parties du mois */

let promesseParties = null;
/** Les parties d'échecs classiques des 30 derniers jours (ou plus si le mois commence). */
export function chargerParties() {
  if (!promesseParties) {
    promesseParties = (async () => {
      const { archives } = await json(API + "/games/archives");
      if (!archives || !archives.length) return { parties: [], mois: [] };
      const derniers = archives.slice(-2).reverse();
      let parties = [], mois = [];
      for (const url of derniers) {
        const { games } = await json(url);
        const [a, m] = url.split("/").slice(-2).map(Number);
        mois.unshift(new Date(a, m - 1, 1));
        parties = (games || []).concat(parties);
        if (parties.length >= 40) break;
      }
      parties = parties.filter(p => p.rules === "chess" && p.pgn);
      parties.sort((a, b) => a.end_time - b.end_time);
      return { parties, mois };
    })();
    promesseParties.catch(() => { promesseParties = null; });
  }
  return promesseParties;
}

// La famille d'une ouverture, à partir de l'adresse donnée par Chess.com :
// « Philidor-Defense-3.Bc4 » → « Philidor Defense ».
const MOTS_FIN = new Set(["Defense", "Opening", "Game", "Gambit", "Attack", "System"]);
const JOLIS = { Kings: "King's", Queens: "Queen's", Bishops: "Bishop's", Alekhines: "Alekhine's", Petrovs: "Petrov's", Owens: "Owen's", Birds: "Bird's", Larsens: "Larsen's" };
const FR_OUV = {
  "Philidor Defense": "Défense Philidor", "Sicilian Defense": "Défense sicilienne", "French Defense": "Défense française",
  "Caro-Kann Defense": "Défense Caro-Kann", "King's Pawn Opening": "Ouverture du pion roi", "Queen's Pawn Opening": "Ouverture du pion dame",
  "Vienna Game": "Partie viennoise", "Italian Game": "Partie italienne", "Ruy Lopez Opening": "Partie espagnole",
  "Scotch Game": "Partie écossaise", "Petrov's Defense": "Défense Petrov", "Alekhine's Defense": "Défense Alekhine",
  "Scandinavian Defense": "Défense scandinave", "Pirc Defense": "Défense Pirc", "Modern Defense": "Défense moderne",
  "Bishop's Opening": "Ouverture du fou", "Four Knights Game": "Partie des quatre cavaliers", "Three Knights Opening": "Partie des trois cavaliers",
  "Queen's Gambit": "Gambit dame", "King's Gambit": "Gambit roi", "English Opening": "Ouverture anglaise", "Reti Opening": "Ouverture Réti",
  "London System": "Système de Londres", "Dutch Defense": "Défense hollandaise", "Center Game": "Partie du centre",
  "Ponziani Opening": "Ouverture Ponziani", "Danish Gambit": "Gambit danois", "Elephant Gambit": "Gambit de l'éléphant",
  "Englund Gambit": "Gambit Englund", "King's Indian Defense": "Défense est-indienne", "Nimzo-Indian Defense": "Défense nimzo-indienne",
  "Queen's Indian Defense": "Défense ouest-indienne", "Grunfeld Defense": "Défense Grünfeld", "Slav Defense": "Défense slave",
  "Bird's Opening": "Ouverture Bird", "Owen's Defense": "Défense Owen", "Nimzowitsch Defense": "Défense Nimzowitsch",
  "Indian Game": "Début indien", "Mieses Opening": "Ouverture Mieses", "Van Geet Opening": "Ouverture Van Geet",
  "Polish Opening": "Ouverture polonaise", "Grob Opening": "Ouverture Grob", "Benoni Defense": "Défense Benoni",
  "Old Indian Defense": "Défense vieille-indienne", "Latvian Gambit": "Gambit letton", "Budapest Gambit": "Gambit de Budapest",
  "Nimzo-Larsen Attack": "Attaque Nimzo-Larsen", "Kings Indian Attack": "Attaque est-indienne", "King's Indian Attack": "Attaque est-indienne",
  "Colle System": "Système Colle", "Trompowsky Attack": "Attaque Trompowsky", "Alapin Sicilian Defense": "Défense sicilienne Alapin"
};

export function familleOuverture(adresse) {
  if (!adresse) return null;
  const slug = decodeURIComponent(adresse.split("/").pop() || "");
  const mots = slug.split("-").filter(Boolean);
  const garde = [];
  for (const m of mots) {
    if (/^\d/.test(m)) break;
    garde.push(m);
    if (MOTS_FIN.has(m)) break;
    if (garde.length >= 4) break;
  }
  if (!garde.length) return null;
  let nom = garde.map(m => JOLIS[m] || m).join(" ").replace(/^Caro Kann/, "Caro-Kann").replace(/^Nimzo Indian/, "Nimzo-Indian").replace(/^Nimzo Larsen/, "Nimzo-Larsen");
  return nom;
}

const nomOuverture = nom => (langue() === "fr" && FR_OUV[nom]) || nom;

const NULLES = new Set(["agreed", "repetition", "stalemate", "insufficient", "50move", "timevsinsufficient"]);
function monResultat(partie) {
  const moi = partie.white.username.toLowerCase() === JOUEUR ? "white" : "black";
  const lui = moi === "white" ? "black" : "white";
  const r = partie[moi].result;
  const issue = r === "win" ? "win" : NULLES.has(r) ? "draw" : "lose";
  const comment = issue === "win" ? partie[lui].result : r;
  return { moi, lui, issue, comment };
}

function cadence(tc) {
  if (!tc) return "";
  if (tc.includes("/")) return t("cadence.jour", { n: Math.round(Number(tc.split("/")[1]) / 86400) });
  const [base, inc] = tc.split("+").map(Number);
  const min = base >= 60 ? Math.round(base / 60) : base / 60;
  return inc ? `${nombre(min)}+${inc}` : t("cadence.min", { n: nombre(min) });
}

// Le classement au fil des parties : une petite courbe en SVG
function courbe(points) {
  if (points.length < 3) return "";
  const l = 520, h = 120, m = 6;
  const min = Math.min(...points), max = Math.max(...points), ec = Math.max(10, max - min);
  const x = i => m + (i / (points.length - 1)) * (l - 2 * m);
  const y = v => h - m - ((v - min) / ec) * (h - 2 * m);
  const d = points.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("");
  const dernier = points[points.length - 1];
  return `<svg class="courbe" viewBox="0 0 ${l} ${h}" role="img" aria-label="${nombre(points[0])} → ${nombre(dernier)}">
    <path d="${d} L${x(points.length - 1)} ${h - m} L${m} ${h - m}Z" class="courbe-aire"/>
    <path d="${d}" class="courbe-ligne"/>
    <circle cx="${x(points.length - 1)}" cy="${y(dernier)}" r="3.5" class="courbe-point"/>
    </svg>
    <p class="courbe-legende"><span>${nombre(points[0])}</span><span>min ${nombre(min)} · max ${nombre(max)}</span><span>${nombre(dernier)}</span></p>`;
}

/** Le tiroir « Mes ouvertures ». */
export async function afficherOuvertures(conteneur) {
  let donnees;
  try { donnees = await chargerParties(); }
  catch (e) { conteneur.innerHTML = `<p class="note">${t("ouv.erreur")}</p>`; return; }
  const { parties, mois } = donnees;
  if (!parties.length) { conteneur.innerHTML = `<p class="note">${t("ouv.vide")}</p>`; return; }

  const nomMois = d => date(d, { month: "long", year: "numeric" });
  const periode = mois.length > 1
    ? t("ouv.periodeDeux", { mois1: date(mois[0], { month: "long" }), mois2: nomMois(mois[1]) })
    : t("ouv.periodeMois", { mois: nomMois(mois[0]) });

  const parCadence = {};
  parties.forEach(p => { parCadence[p.time_class] = (parCadence[p.time_class] || 0) + 1; });
  const detail = ["rapid", "blitz", "bullet", "daily"].filter(k => parCadence[k]).map(k => t("ouv.detail." + k, { n: nombre(parCadence[k]) })).join(", ");

  const familles = { white: {}, black: {} };
  const rapides = [];
  for (const p of parties) {
    const r = monResultat(p);
    const nom = familleOuverture(p.eco) || "?";
    const f = familles[r.moi][nom] || (familles[r.moi][nom] = { nom, win: 0, draw: 0, loss: 0, n: 0 });
    f.n++;
    f[r.issue === "lose" ? "loss" : r.issue]++;
    if (p.time_class === "rapid") rapides.push(p[r.moi].rating);
  }
  const liste = camp => Object.values(familles[camp]).sort((a, b) => b.n - a.n).slice(0, 5).map(f => {
    const score = Math.round(((f.win + f.draw / 2) / f.n) * 100);
    const nom = f.nom === "?" ? t("ouv.autre") : nomOuverture(f.nom);
    return `<li>
      <p class="ouv-ligne"><span class="ouv-nom">${echapper(nom)}</span><span class="ouv-n">${t("ouv.nb", { n: nombre(f.n) })}</span></p>
      ${barre(f)}
      <p class="ouv-score">${t("ouv.score", { s: score })}</p>
    </li>`;
  }).join("");

  conteneur.innerHTML = `
    <p class="resume">${t("ouv.resume", { n: nombre(parties.length), periode, detail })}</p>
    <div class="ouvertures">
      <section><h3>${t("ouv.blancs")}</h3><ol>${liste("white")}</ol></section>
      <section><h3>${t("ouv.noirs")}</h3><ol>${liste("black")}</ol></section>
    </div>
    ${rapides.length > 2 ? `<h3 class="tiroir-h3">${t("ouv.classement", { periode })}</h3>${courbe(rapides)}` : ""}
    <h3 class="tiroir-h3">${t("ouv.derniere")}</h3>
    <div class="derniere"></div>`;
  afficherDernierePartie(conteneur.querySelector(".derniere"), parties[parties.length - 1]);
}

/** La dernière partie, à rejouer coup par coup. */
function afficherDernierePartie(el, partie) {
  const jeu = new Chess();
  try { jeu.loadPgn(partie.pgn); } catch (e) { el.innerHTML = ""; return; }
  const coups = jeu.history({ verbose: true });
  const r = monResultat(partie);
  const fin = r.comment && t("fin." + r.comment) !== "fin." + r.comment ? " " + t("fin." + r.comment) : "";
  const quand = date(new Date(partie.end_time * 1000), { day: "numeric", month: "long" });
  const infos = [
    t(partie.time_class) + (partie.time_control ? " · " + cadence(partie.time_control) : ""),
    t(r.moi === "white" ? "ouv.avecBlancs" : "ouv.avecNoirs"),
    `<b class="res-${r.issue}">${t("res." + r.issue)}${fin}</b>`,
    t("ouv.contre", { elo: nombre(partie[r.lui].rating) }),
    quand
  ];

  el.innerHTML = `
    <p class="partie-infos">${infos.join(" · ")}</p>
    <div class="plateau-cadre"><div class="plateau-derniere"></div></div>
    <div class="lecteur" role="group" aria-label="${echapper(t("ouv.coups"))}">
      <button type="button" class="bouton-rond" data-pas="debut" aria-label="${t("ouv.debut")}">⏮</button>
      <button type="button" class="bouton-rond" data-pas="-1" aria-label="${t("ouv.prec")}">◀</button>
      <p class="lecteur-coup" aria-live="polite"></p>
      <button type="button" class="bouton-rond" data-pas="1" aria-label="${t("ouv.suiv")}">▶</button>
      <button type="button" class="bouton-rond" data-pas="fin" aria-label="${t("ouv.fin")}">⏭</button>
    </div>
    <ol class="liste-coups"></ol>
    <p><a href="${echapper(partie.url)}" target="_blank" rel="noopener">${t("ouv.voir")} <span aria-hidden="true">↗</span></a></p>`;

  const plateau = new Plateau(el.querySelector(".plateau-derniere"), {
    orientation: r.moi === "white" ? "w" : "b",
    etiquette: t("ouv.plateau")
  });
  const liste = el.querySelector(".liste-coups");
  liste.innerHTML = coups.map((c, i) => (i % 2 === 0 ? `<li><span class="lc-num">${i / 2 + 1}.</span>` : "") +
    `<button type="button" data-i="${i + 1}">${notation(c.san, langue())}</button>` + (i % 2 === 1 || i === coups.length - 1 ? "</li>" : "")).join("");
  const affichage = el.querySelector(".lecteur-coup");
  let i = coups.length;

  const aller = (n, animer) => {
    const precedent = i;
    i = Math.max(0, Math.min(coups.length, n));
    const position = new Chess(i === 0 ? coups[0].before : coups[i - 1].after);
    const marques = {};
    if (i > 0) {
      const c = coups[i - 1];
      marques[c.from] = ["dernier"];
      marques[c.to] = ["dernier"];
      if (position.inCheck()) {
        const roi = position.board().flat().find(p => p && p.type === "k" && p.color === position.turn());
        if (roi) marques[roi.square] = ["echec"];
      }
    }
    plateau.afficher(piecesDe(position), { marques, animer: animer && i === precedent + 1 ? { de: coups[i - 1].from, a: coups[i - 1].to } : null });
    affichage.textContent = i === 0 ? t("ouv.depart") : `${Math.ceil(i / 2)}${i % 2 === 0 ? "…" : "."} ${notation(coups[i - 1].san, langue())}`;
    liste.querySelectorAll("button").forEach(b => b.classList.toggle("actif", Number(b.dataset.i) === i));
    const actif = liste.querySelector("button.actif");
    if (actif && animer) actif.scrollIntoView({ block: "nearest", inline: "nearest" });
  };
  el.querySelector(".lecteur").addEventListener("click", e => {
    const b = e.target.closest("[data-pas]");
    if (!b) return;
    const p = b.dataset.pas;
    aller(p === "debut" ? 0 : p === "fin" ? coups.length : i + Number(p), true);
  });
  liste.addEventListener("click", e => {
    const b = e.target.closest("button[data-i]");
    if (b) aller(Number(b.dataset.i), true);
  });
  el.addEventListener("keydown", e => {
    if (e.target.closest(".plateau")) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); aller(i - 1, true); }
    if (e.key === "ArrowRight") { e.preventDefault(); aller(i + 1, true); }
  });
  aller(coups.length, false);
}
