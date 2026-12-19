/* =========================================================================
   Échec et Abyme · le roi infini : le chef d'orchestre.
   Il relie les règles (moteur/regles.js), le monde 3D (moteur/monde.js), le son, le duel,
   et la page (menu, score, boutons). Rien de lourd ici : chaque pièce du puzzle fait son travail.
   ========================================================================= */
import { World } from "./moteur/monde.js";
import { ATTACK } from "./moteur/sprites.js";
import { newGame, kingStatus, playKing, dangerMap, key, advanceDark, strike, strikeDelay, attackDelay, knockBack, activeBoss, pickAttack, moveBoss, attackZone } from "./moteur/regles.js";
import { Sound } from "./moteur/audio.js";
import { Duel } from "./moteur/duel.js";

/* ------------------------------------------------------------ les textes (FR / EN) */

const TEXT = {
  fr: {
    back: "← Portfolio", score: "Score", depth: "Profondeur", best: "Record",
    eyebrow: "Les loisirs d'Ernest Afaton",
    sub: "Le roi infini. Fonce avant que les ténèbres te rattrapent, évite les échecs, affronte les boss.",
    solo: "Jouer en solo", duel: "Duel de scores", rules: "Règles et commandes",
    "l.pawn": "lance : pion", "l.silver": "argent : cavalier", "l.fire": "feu : fou", "l.laser": "laser : tour", "l.magic": "magie : dame", "l.poison": "poison : chimère",
    "r.title": "Les règles",
    "r.1": "Tu es le roi, la pièce noire. Tu avances d'une case, dans les huit directions, aussi vite et aussi souvent que tu veux.",
    "r.2": "Une case attaquée par une pièce ennemie est interdite. Les menaces sont grisées sur le sol.",
    "r.3": "Tu peux manger une pièce ennemie seulement si elle n'est pas protégée par une autre. Les boss aussi.",
    "r.4": "Seuls les boss bougent, de gauche à droite sur leur rangée. Ils attaquent à distance : les cases visées s'allument en couleur, quitte-les avant que le coup parte, sinon ton roi est repoussé en arrière.",
    "r.5": "Les ténèbres avancent derrière toi, de plus en plus vite. Si elles te rattrapent, c'est fini.",
    "r.6": "Tous les 16 rangs, un boss seul : une pièce fusionnée (titan, chimère, reine, dragon). Mange-le ou dépasse-le. Pendant le combat, les ténèbres ralentissent.",
    "r.7": "Score : 10 par rangée gagnée, plus les pièces mangées (pion 30, cavalier et fou 50, tour 80, boss 200 à 400).",
    "r.keys": "Commandes",
    "r.k": "Clique ou touche une case voisine. Ou : flèches ou ZQSD/WASD, diagonales avec le pavé numérique (7 9 1 3), Début/Fin/Page↑/Page↓. M coupe le son, Échap ouvre le menu.",
    ok: "Compris",
    "d.title": "Duel de scores",
    "d.intro": "Entre le même code de salle que ton adversaire. Vous recevez les mêmes pièces aux mêmes rangées : le meilleur score gagne.",
    "d.join": "Rejoindre", "d.start": "Lancer le duel", "d.back": "Retour",
    pts: "points", again: "Rejouer", menu: "Menu",
    // textes de la partie
    check: "Échec ! Fuis !", boss: "Boss : ", mat: "Échec et mat", dark: "Englouti",
    matWhy: "Le roi est resté en échec", hit: "Foudroyé", hitWhy: "L'attaque du boss t'a touché", bossDown: "Boss vaincu !", pushed: "Repoussé !", duelTimeout: "Connexion trop longue.", duelFailed: "Connexion impossible.", darkWhy: "Les ténèbres t'ont rattrapé",
    record: "Nouveau record !", rows: "rangées", caught: "prises", bosses: "boss",
    forbidden: "Case interdite", joined: "Salle rejointe. En attente de joueurs…", players: "joueur(s) dans la salle",
    noRealtime: "Le temps réel n'est pas configuré sur ce site.", duelOver: "Fin du duel", youWin: "Tu gagnes le duel !", rank: "Classement",
    names: { C: "Chancelier", A: "Archevêque", Q: "La Dame", Z: "L'Amazone" },
  },
  en: {
    back: "← Portfolio", score: "Score", depth: "Depth", best: "Best",
    eyebrow: "Ernest Afaton's hobbies",
    sub: "The infinite king. Run before the darkness catches you, dodge checks, face the bosses.",
    solo: "Play solo", duel: "Score duel", rules: "Rules and controls",
    "l.pawn": "spear: pawn", "l.silver": "silver: knight", "l.fire": "fire: bishop", "l.laser": "laser: rook", "l.magic": "magic: queen", "l.poison": "poison: chimera",
    "r.title": "The rules",
    "r.1": "You are the king, the black piece. You move one square, in all eight directions, as fast and as often as you like.",
    "r.2": "A square attacked by an enemy piece is forbidden. Threats are shaded on the floor.",
    "r.3": "You can capture an enemy piece only if no other piece protects it. Bosses too.",
    "r.4": "Only bosses move, left and right on their row. They attack from afar: targeted squares light up in colour, leave them before the blow lands, or your king is knocked back.",
    "r.5": "Darkness advances behind you, faster and faster. If it catches you, it is over.",
    "r.6": "Every 16 rows, a lone boss: a fused piece (titan, chimera, queen, dragon). Capture it or run past it. Darkness slows down during the fight.",
    "r.7": "Score: 10 per row gained, plus captures (pawn 30, knight and bishop 50, rook 80, boss 200 to 400).",
    "r.keys": "Controls",
    "r.k": "Click or tap a neighbouring square. Or: arrow keys or WASD, diagonals with the numpad (7 9 1 3), Home/End/PageUp/PageDown. M mutes, Esc opens the menu.",
    ok: "Got it",
    "d.title": "Score duel",
    "d.intro": "Enter the same room code as your opponent. You get the same pieces on the same rows: the best score wins.",
    "d.join": "Join", "d.start": "Start the duel", "d.back": "Back",
    pts: "points", again: "Play again", menu: "Menu",
    check: "Check! Run!", boss: "Boss: ", mat: "Checkmate", dark: "Swallowed",
    matWhy: "The king stayed in check", hit: "Struck down", hitWhy: "The boss attack hit you", bossDown: "Boss defeated!", pushed: "Knocked back!", duelTimeout: "Connection took too long.", duelFailed: "Could not connect.", darkWhy: "The darkness caught you",
    record: "New record!", rows: "rows", caught: "captures", bosses: "bosses",
    forbidden: "Forbidden square", joined: "Room joined. Waiting for players…", players: "player(s) in the room",
    noRealtime: "Real time is not configured on this site.", duelOver: "Duel over", youWin: "You win the duel!", rank: "Ranking",
    names: { C: "Chancellor", A: "Archbishop", Q: "The Queen", Z: "The Amazon" },
  },
};

