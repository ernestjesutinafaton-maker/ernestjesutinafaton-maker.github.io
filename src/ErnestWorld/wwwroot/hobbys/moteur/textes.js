/* =========================================================================
   Les deux langues. Le français est écrit dans la page ; EN le remplace à la demande
   (attribut data-i18n pour le texte, data-i18n-attr pour les attributs).
   DYN contient les phrases fabriquées par le script, dans les deux langues.
   Même réglage que le reste du site : « ernest-lang » dans le stockage local.
   ========================================================================= */

const CLE_LANGUE = "ernest-lang";

const EN = {
  "meta.title": "Ernest Afaton · Check and Abyss",
  "meta.description": "Ernest Afaton's hobbies: chess and thinking games. An endless fall into a chessboard, my Chess.com games live, the daily puzzle, the eight queens and the knight's tour.",
  "skip": "Skip to content",

  "prelude.sous": "An endless fall, square after square.",
  "prelude.par": "The hobbies of",
  "prelude.etat0": "Waxing the wood…",
  "prelude.entrer": "Step in",
  "prelude.geste": "Click, or press any key",
  "prelude.gesteTactile": "Tap to step in",
  "prelude.muet": "or step in without sound",
  "prelude.retour": "← Back to the portfolio",

  "hud.retourLabel": "Back to Ernest Afaton's portfolio",
  "hud.portfolio": "Portfolio",
  "hud.son": "Sound",
  "hud.sonTitre": "Sound (M)",
  "hud.aide": "How to fall",
  "hud.aideTitre": "Help (?)",
  "hud.profondeur": "Depth",
  "hud.chute": "Free fall",
  "hud.pause": "Hold",
  "hud.feuille": "Score sheet",

  "c0.sur": "Ernest's hobbies",
  "c0.titre": "I play chess.",
  "c0.texte": "I love thinking games, and chess above all. Under every empty square of this board lies another, smaller one, which hides another. Go down.",
  "c0.geste": "Scroll, or press ↓",
  "c0.gesteTactile": "Swipe up to fall",

  "c1.sur": "Live from Chess.com",
  "case.ouvrir": "Open the square",

  "c2.sur": "My openings",
  "c2.titre": "The first moves say a lot.",
  "c2.texte": "The openings I play the most this month, computed from my real games. And my latest game, to replay move by move.",

  "c3.sur": "The daily puzzle",
  "c3.titre": "Your turn to find the right move.",
  "c3.texte": "Every day, Chess.com publishes a new puzzle. Here it is on a real board: play the moves, I'll tell you if you're right.",
  "c3.ouvrir": "Solve the puzzle",

  "c4.sur": "A puzzle from 1848",
  "c4.titre": "Eight queens, and none attacks another.",
  "c4.texte": "The problem was set in 1848 by Max Bezzel, a chess composer. It has 92 solutions. How many will you find?",
  "case.essayer": "Try it",

  "c5.sur": "Euler tried it too",
  "c5.titre": "64 squares, one knight, never the same square twice.",
  "c5.texte": "The knight must land on every square exactly once. Euler studied the problem in 1759, and a rule found in 1823 helps you avoid getting stuck. I'll whisper it to you if you like.",

  "c6.titre": "Checkmate.",
  "c6.texte": "You have just fallen through an entire game. Every floor of this descent was a move of the “Opera Game”, played by Paul Morphy in Paris in 1858, in a box, during a performance. He won in 17 moves.",
  "c6.chute": "But the board itself has no bottom.",
  "c6.defier": "Challenge me on Chess.com",
  "c6.remonter": "Rise to the surface",
  "c6.continuer": "Keep falling",
  "c6.portfolio": "Classic portfolio",
  "c6.royaume": "The 3D kingdom",
  "c6.jeu": "Game version",

  "te.titre": "My chessboard",
  "fermer": "Close",
  "chargement": "Loading…",
  "to.sur": "This month",
  "tp.titre": "Find the right move",
  "td.titre": "The eight queens",
  "td.consigne": "Place eight queens on the board so that none can capture another: no two on the same rank, file or diagonal. Tap a square to place or remove a queen.",
  "indice": "A hint",
  "td.effacer": "Clear all",
  "tc.titre": "The knight's tour",
  "tc.consigne": "Pick a starting square, then jump from square to square like a knight (in an “L”), never landing twice on the same square. The goal: all 64.",
  "tc.indice": "Warnsdorff's rule",
  "annuler": "Undo a move",
  "tc.finir": "Finish it for me",
  "recommencer": "Start over",
  "tc.note": "Warnsdorff's rule (1823): jump to the square from which the knight will have the fewest onward jumps. Keep the easy squares for the end.",

  "tf.sur": "Contents",
  "tf.blancs": "White: you",
  "tf.noirs": "Black: the board",
  "tf.depart": "start",
  "tf.note": "The number on the right is the depth of each square, in floors.",
  "tf.ailleurs": "Elsewhere on the site",
  "tf.profil": "My Chess.com profile",

  "ta.sur": "User guide",
  "ta.titre": "How to fall",
  "ta.molette": "or the mouse wheel",
  "ta.descendre": "Go down or up one square",
  "ta.espace": "Space",
  "ta.chute": "Free fall: the descent carries on by itself",
  "ta.vitesse": "Fall slower or faster",
  "ta.chiffres": "Go straight to a square",
  "ta.feuille": "The score sheet (contents)",
  "ta.son": "Mute or unmute",
  "ta.echapTouche": "Esc",
  "ta.echap": "Close a square",
  "ta.tactile": "On a touch screen: swipe up to fall, down to rise.",
  "ta.commentTitre": "How it's made",
  "ta.comment": "The board is drawn pixel by pixel by a small program running on the graphics card (a WebGL2 shader). Every empty square holds a smaller board: diving toward the d5 square, you always land on the same picture one floor lower, without ever reaching the bottom. Every floor is a position from the Opera Game. The sounds are synthesized in the browser, and my games come live from the public Chess.com API.",
  "ta.code": "Source code"
};

