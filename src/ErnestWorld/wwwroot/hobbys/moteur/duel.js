/* =========================================================================
   Le roi infini · le duel de scores en direct.

   Le site est statique : le temps réel passe par Supabase Realtime (le même projet gratuit que la
   version 3D, canal à part). On n'enregistre rien dans une base : chaque joueur joue sa partie,
   tous les joueurs d'une salle reçoivent la même graine (donc les mêmes pièces, aux mêmes
   rangées) et on s'échange les scores en direct.
   Limite assumée : il n'y a pas de serveur de confiance, un joueur qui bidouille son navigateur
   pourrait tricher. C'est un duel entre amis, pas un classement officiel.
   ========================================================================= */
import { MULTIJOUEUR } from "../../3d/config-multijoueur.js";

export class Duel {
  constructor({ onPlayers, onStart, onScore }) {
    this.onPlayers = onPlayers;     // (liste) quand quelqu'un arrive ou part
    this.onStart = onStart;         // (graine) quand la partie est lancée
    this.onScore = onScore;         // (liste) quand un score change
    this.id = Math.random().toString(36).slice(2, 10);
    this.number = 1000 + Math.floor(Math.random() * 9000);
    this.players = new Map();       // id -> { id, name, score, depth, dead }
    this.room = "";
    this.attempt = 0;               // augmente à chaque départ : une connexion dépassée s'abandonne
  }

  get available() { return !!(MULTIJOUEUR && MULTIJOUEUR.url && MULTIJOUEUR.cleAnon); }
  get name() { return "Roi " + this.number; }

  // Peut-on lancer ? Il faut être dans une salle où personne n'a de partie en cours
  get canStart() { return !!this.channel && this.players.size > 0 && ![...this.players.values()].some((p) => p.playing); }

  // Renvoie true une fois dans la salle, false si on est reparti pendant la connexion
  async join(room) {
    if (!this.available) throw new Error("noRealtime");
    const left = this.leave();
    const attempt = this.attempt;
    const stale = () => attempt !== this.attempt;
    await left;
    if (stale()) return false;
    this.room = room;
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.118.0/+esm");
    if (stale()) return false;
    const client = createClient(MULTIJOUEUR.url, MULTIJOUEUR.cleAnon, { realtime: { params: { eventsPerSecond: 10 } } });
    const channel = client.channel("abyme-" + room, { config: { presence: { key: this.id }, broadcast: { self: false } } });
    this.client = client;
    this.channel = channel;
    channel.on("presence", { event: "sync" }, () => { if (!stale()) this.#sync(); });
    channel.on("broadcast", { event: "start" }, ({ payload }) => { if (!stale() && this.onStart) this.onStart(payload.seed); });
    channel.on("broadcast", { event: "score" }, ({ payload }) => {
      const p = this.players.get(payload.id);
      if (!stale() && p) { Object.assign(p, payload, { playing: !payload.dead }); this.onScore && this.onScore(this.list()); }
    });
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error("timeout")), 9000);
      channel.subscribe(async (status) => {
        if (stale()) { clearTimeout(timeout); resolve(); return; }      // on est reparti : rien à attendre
        if (status === "SUBSCRIBED") {
          clearTimeout(timeout);
          await channel.track({ name: this.name, t: Date.now() });
          resolve();
        } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") { clearTimeout(timeout); reject(new Error("failed")); }
      });
    }).catch((err) => { if (!stale()) throw err; });
    if (!stale()) return true;
    try { await client.removeAllChannels(); } catch (e) { /* rien */ }
    return false;
  }

  #sync() {
    const state = this.channel.presenceState();
    const seen = new Set();
    let newcomer = false;
    for (const [id, metas] of Object.entries(state)) {
      if (!metas.length) continue;
      seen.add(id);
      if (!this.players.has(id)) {
        this.players.set(id, { id, name: metas[metas.length - 1].name, score: 0, depth: 0, dead: false, playing: false });
        if (id !== this.id) newcomer = true;
      }
    }
    for (const id of [...this.players.keys()]) if (!seen.has(id)) this.players.delete(id);
    // Moi aussi, dans la liste
    if (!this.players.has(this.id)) this.players.set(this.id, { id: this.id, name: this.name, score: 0, depth: 0, dead: false, playing: false });
    this.onPlayers && this.onPlayers(this.list());
    // Un arrivant ne sait pas qu'une partie est en cours : on lui renvoie notre score
    const me = this.players.get(this.id);
    if (newcomer && me.playing) this.sendScore(me.score, me.depth, false);
  }

  list() {
    return [...this.players.values()].sort((a, b) => b.score - a.score).map((p) => ({ ...p, me: p.id === this.id }));
  }

  // N'importe quel joueur peut lancer le duel : tout le monde reçoit la même graine
  start() {
    if (!this.channel) return;
    const seed = 1 + Math.floor(Math.random() * 2 ** 30);
    this.channel.send({ type: "broadcast", event: "start", payload: { seed } });
    this.onStart && this.onStart(seed);
  }

  // Au lancement, tous les joueurs de la salle entrent en partie
  reset() { for (const p of this.players.values()) { p.score = 0; p.depth = 0; p.dead = false; p.playing = true; } }

  sendScore(score, depth, dead) {
    const me = this.players.get(this.id);
    if (me) Object.assign(me, { score, depth, dead, playing: !dead });
    if (this.channel) this.channel.send({ type: "broadcast", event: "score", payload: { id: this.id, score, depth, dead } });
    this.onScore && this.onScore(this.list());
  }

  async leave() {
    // On oublie tout avant d'attendre le réseau, pour ne pas effacer une connexion ouverte entre-temps
    const { channel, client } = this;
    this.attempt++;
    this.channel = null; this.client = null; this.players.clear();
    if (channel) { try { await channel.unsubscribe(); } catch (e) { /* rien */ } }
    if (client) { try { await client.removeAllChannels(); } catch (e) { /* rien */ } }
  }
}