let lang = document.documentElement.getAttribute("data-lang") === "en" ? "en" : "fr";
const t = (k) => TEXT[lang][k];

function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.setAttribute("data-lang", lang);
  document.querySelectorAll("[data-i18n]").forEach((el) => { const v = TEXT[lang][el.dataset.i18n]; if (typeof v === "string") el.textContent = v; });
  document.querySelectorAll("[data-set-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)));
  try { localStorage.setItem("ernest-lang", lang); } catch (e) { /* rien */ }
}

/* ------------------------------------------------------------ la page */

const $ = (id) => document.getElementById(id);
const el = {
  hud: $("hud"), score: $("h-score"), depth: $("h-depth"), best: $("h-best"), mBest: $("m-best"),
  banner: $("banner"), pops: $("pops"), flash: $("flash"), dpad: $("dpad"), legend: $("legend"),
  menu: $("menu"), rules: $("rules"), duel: $("duel"), over: $("over"), boardDuel: $("h-duel"), gloom: $("gloom"),
};
const panels = [el.menu, el.rules, el.duel, el.over];
function showPanel(p) { for (const x of panels) x.hidden = x !== p; }

let best = 0;
let newRecord = false;        // la partie en cours a-t-elle battu le record ?
try { best = Number(localStorage.getItem("abyme-best")) || 0; } catch (e) { /* rien */ }
el.best.textContent = el.mBest.textContent = best;

