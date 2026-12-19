/* =========================================================================
   Le roi infini · les règles du jeu (aucun affichage ici, que de la logique).

   - Le plateau fait 8 colonnes et n'a pas de fin vers l'avant. Le roi (le joueur) avance d'une case.
   - Une case attaquée par une pièce ennemie est interdite au roi (règle des échecs).
   - Le roi peut manger une pièce ennemie seulement si elle n'est pas protégée.
   - Tout est en temps réel : le roi bouge autant de fois qu'il veut, seuls les boss bougent aussi.
   - Combat de boss : le boss reste sur sa rangée, change seulement de colonne et attaque à distance
     des cases annoncées. Aucune autre pièce ne gêne dans son arène.
   - Les ténèbres avancent derrière le roi et avalent le sol, de plus en plus vite.
   - Fin de partie : les ténèbres rattrapent le roi, ou il reste en échec trop longtemps.
   - Les boss sont des pièces fusionnées : chancelier (tour + cavalier), archevêque (fou + cavalier),
     dame (tour + fou) et amazone (dame + cavalier).

   Le monde est tiré d'une « graine » : deux joueurs qui ont la même graine voient les mêmes pièces
   apparaître aux mêmes rangées (c'est ce qui rend le duel de scores équitable).
   ========================================================================= */

export const W = 8;                        // nombre de colonnes
export const DARK_LAG = 6;                 // les ténèbres ne restent jamais à plus de 6 rangées du roi
export const darkSpeed = (state) => Math.min(1.7, 0.4 + state.maxY * 0.007);   // en rangées par seconde
export const attackDelay = (state) => Math.max(0.9, 1.4 - Math.max(0, state.maxY - 16) * 0.006); // secondes entre l'annonce et la frappe d'un boss
export const strikeDelay = (state) => Math.max(1.0, 2.0 - state.maxY * 0.006); // secondes pour fuir un échec
export const ACTIVE_RANGE = 8;             // les pièces plus loin que ça devant le roi dorment
export const SIGHT = 3;                    // portée des fous et des tours : courte, pour que ça reste lisible et franchissable
export const REACH = 12;                   // portée maximale des pièces qui glissent (le plateau est infini)
export const BOSS_EVERY = 16;              // un boss toutes les 16 rangées
export const BOSS_RANGE = 7;               // le combat commence à cette distance (en rangées) du boss
const ARENA_BEFORE = 8, ARENA_AFTER = 2;   // rangées sans aucune autre pièce autour d'un boss

// Écart entre une rangée et la rangée de boss la plus proche (null avant le premier boss)
function bossOffset(y) {
  const row = Math.round(y / BOSS_EVERY) * BOSS_EVERY;
  return row > 0 ? y - row : null;
}
// Zone de combat : les pièces extérieures n'y projettent pas leurs lignes
const inArena = (y) => { const d = bossOffset(y); return d !== null && d >= -BOSS_RANGE && d <= 0; };

// Valeur en points de chaque pièce mangée
export const POINTS = { P: 30, N: 50, B: 50, R: 80, C: 200, A: 200, Q: 300, Z: 400 };
export const BOSS_TYPES = ["C", "A", "Q", "Z"];
export const isBoss = (t) => BOSS_TYPES.includes(t);

const KNIGHT = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const DIAGONAL = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const STRAIGHT = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const KING_DIRS = [...DIAGONAL, ...STRAIGHT];

export const key = (x, y) => y * W + x;