const DYN = {
  fr: {
    "prelude.etat0": "On cire le bois…",
    "prelude.etat1": "On range les pièces…",
    "prelude.etat2": "On remonte la pendule…",
    "prelude.pret": "Tout est en place.",
    "prelude.sansWebgl": "Ton navigateur ne peut pas dessiner la chute (il lui manque WebGL2), mais toutes les cases restent ouvertes.",
    "c1.titre": "{elo} en partie rapide.",
    "c1.titreSecours": "Je joue sur Chess.com.",
    "c1.texte": "Mon classement, à l'instant, sur mon profil Chess.com. {parties} parties jouées depuis {depuis}, et un record à {record}.",
    "c1.texteSecours": "Mon classement, mes records et mes résultats, chargés à l'instant depuis mon profil public.",
    "c6.sur": "17. Td8#",
    "annonce": "Case {num} : {titre}",
    "hud.depart": "Position de départ",
    "vitesse": "Vitesse de chute : {v}",
    "vitesses": ["lente", "douce", "normale", "vive"],
    "son.oui": "Son activé",
    "son.non": "Son coupé",
    "chute.oui": "Chute libre",
    "chute.non": "Chute suspendue",

    "rapid": "Rapide", "blitz": "Blitz", "bullet": "Bullet", "daily": "Par correspondance",
    "stats.membre": "Membre depuis {date}",
    "stats.parties": "{n} parties jouées",
    "stats.record": "Record : {r}",
    "stats.voirRecord": "Voir la partie du record",
    "stats.bilan": "{v} victoires · {n} nulles · {d} défaites",
    "stats.barre": "{v} % de victoires, {n} % de nulles, {d} % de défaites",
    "stats.problemes": "Problèmes (meilleur classement)",
    "stats.rush": "Puzzle Rush (record)",
    "stats.correspondance": "Parties par correspondance",
    "stats.source": "Données publiques de Chess.com, chargées à l'ouverture de la page.",
    "stats.instantane": "Chess.com ne répond pas : voici les chiffres du {date}.",
    "stats.profil": "Voir mon profil sur Chess.com",
    "stats.ligue": "Ligue {ligue}",

    "ouv.resume": "{n} parties {periode} : {detail}.",
    "ouv.periodeMois": "en {mois}",
    "ouv.periodeDeux": "en {mois1} et {mois2}",
    "ouv.detail.rapid": "{n} en rapide", "ouv.detail.blitz": "{n} en blitz", "ouv.detail.bullet": "{n} en bullet", "ouv.detail.daily": "{n} par correspondance",
    "ouv.blancs": "Avec les Blancs",
    "ouv.noirs": "Avec les Noirs",
    "ouv.nb": "{n} parties",
    "ouv.score": "{s} % des points",
    "ouv.vide": "Pas encore assez de parties ce mois-ci.",
    "ouv.autre": "Autre ouverture",
    "ouv.erreur": "Impossible de joindre Chess.com pour l'instant. Réessaie dans un moment.",
    "ouv.classement": "Mon classement en partie rapide {periode}",
    "ouv.derniere": "Ma dernière partie",
    "ouv.contre": "contre un joueur classé {elo}",
    "ouv.avecBlancs": "avec les Blancs",
    "ouv.avecNoirs": "avec les Noirs",
    "ouv.voir": "Voir la partie sur Chess.com",
    "ouv.debut": "Début", "ouv.prec": "Coup précédent", "ouv.suiv": "Coup suivant", "ouv.fin": "Fin",
    "ouv.depart": "Position de départ",
    "ouv.coups": "Les coups de la partie",
    "ouv.plateau": "L'échiquier de ma dernière partie",
    "res.win": "Victoire", "res.lose": "Défaite", "res.draw": "Nulle",
    "fin.checkmated": "par mat", "fin.resigned": "par abandon", "fin.timeout": "au temps", "fin.abandoned": "par abandon de partie",
    "fin.agreed": "d'un commun accord", "fin.repetition": "par répétition", "fin.stalemate": "par pat",
    "fin.insufficient": "matériel insuffisant", "fin.50move": "règle des 50 coups", "fin.timevsinsufficient": "temps écoulé, matériel insuffisant",
    "cadence.min": "{n} min", "cadence.jour": "{n} j par coup",

    "prob.trait": "{camp} jouent",
    "prob.blancs": "Les Blancs", "prob.noirs": "Les Noirs",
    "prob.aToi": "À toi : {camp} jouent et gagnent.",
    "prob.bien": "Bien vu. Continue.",
    "prob.reponse": "Réponse : {coup}.",
    "prob.faux": "Pas tout à fait. Cherche encore.",
    "prob.gagne": "Bravo, problème résolu !",
    "prob.solution": "La solution : {coups}.",
    "prob.indiceTexte": "La pièce à jouer est en surbrillance.",
    "prob.voirSolution": "Voir la solution",
    "prob.source": "Le problème du jour de Chess.com",
    "prob.secours": "Chess.com ne répond pas : voici un problème de secours, tiré de la partie de l'Opéra (1858). Les Blancs font mat en 2.",
    "prob.secoursTitre": "Mat en 2",
    "prob.plateau": "L'échiquier du problème",

    "dames.etat": "{n} dame(s) sur 8.",
    "dames.conflit": "Attention : {n} dame(s) se menacent.",
    "dames.trop": "Il y a déjà huit dames : retire-en une d'abord.",
    "dames.gagne": "Les huit dames sont en paix. Solution n° {num} !",
    "dames.dejaVue": "Les huit dames sont en paix. Tu avais déjà trouvé cette solution.",
    "dames.compteur": "Solutions trouvées : {n} sur 92",
    "dames.impossible": "Aucune solution ne contient ces dames. Déplaces-en une.",
    "dames.indiceConflit": "Commence par retirer une des dames qui se menacent.",
    "dames.indice": "Une dame en {sq} mène à une solution.",
    "dames.plateau": "L'échiquier des huit dames",

    "cav.depart": "Touche la case où le cavalier commence.",
    "cav.etat": "{n} cases sur 64.",
    "cav.bloque": "Bloqué en {sq} : plus aucun saut possible. Annule un coup, ou recommence.",
    "cav.gagne": "Les 64 cases, sans repasser deux fois. Bravo !",
    "cav.ferme": "Et c'est un tour fermé : du dernier saut, le cavalier peut revenir à son point de départ.",
    "cav.indice": "Warnsdorff conseille {sq} : de là, il ne restera que {n} saut(s).",
    "cav.cherche": "Je cherche…",
    "cav.abandon": "Je n'ai pas trouvé de suite depuis cette position. Annule quelques coups.",
    "cav.plateau": "L'échiquier du tour du cavalier"
  },
  en: {
    "prelude.etat0": "Waxing the wood…",
    "prelude.etat1": "Setting up the pieces…",
    "prelude.etat2": "Winding the clock…",
    "prelude.pret": "Everything is in place.",
    "prelude.sansWebgl": "Your browser can't draw the fall (it lacks WebGL2), but every square is still open.",
    "c1.titre": "{elo} in rapid chess.",
    "c1.titreSecours": "I play on Chess.com.",
    "c1.texte": "My rating right now, on my Chess.com profile. {parties} games played since {depuis}, and a best of {record}.",
    "c1.texteSecours": "My rating, my records and my results, loaded just now from my public profile.",
    "c6.sur": "17. Rd8#",
    "annonce": "Square {num}: {titre}",
    "hud.depart": "Starting position",
    "vitesse": "Fall speed: {v}",
    "vitesses": ["slow", "gentle", "normal", "swift"],
    "son.oui": "Sound on",
    "son.non": "Sound off",
    "chute.oui": "Free fall",
    "chute.non": "Fall on hold",

    "rapid": "Rapid", "blitz": "Blitz", "bullet": "Bullet", "daily": "Daily",
    "stats.membre": "Member since {date}",
    "stats.parties": "{n} games played",
    "stats.record": "Best: {r}",
    "stats.voirRecord": "See the game of my best rating",
    "stats.bilan": "{v} wins · {n} draws · {d} losses",
    "stats.barre": "{v}% wins, {n}% draws, {d}% losses",
    "stats.problemes": "Puzzles (best rating)",
    "stats.rush": "Puzzle Rush (best)",
    "stats.correspondance": "Daily games",
    "stats.source": "Public Chess.com data, loaded when the page opened.",
    "stats.instantane": "Chess.com isn't answering: here are the numbers from {date}.",
    "stats.profil": "See my Chess.com profile",
    "stats.ligue": "{ligue} league",

    "ouv.resume": "{n} games {periode}: {detail}.",
    "ouv.periodeMois": "in {mois}",
    "ouv.periodeDeux": "in {mois1} and {mois2}",
    "ouv.detail.rapid": "{n} rapid", "ouv.detail.blitz": "{n} blitz", "ouv.detail.bullet": "{n} bullet", "ouv.detail.daily": "{n} daily",
    "ouv.blancs": "With White",
    "ouv.noirs": "With Black",
    "ouv.nb": "{n} games",
    "ouv.score": "{s}% of the points",
    "ouv.vide": "Not enough games yet this month.",
    "ouv.autre": "Other opening",
    "ouv.erreur": "Can't reach Chess.com right now. Try again in a moment.",
    "ouv.classement": "My rapid rating {periode}",
    "ouv.derniere": "My latest game",
    "ouv.contre": "against a player rated {elo}",
    "ouv.avecBlancs": "with White",
    "ouv.avecNoirs": "with Black",
    "ouv.voir": "See the game on Chess.com",
    "ouv.debut": "Start", "ouv.prec": "Previous move", "ouv.suiv": "Next move", "ouv.fin": "End",
    "ouv.depart": "Starting position",
    "ouv.coups": "The moves of the game",
    "ouv.plateau": "The board of my latest game",
    "res.win": "Win", "res.lose": "Loss", "res.draw": "Draw",
    "fin.checkmated": "by checkmate", "fin.resigned": "by resignation", "fin.timeout": "on time", "fin.abandoned": "by abandonment",
    "fin.agreed": "by agreement", "fin.repetition": "by repetition", "fin.stalemate": "by stalemate",
    "fin.insufficient": "insufficient material", "fin.50move": "50-move rule", "fin.timevsinsufficient": "timeout vs insufficient material",
    "cadence.min": "{n} min", "cadence.jour": "{n} d per move",

    "prob.trait": "{camp} to move",
    "prob.blancs": "White", "prob.noirs": "Black",
    "prob.aToi": "Your move: {camp} to play and win.",
    "prob.bien": "Well spotted. Keep going.",
    "prob.reponse": "Reply: {coup}.",
    "prob.faux": "Not quite. Keep looking.",
    "prob.gagne": "Well done, puzzle solved!",
    "prob.solution": "The solution: {coups}.",
    "prob.indiceTexte": "The piece to move is highlighted.",
    "prob.voirSolution": "Show the solution",
    "prob.source": "Chess.com's daily puzzle",
    "prob.secours": "Chess.com isn't answering: here's a backup puzzle from the Opera Game (1858). White mates in 2.",
    "prob.secoursTitre": "Mate in 2",
    "prob.plateau": "The puzzle board",

    "dames.etat": "{n} queen(s) out of 8.",
    "dames.conflit": "Careful: {n} queen(s) attack each other.",
    "dames.trop": "There are already eight queens: remove one first.",
    "dames.gagne": "The eight queens are at peace. Solution no. {num}!",
    "dames.dejaVue": "The eight queens are at peace. You had already found this one.",
    "dames.compteur": "Solutions found: {n} of 92",
    "dames.impossible": "No solution contains these queens. Move one.",
    "dames.indiceConflit": "Start by removing one of the queens that attack each other.",
    "dames.indice": "A queen on {sq} leads to a solution.",
    "dames.plateau": "The eight queens board",

    "cav.depart": "Tap the square where the knight starts.",
    "cav.etat": "{n} squares out of 64.",
    "cav.bloque": "Stuck on {sq}: no jump left. Undo a move, or start over.",
    "cav.gagne": "All 64 squares, none visited twice. Well done!",
    "cav.ferme": "And it's a closed tour: from the last jump, the knight can return to where it started.",
    "cav.indice": "Warnsdorff suggests {sq}: from there, only {n} jump(s) will remain.",
    "cav.cherche": "Searching…",
    "cav.abandon": "I couldn't find a way on from this position. Undo a few moves.",
    "cav.plateau": "The knight's tour board"
  }
};