// Enregistre le record dès que possible : le joueur peut quitter avant le panneau de fin
function saveBest() {
  if (!state || state.score <= best) return;
  best = state.score;
  newRecord = true;
  el.best.textContent = el.mBest.textContent = best;
  try { localStorage.setItem("abyme-best", String(best)); } catch (e) { /* rien */ }
}

/* ------------------------------------------------------------ l'état de la partie */

const canvas = $("scene");
let world;
try {
  world = new World(canvas);
} catch (e) {
  document.body.insertAdjacentHTML("beforeend", "<p class='noscript'>WebGL indisponible. / WebGL unavailable.</p>");
  throw e;
}
const sound = new Sound();
let state = null;
let mode = "menu";            // « menu », « solo » ou « duel »
let cooldown = 0;             // petit temps entre deux pas du roi
let queued = null;            // le pas demandé pendant ce temps
let fight = null;             // le combat de boss en cours : { id, phase, clock, pattern, cells }
let pause = 0;                // secondes de cinématique : jeu et ténèbres arrêtés, commandes ignorées
let met = new Set();          // les boss déjà présentés
let strikeClock = 0;          // avant que l'attaque en cours frappe
let checkers = [];            // les pièces qui mettent le roi en échec
let lastMilestone = 0;
let bannerTimer = 0;

function backdrop() {          // un plateau pour faire joli derrière le menu
  state = newGame(1 + Math.floor(Math.random() * 1e6));
  world.setState(state);
  world.mode = "menu";
  world.snapCamera();
}

function say(text, cls = "", duration = 1500) {
  el.banner.textContent = text;
  el.banner.className = "banner on " + cls;
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { el.banner.className = "banner"; }, duration);
}

function pop(gained, pos, big) {
  if (!gained) return;
  const p = world.project(pos);
  const d = document.createElement("div");
  d.className = "pop" + (big ? " big" : "");
  d.textContent = "+" + gained;
  d.style.left = p.x + "px"; d.style.top = p.y + "px";
  el.pops.appendChild(d);
  setTimeout(() => d.remove(), 1300);
}
world.hooks.popup = pop;

function refreshHud() {
  el.score.textContent = state.score;
  el.depth.textContent = state.maxY;
}

function startGame(seed, how) {
  mode = how;
  cooldown = 0; queued = null; strikeClock = 0; checkers = [];
  fight = null; pause = 0; met = new Set();
  lastMilestone = 0;
  newRecord = false;
  state = newGame(seed);
  world.setState(state);
  world.mode = "game";
  world.snapCamera();
  world.hints(state);
  showPanel(null);
  el.hud.hidden = false;
  el.legend.hidden = false;
  el.dpad.hidden = false;
  el.boardDuel.hidden = how !== "duel";
  el.pops.innerHTML = "";
  el.banner.className = "banner";
  refreshHud();
  if (how === "duel") { duel.reset(); duel.sendScore(0, 0, false); }
}

function toMenu() {
  if (mode !== "menu") saveBest();         // partie quittée en route
  mode = "menu";
  fight = null; pause = 0;
  el.banner.className = "banner";
  el.hud.hidden = true; el.legend.hidden = true; el.dpad.hidden = true; el.boardDuel.hidden = true;
  el.gloom.style.opacity = 0;
  el.mBest.textContent = best;
  backdrop();
  showPanel(el.menu);
}

/* ------------------------------------------------------------ le jeu en temps réel */

const playing = () => state && !state.over && mode !== "menu" && panels.every((p) => p.hidden);