// Générateur de nombres au hasard à graine (mulberry32)
export function rng(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ------------------------------------------------------------ création */

export function newGame(seed = 1) {
  const state = {
    seed,
    king: { x: 3, y: 0 },
    maxY: 0,
    floor: 0,
    dark: -4,                 // position des ténèbres (en rangées)
    pieces: new Map(),        // clé de case -> pièce
    nextId: 1,
    layout: new Map(),        // le plateau tel qu'il est tiré de la graine (sert à vérifier qu'on peut passer)
    genY: 0,                  // prochaine rangée à remplir
    score: 0,
    captures: 0,
    bossesKilled: 0,
    turn: 0,
    over: false,
    reason: "",               // « mat » (frappé) ou « dark » (rattrapé)
    check: false,
    aiRand: rng(seed ^ 0x9e3779b9),
  };
  fill(state);
  state.check = kingStatus(state).check;
  return state;
}

function addPiece(state, type, x, y) {
  if (x < 0 || x >= W || y < 0) return null;
  const k = key(x, y);
  if (state.layout.has(k)) return null;
  const p = { id: state.nextId, t: type, x, y, boss: isBoss(type) };
  state.layout.set(k, { ...p });
  // Une pièce qui fermerait le passage n'apparaît pas (on vérifie aussi les rangées qu'elle menace au loin)
  if (!hasPassage(state.layout, y + SIGHT + 1)) { state.layout.delete(k); return null; }
  state.nextId++;
  state.pieces.set(k, p);
  return p;
}

// Vrai si le roi peut monter du départ jusqu'à la rangée « top » sans jamais reculer,
// avec au moins deux cases praticables à chaque rangée
function hasPassage(pieces, top) {
  const attacked = new Set();
  const occupied = (x, y) => pieces.has(key(x, y));
  for (const p of pieces.values()) attacksOf(p, occupied, attacked);
  const free = (x, y) => x >= 0 && x < W && !attacked.has(key(x, y)) && !pieces.has(key(x, y));
  let entries = [3];
  for (let y = 0; y <= top; y++) {
    const row = new Set(entries.filter((x) => free(x, y)));
    for (const x of [...row]) {                                   // on s'étale sur la rangée
      for (let nx = x - 1; free(nx, y); nx--) row.add(nx);
      for (let nx = x + 1; free(nx, y); nx++) row.add(nx);
    }
    if (row.size < 2) return false;
    entries = [];
    for (const x of row) entries.push(x - 1, x, x + 1);           // puis on avance d'une rangée
  }
  return true;
}

// Remplit les rangées devant le roi (de façon déterministe : une rangée dépend seulement de la graine)
function fill(state) {
  while (state.genY < state.maxY + 14) spawnRow(state, state.genY++);
}

function spawnRow(state, r) {
  if (r < 5) return;                                   // les premières rangées sont vides
  const rand = rng(Math.imul(state.seed, 2654435761) ^ Math.imul(r + 1, 40503));
  if (r % BOSS_EVERY === 0) {
    const k = r / BOSS_EVERY;                          // 1er boss, 2e boss...
    const type = k <= BOSS_TYPES.length ? BOSS_TYPES[k - 1] : BOSS_TYPES[Math.floor(rand() * 4)];
    const x = 1 + Math.floor(rand() * 6);
    const boss = addPiece(state, type, x, r);
    if (boss) {
      boss.tier = Math.min(k - 1, 3);
    }
    return;
  }
  const d = bossOffset(r);
  if (d !== null && d >= -ARENA_BEFORE && d <= ARENA_AFTER) return;   // arène du boss : vide
  const expected = 0.6 + Math.min(2.0, r / 40);           // de plus en plus de pièces à mesure qu'on descend (jusqu'à environ 2,6 par rangée)
  const count = Math.floor(expected + rand());
  for (let i = 0; i < count; i++) {
    const x = Math.floor(rand() * W);
    const q = rand();
    let type;
    if (r > 24 && q > 0.9 - Math.min(0.1, r / 800)) type = "R";
    else if (q < 0.45) type = "P";
    else if (q < 0.75) type = "N";
    else type = "B";
    addPiece(state, type, x, r);
  }
}

/* ------------------------------------------------------------ attaques */

// Cases attaquées par une pièce. « occupied(x, y) » dit si une case bloque les pièces qui glissent.
function attacksOf(p, occupied, out) {
  const { x, y, t } = p;
  if (p.boss) return;                                    // un boss ne menace que par ses attaques annoncées
  const add = (nx, ny) => { if (nx >= 0 && nx < W && ny >= 0 && !inArena(ny)) out.add(key(nx, ny)); };
  const slide = (dirs) => {
    for (const [dx, dy] of dirs) {
      let nx = x + dx, ny = y + dy;
      for (let step = 0; step < SIGHT && nx >= 0 && nx < W && ny >= 0; step++) {
        add(nx, ny);
        if (occupied(nx, ny)) break;
        nx += dx; ny += dy;
      }
    }
  };
  const jump = () => { for (const [dx, dy] of KNIGHT) add(x + dx, y + dy); };
  switch (t) {
    case "P": add(x - 1, y - 1); add(x + 1, y - 1); break;   // les pions ennemis descendent vers le roi
    case "N": jump(); break;
    case "B": slide(DIAGONAL); break;
    case "R": slide(STRAIGHT); break;
  }
}

// Toutes les cases attaquées. Le roi ne bloque pas les lignes (il ne peut pas se cacher derrière lui-même).
export function attackMap(state, removedKey = -1) {
  const out = new Set();
  const occupied = (x, y) => { const k = key(x, y); return k !== removedKey && state.pieces.has(k); };
  for (const [k, p] of state.pieces) if (k !== removedKey) attacksOf(p, occupied, out);
  return out;
}

/* ------------------------------------------------------------ le roi */

// Coups légaux du roi, et s'il est en échec en ce moment.
export function kingStatus(state) {
  const { king } = state;
  const base = attackMap(state);
  const check = base.has(key(king.x, king.y));
  const moves = [];
  for (const [dx, dy] of KING_DIRS) {
    const x = king.x + dx, y = king.y + dy;
    if (x < 0 || x >= W || y < state.floor) continue;
    const k = key(x, y);
    const target = state.pieces.get(k) || null;
    const attacked = target ? attackMap(state, k).has(k) : base.has(k);
    if (attacked) continue;                                // case attaquée, ou pièce protégée : interdit
    moves.push({ x, y, capture: target });
  }
  return { check, moves };
}

// Joue un coup du roi. Retourne ce qui s'est passé (pour l'affichage).
export function playKing(state, x, y) {
  const status = kingStatus(state);
  const move = status.moves.find((m) => m.x === x && m.y === y);
  if (!move || state.over) return null;
  const events = { captured: null, gained: 0, advanced: 0 };
  if (move.capture) {
    state.pieces.delete(key(x, y));
    events.captured = move.capture;
    events.gained += POINTS[move.capture.t];
    state.captures++;
    if (move.capture.boss) state.bossesKilled++;
  }
  state.king.x = x; state.king.y = y;
  if (y > state.maxY) {
    events.advanced = y - state.maxY;
    events.gained += events.advanced * 10;
    state.maxY = y;
    fill(state);
  }
  state.score += events.gained;
  state.turn++;
  state.check = kingStatus(state).check;
  return events;
}

/* ------------------------------------------------------------ les ténèbres */

// Fait avancer les ténèbres de « dt » secondes. Retourne les pièces avalées.
export function advanceDark(state, dt) {
  const fell = [];
  if (state.over || state.turn === 0) return fell;           // elles attendent le premier pas
  state.dark = Math.max(state.dark + darkSpeed(state) * dt, state.king.y - DARK_LAG);
  if (state.dark >= state.king.y - 0.5) { state.over = true; state.reason = "dark"; return fell; }
  const floor = Math.floor(state.dark) + 1;
  if (floor > state.floor) {
    state.floor = floor;
    for (const [k, p] of state.pieces) if (p.y < floor) { state.pieces.delete(k); fell.push(p); }
    state.check = kingStatus(state).check;                    // une ligne a pu se libérer
  }
  return fell;
}

// Le roi n'a pas fui à temps (« mat ») ou une attaque de boss l'a touché (« hit »)
export function strike(state, reason = "mat") { state.over = true; state.reason = reason; }

// Une attaque de boss repousse le roi vers l'arrière (il garde un petit répit devant les ténèbres)
export const KNOCKBACK = 3;
export function knockBack(state) {
  const { king } = state;
  const columns = [...Array(W).keys()].sort((a, b) => Math.abs(a - king.x) - Math.abs(b - king.x));
  for (let y = Math.max(state.floor, king.y - KNOCKBACK); y <= king.y; y++) {
    const x = columns.find((c) => !state.pieces.has(key(c, y)));      // la case libre la plus proche
    if (x === undefined) continue;
    king.x = x; king.y = y;
    break;
  }
  state.dark = Math.min(state.dark, king.y - 1.5);
  state.check = kingStatus(state).check;
}

/* ------------------------------------------------------------ le combat de boss */

// Le boss que le roi affronte : devant lui, à portée. Dépassé ou mangé, il n'attaque plus.
export function activeBoss(state) {
  for (const p of state.pieces.values()) {
    const d = p.y - state.king.y;
    if (p.boss && d > 0 && d <= BOSS_RANGE) return p;
  }
  return null;
}

// Les attaques de chaque boss
const PATTERNS = {
  C: ["column", "knight"],
  A: ["diagonals"],
  Q: ["star", "sweep"],
  Z: ["column", "knight", "diagonals", "star", "sweep"],
};

// Choisit la prochaine attaque et la colonne d'où le boss la lance (sa rangée ne change jamais)
export function pickAttack(state, boss) {
  const list = PATTERNS[boss.t];
  const pattern = list[Math.floor(state.aiRand() * list.length)];
  const { king } = state;
  let x = (boss.x + 1 + Math.floor(state.aiRand() * (W - 1))) % W;      // une autre colonne que la sienne
  if (pattern === "column" || pattern === "star") x = king.x;
  if (pattern === "diagonals") {
    const d = boss.y - king.y;
    const aligned = [king.x - d, king.x + d].filter((c) => c >= 0 && c < W);
    if (aligned.length) x = aligned[Math.floor(state.aiRand() * aligned.length)];
  }
  return { pattern, x };
}

export function moveBoss(state, boss, x) {
  state.pieces.delete(key(boss.x, boss.y));
  boss.x = x;
  state.pieces.set(key(x, boss.y), boss);
}

// Les cases visées. La première est celle du roi ; au moins une case voisine reste toujours sûre.
// Retourne null si le roi n'a aucune sortie (dans ce cas le boss attend).
export function attackZone(state, boss, pattern) {
  const { king, floor } = state;
  // Sorties possibles : sur les côtés ou devant de préférence (derrière, les ténèbres avancent)
  const moves = kingStatus(state).moves.filter((m) => !(m.x === boss.x && m.y === boss.y));
  let exits = moves.filter((m) => m.y >= king.y);
  if (!exits.length) exits = moves.filter((m) => m.y > floor);
  if (!exits.length) return null;

  const cells = new Map();
  const add = (x, y) => { if (x >= 0 && x < W && y >= floor && y < boss.y) cells.set(key(x, y), { x, y }); };
  add(king.x, king.y);
  if (pattern === "column") for (let y = king.y - 3; y < boss.y; y++) add(king.x, y);
  if (pattern === "knight") for (const [dx, dy] of KNIGHT) add(king.x + dx, king.y + dy);
  if (pattern === "diagonals" || pattern === "star") {
    for (let i = 1; i <= 3; i++) for (const [dx, dy] of DIAGONAL) add(king.x + dx * i, king.y + dy * i);
  }
  if (pattern === "star") for (let i = 1; i <= 3; i++) { add(king.x, king.y + i); add(king.x, king.y - i); }
  if (pattern === "sweep") {
    // Toute la rangée du roi, avec deux trous : un à côté de lui, un au hasard
    const side = king.x === 0 ? 1 : king.x === W - 1 ? W - 2 : king.x + (state.aiRand() < 0.5 ? -1 : 1);
    const gap = Math.floor(state.aiRand() * W);
    for (let x = 0; x < W; x++) if (x === king.x || (x !== side && x !== gap)) add(x, king.y);
  }
  if (exits.every((m) => cells.has(key(m.x, m.y)))) {
    const out = exits[Math.floor(state.aiRand() * exits.length)];
    cells.delete(key(out.x, out.y));
  }
  return [...cells.values()];
}

/* ------------------------------------------------------------ pour l'affichage */

// Pour chaque case attaquée : la liste des pièces qui l'attaquent (sert à colorier les menaces)
export function dangerMap(state, minY = 0, maxY = 1e9) {
  const out = new Map();
  const occupied = (x, y) => state.pieces.has(key(x, y));
  for (const p of state.pieces.values()) {
    if (p.y < minY - 12 || p.y > maxY + 12) continue;
    const set = new Set();
    attacksOf(p, occupied, set);
    for (const k of set) {
      let list = out.get(k);
      if (!list) out.set(k, (list = []));
      list.push(p);
    }
  }
  return out;
}