export function langue() {
  return document.documentElement.getAttribute("data-lang") === "en" ? "en" : "fr";
}

/** Une phrase fabriquée par le script, avec ses {variables}. */
export function t(cle, vars) {
  const l = langue();
  const s = DYN[l][cle] ?? DYN.fr[cle] ?? cle;
  if (typeof s !== "string") return s;
  return vars ? s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? "")) : s;
}

/** Un nombre écrit à la française (8 519) ou à l'anglaise (8,519). */
export function nombre(n) {
  return Number(n).toLocaleString(langue() === "en" ? "en-US" : "fr-FR");
}

/** Une date : { month: "long", year: "numeric" }, etc. */
export function date(d, options) {
  return new Intl.DateTimeFormat(langue() === "en" ? "en-GB" : "fr-FR", options).format(d);
}

function remplacer(el, cle, en) {
  if (!("fr" in el.dataset)) el.dataset.fr = el.innerHTML;
  const v = en ? EN[cle] : null;
  el.innerHTML = v != null ? v : el.dataset.fr;
}

/** Applique une langue à toute la page, puis prévient les modules (événement « langue »). */
export function appliquerLangue(lang, enregistrer = false) {
  const en = lang === "en";
  const root = document.documentElement;
  if (enregistrer) { try { localStorage.setItem(CLE_LANGUE, lang); } catch (e) { /* navigation privée */ } }

  document.querySelectorAll("[data-i18n]").forEach(el => remplacer(el, el.getAttribute("data-i18n"), en));
  document.querySelectorAll("[data-i18n-attr]").forEach(el => {
    el.getAttribute("data-i18n-attr").split(";").forEach(paire => {
      const [attr, cle] = paire.split("=");
      const sauve = "fr" + attr.replace(/-./g, m => m[1].toUpperCase()).replace(/^./, m => m.toUpperCase());
      if (!(sauve in el.dataset)) el.dataset[sauve] = el.getAttribute(attr) || "";
      el.setAttribute(attr, en && EN[cle] != null ? EN[cle] : el.dataset[sauve]);
    });
  });

  if (!("frTitle" in root.dataset)) {
    root.dataset.frTitle = document.title;
    const m = document.querySelector('meta[name="description"]');
    root.dataset.frDescription = m ? m.content : "";
  }
  document.title = en ? EN["meta.title"] : root.dataset.frTitle;
  const desc = document.querySelector('meta[name="description"]');
  if (desc) desc.content = en ? EN["meta.description"] : root.dataset.frDescription;

  root.lang = en ? "en" : "fr";
  root.setAttribute("data-lang", en ? "en" : "fr");
  root.classList.remove("i18n-pending");
  document.querySelectorAll("[data-set-lang]").forEach(b => {
    b.setAttribute("aria-pressed", b.getAttribute("data-set-lang") === (en ? "en" : "fr") ? "true" : "false");
  });
  document.dispatchEvent(new CustomEvent("langue", { detail: en ? "en" : "fr" }));
}