function tryMove(dx, dy) {
  if (!playing() || pause > 0) return;
  if (cooldown > 0) { queued = [dx, dy]; return; }
  const x = state.king.x + dx, y = state.king.y + dy;
  if (!kingStatus(state).moves.some((m) => m.x === x && m.y === y)) {
    world.shake = Math.max(world.shake, 0.12);
    sound.click();
    say(t("forbidden"), "alert");
    return;
  }
  const events = playKing(state, x, y);
  cooldown = 0.11;
  world.kingMove(events, { x, y }, state);
  sound.step();
  if (events.captured) (events.captured.boss ? sound.bossDown() : sound.capture());
  if (events.captured?.boss) celebrate(events.captured);
  checkers = [];
  refreshHud();
  if (mode === "duel") duel.sendScore(state.score, state.maxY, false);
  announce();
  checkFight();
}

/* ------------------------------------------------------------ le combat de boss */

// Entre en combat quand un boss est à portée, en sort s'il est dépassé ou mangé
function checkFight() {
  const boss = activeBoss(state);
  if (!boss) {
    if (fight) { fight = null; world.clearAim(state); }
    return;
  }
  if (fight?.id === boss.id) return;
  fight = { id: boss.id, phase: "rest", clock: 0.5, pattern: "", cells: [] };
  if (met.has(boss.id)) return;
  // Première rencontre : la caméra va voir le boss et la bannière donne son nom
  met.add(boss.id);
  pause = 2; queued = null;
  world.cinematic(boss.x, boss.y, 1.7);
  say(t("boss") + t("names")[boss.t], "boss cine", 1900);
  sound.boss();
}

function celebrate(boss) {
  pause = 1.2; queued = null;
  world.bossFall(boss.x, boss.y, boss.t, 1.1);
  say(t("bossDown"), "boss cine", 1200);
}

// En boucle : repos, glissade vers une colonne, visée (les cases s'allument), frappe
function updateFight(dt) {
  fight.clock -= dt;
  if (fight.clock > 0) return;
  const boss = activeBoss(state);
  if (!boss) return;
  if (fight.phase === "rest") {
    const plan = pickAttack(state, boss);
    moveBoss(state, boss, plan.x);
    world.bossSlide(boss, state);
    Object.assign(fight, { phase: "move", clock: 0.45, pattern: plan.pattern });
  } else if (fight.phase === "move") {
    const cells = attackZone(state, boss, fight.pattern);
    if (!cells) { fight.phase = "rest"; fight.clock = 0.5; return; }
    world.aim(boss, cells, state);
    sound.check();
    Object.assign(fight, { phase: "aim", clock: attackDelay(state), cells });
  } else {
    const hit = fight.cells.some((c) => c.x === state.king.x && c.y === state.king.y);
    world.clearAim(state);
    playAttackSound(boss.t);
    world.bossStrike(boss, fight.cells);
    fight.phase = "rest"; fight.clock = 1;
    if (hit) {                          // touché : le roi est projeté en arrière
      knockBack(state);
      cooldown = 0.5; queued = null; checkers = [];
      world.kingKnock(state);
      say(t("pushed"), "alert");
      checkFight();
    }
  }
}

function playAttackSound(type) {
  const n = ATTACK[type].name;
  sound.hit(n === "laser" ? "laser" : n === "feu" ? "fire" : n === "magie" ? "magic" : "silver");
}

// Qui met le roi en échec ? Dès qu'il l'est, le compte à rebours démarre.
function watchCheck() {
  if (!state.check) { if (checkers.length) { checkers = []; world.threaten([], state); } return; }
  if (checkers.length) return;
  const k = state.king;
  checkers = (dangerMap(state, k.y, k.y).get(key(k.x, k.y)) || []).map((p) => p.id);
  strikeClock = strikeDelay(state);
  world.threaten(checkers, state);
  say(t("check"), "alert");
  sound.check();
}

function tick(dt) {
  if (!playing()) return;
  if (pause > 0) { pause -= dt; return; }
  cooldown -= dt;
  if (cooldown <= 0 && queued) { const [dx, dy] = queued; queued = null; tryMove(dx, dy); }
  const fell = advanceDark(state, fight ? dt * 0.5 : dt);     // ténèbres à moitié vitesse pendant un combat
  if (state.over) { end(); return; }
  if (fell.length) sound.fall();
  world.darkStep(state, fell);
  el.gloom.style.opacity = Math.max(0, Math.min(1, 1 - (state.king.y - state.dark - 0.5) / 4.5));

  if (state.check && checkers.length) {
    strikeClock -= dt;
    if (strikeClock <= 0) {
      const list = [...state.pieces.values()].filter((p) => checkers.includes(p.id));
      strike(state);
      if (list.length) playAttackSound(list[0].t);
      end();
    }
  }
  if (!state.over) checkFight();
  if (!state.over && fight && pause <= 0) updateFight(dt);
  if (!state.over) watchCheck();
}

function end() {
  queued = null;
  saveBest();
  el.dpad.hidden = true;
  if (state.reason === "dark") { world.swallow(); el.gloom.style.opacity = 1; }
  else world.strikeFx(checkers);
  const ended = state;
  setTimeout(() => { if (state === ended && mode !== "menu") finish(); }, state.reason === "dark" ? 700 : 1700);
}

// Les annonces : un cap de profondeur (les boss ont leur propre entrée en scène)
function announce() {
  const m = Math.floor(state.maxY / 10);
  if (m > lastMilestone) { lastMilestone = m; if (!el.banner.classList.contains("on")) say(`${m * 10} ${t("rows")}`); }
}

/* ------------------------------------------------------------ la fin de la partie */

function finish() {
  saveBest();
  if (mode === "duel") duel.sendScore(state.score, state.maxY, true);
  sound.fall();
  $("o-why").textContent = t(state.reason + "Why");
  $("o-title").textContent = t(state.reason);
  $("o-score").textContent = state.score;
  $("o-stats").textContent = `${state.maxY} ${state.maxY === 1 ? t("rows").slice(0, -1) : t("rows")} · ${state.captures} ${t("caught")} · ${state.bossesKilled} ${t("bosses")}` + (newRecord ? " · " + t("record") : "");
  $("o-rank").hidden = mode !== "duel";
  if (mode === "duel") renderList($("o-rank"), duel.list());
  showPanel(el.over);
}

/* ------------------------------------------------------------ le duel */

function renderList(ol, list) {
  ol.innerHTML = "";
  list.forEach((p, i) => {
    const li = document.createElement("li");
    if (p.me) li.className = "me";
    if (p.dead) li.className += " dead";
    li.innerHTML = `<span></span><span></span>`;
    li.children[0].textContent = `${i + 1}. ${p.name}`;
    li.children[1].textContent = `${p.score}  ·  ${p.depth}`;
    ol.appendChild(li);
  });
}

// « Lancer » reste bloqué hors salle, ou tant qu'un joueur de la salle a une partie en cours
function refreshStart() { $("d-start").disabled = !duel.canStart; }

const duel = new Duel({
  onPlayers: (list) => { renderList($("d-list"), list); $("d-state").textContent = `${list.length} ${t("players")}`; refreshStart(); },
  onStart: (seed) => {
    if (mode === "duel" && state && !state.over) return;      // on ne coupe jamais une partie en cours
    startGame(seed, "duel");
  },
  onScore: (list) => { renderList(el.boardDuel, list); if (!el.over.hidden) renderList($("o-rank"), list); refreshStart(); },
});

// Quitte la salle et vide aussitôt l'écran du duel
function leaveDuel() {
  const done = duel.leave();
  $("d-list").innerHTML = "";
  $("d-state").textContent = "";
  refreshStart();
  return done;
}

$("b-duel").addEventListener("click", () => { sound.click(); showPanel(el.duel); $("d-state").textContent = duel.available ? "" : t("noRealtime"); });
$("d-back").addEventListener("click", async () => { sound.click(); await leaveDuel(); toMenu(); });
$("d-start").addEventListener("click", () => { sound.click(); duel.start(); });
$("d-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const code = $("d-code").value.trim().toUpperCase();
  if (!code) return;
  sound.click();
  $("d-state").textContent = "…";
  $("d-start").disabled = true;
  // join() renvoie false si on a quitté entre-temps : on n'affiche alors plus rien
  try { if (await duel.join(code)) { $("d-state").textContent = t("joined"); refreshStart(); } }
  catch (err) { $("d-state").textContent = t({ noRealtime: "noRealtime", timeout: "duelTimeout" }[err.message] || "duelFailed"); }
});

/* ------------------------------------------------------------ les commandes */

$("b-solo").addEventListener("click", () => { sound.click(); startGame(1 + Math.floor(Math.random() * 2 ** 30), "solo"); });
$("b-rules").addEventListener("click", () => { sound.click(); showPanel(el.rules); });
document.querySelectorAll("[data-close]").forEach((b) => b.addEventListener("click", () => { sound.click(); showPanel(mode === "menu" ? el.menu : null); }));
$("o-again").addEventListener("click", () => {
  sound.click();
  if (mode === "duel") { showPanel(el.duel); el.hud.hidden = true; el.legend.hidden = true; el.boardDuel.hidden = true; }
  else startGame(1 + Math.floor(Math.random() * 2 ** 30), "solo");
});
$("o-menu").addEventListener("click", async () => { sound.click(); if (mode === "duel") await leaveDuel(); toMenu(); });
$("b-menu").addEventListener("click", async () => { sound.click(); if (mode === "duel") await leaveDuel(); toMenu(); });
addEventListener("pagehide", () => { if (mode !== "menu") saveBest(); });      // lien « Portfolio » ou onglet fermé
$("b-sound").addEventListener("click", (e) => { sound.on = !sound.on; e.currentTarget.setAttribute("aria-pressed", String(sound.on)); });
document.querySelectorAll("[data-set-lang]").forEach((b) => b.addEventListener("click", () => { lang = b.dataset.setLang; applyLang(); }));
el.dpad.addEventListener("click", (e) => {
  const b = e.target.closest("button[data-d]"); if (!b) return;
  const [dx, dy] = b.dataset.d.split(",").map(Number);
  tryMove(dx, dy);
});

// Clic sur le plateau : la case doit être voisine du roi
canvas.addEventListener("pointerdown", (e) => {
  if (mode === "menu" || !state) return;
  const c = world.pick(e.clientX, e.clientY);
  if (!c) return;
  const dx = c.x - state.king.x, dy = c.y - state.king.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) === 1) tryMove(dx, dy);
  else if (dx !== 0 || dy !== 0) tryMove(Math.sign(dx), Math.sign(dy));     // plus loin : on avance d'un pas dans cette direction
});

const KEYS = {
  ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, 1], z: [0, 1], s: [0, -1], a: [-1, 0], q: [-1, 0], d: [1, 0],
  8: [0, 1], 2: [0, -1], 4: [-1, 0], 6: [1, 0], 7: [-1, 1], 9: [1, 1], 1: [-1, -1], 3: [1, -1],
  Home: [-1, 1], PageUp: [1, 1], End: [-1, -1], PageDown: [1, -1],
};
addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLInputElement) return;
  if (e.key === "Escape") { if (mode !== "menu") $("b-menu").click(); else if (!el.rules.hidden) showPanel(el.menu); return; }
  if (e.key === "m" || e.key === "M") { $("b-sound").click(); return; }
  const d = KEYS[e.key] || KEYS[e.key.toLowerCase()];
  if (d && mode !== "menu") { e.preventDefault(); tryMove(d[0], d[1]); }
});

/* ------------------------------------------------------------ la boucle d'image */

let last = performance.now();
function frame(now) {
  const dt = (now - last) / 1000; last = now;
  tick(Math.min(dt || 0.016, 0.05));
  world.update(dt || 0.016);
  el.flash.classList.toggle("on", (world.flash || 0) > 0.55);
  world.render();
  requestAnimationFrame(frame);
}

if (new URLSearchParams(location.search).has("debug")) window.abyme = { world, tick, tryMove, get state() { return state; }, get fight() { return fight; } };   // pour les essais
applyLang();
backdrop();
requestAnimationFrame(frame);
