/* =========================================================================
   Les sons, tous synthétisés avec la Web Audio API (aucun fichier audio) :
   le bois d'une pièce qu'on pose, la pendule qu'on frappe, et une nappe douce
   qui joue quelques notes de loin en loin pendant la chute.
   ========================================================================= */

const CLE = "hobbys-son";

export class Son {
  constructor() {
    this.actif = false;
    this.ctx = null;
    this.dernierToc = 0;
    try { this.prefere = localStorage.getItem(CLE) !== "non"; } catch (e) { this.prefere = true; }
  }

  /** À appeler pendant un geste du visiteur (clic, touche) : les navigateurs l'exigent. */
  demarrer(avecSon) {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const ctx = this.ctx;
      this.sortie = ctx.createGain();
      this.sortie.gain.value = 0;
      this.sortie.connect(ctx.destination);

      // Une petite réverbération : une réponse impulsionnelle faite de bruit qui s'éteint
      const duree = 2.6, n = Math.floor(ctx.sampleRate * duree);
      const ir = ctx.createBuffer(2, n, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = ir.getChannelData(c);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3.2);
      }
      this.reverb = ctx.createConvolver();
      this.reverb.buffer = ir;
      const retour = ctx.createGain();
      retour.gain.value = 0.32;
      this.reverb.connect(retour).connect(this.sortie);

      this.bruit = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
      const b = this.bruit.getChannelData(0);
      for (let i = 0; i < b.length; i++) b[i] = Math.random() * 2 - 1;
      this.nappe();
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    this.regler(avecSon ?? this.prefere);
  }

  regler(actif) {
    this.actif = !!actif;
    try { localStorage.setItem(CLE, this.actif ? "oui" : "non"); } catch (e) { /* navigation privée */ }
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.sortie.gain.cancelScheduledValues(t);
    this.sortie.gain.setTargetAtTime(this.actif ? 0.9 : 0, t, 0.25);
  }

  basculer() { this.regler(!this.actif); return this.actif; }

  // Envoie un son vers la sortie, avec un peu de réverbération
  brancher(noeud, reverb = 0.5) {
    noeud.connect(this.sortie);
    if (reverb > 0) {
      const g = this.ctx.createGain();
      g.gain.value = reverb;
      noeud.connect(g).connect(this.reverb);
    }
  }

  /** Une pièce posée sur le bois. `force` entre 0 et 1, `prise` pour une capture. */
  toc({ force = 0.7, prise = false, echec = false, aigu = 0 } = {}) {
    if (!this.ctx || !this.actif) return;
    const ctx = this.ctx, t = ctx.currentTime;
    if (t - this.dernierToc < 0.06) return;
    this.dernierToc = t;
    const frapper = (moment, intensite, hauteur) => {
      const src = ctx.createBufferSource();
      src.buffer = this.bruit;
      const filtre = ctx.createBiquadFilter();
      filtre.type = "bandpass";
      filtre.frequency.value = hauteur;
      filtre.Q.value = 3.5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, moment);
      g.gain.linearRampToValueAtTime(0.5 * intensite, moment + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0005, moment + 0.09);
      src.connect(filtre).connect(g);
      this.brancher(g, 0.35);
      src.start(moment, Math.random() * 0.5, 0.12);

      const corps = ctx.createOscillator();
      corps.type = "sine";
      corps.frequency.setValueAtTime(hauteur / 7, moment);
      corps.frequency.exponentialRampToValueAtTime(hauteur / 11, moment + 0.08);
      const gc = ctx.createGain();
      gc.gain.setValueAtTime(0.35 * intensite, moment);
      gc.gain.exponentialRampToValueAtTime(0.0005, moment + 0.1);
      corps.connect(gc);
      this.brancher(gc, 0.2);
      corps.start(moment);
      corps.stop(moment + 0.12);
    };
    const h = 1500 + aigu * 500 + Math.random() * 250;
    frapper(t, force, h);
    if (prise) frapper(t + 0.055, force * 0.75, h * 0.85);
    if (echec) this.note(1318.5, 0.08, 1.6, t + 0.03);
  }

  /** Le bouton de la pendule : un déclic sec, puis le mécanisme. */
  pendule() {
    if (!this.ctx || !this.actif) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.bruit;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 2800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.7, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.035);
    src.connect(hp).connect(g);
    this.brancher(g, 0.4);
    src.start(t, 0, 0.05);
    this.toc({ force: 0.9, aigu: -1.4 });
  }

  /** Une note douce (sinus et un peu de triangle), qui s'éteint lentement. */
  note(freq, volume = 0.06, duree = 3, moment) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = moment ?? ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
    for (const [type, mult, vol] of [["sine", 1, 1], ["triangle", 2, 0.18]]) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = freq * mult;
      const go = ctx.createGain();
      go.gain.value = vol;
      o.connect(go).connect(g);
      o.start(t);
      o.stop(t + duree + 0.1);
    }
    this.brancher(g, 0.9);
  }

  /** Le mat : trois notes graves, comme un accord qu'on laisse sonner. */
  mat() {
    if (!this.ctx || !this.actif) return;
    const t = this.ctx.currentTime;
    [146.83, 220, 293.66, 349.23].forEach((f, i) => this.note(f, 0.07, 5, t + i * 0.12));
  }

  /** Réussite d'un casse-tête : une petite montée. */
  reussite() {
    if (!this.ctx || !this.actif) return;
    const t = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.note(f, 0.05, 1.8, t + i * 0.09));
  }

  /** Une erreur : une note sourde. */
  erreur() {
    if (!this.ctx || !this.actif) return;
    this.note(155.56, 0.07, 0.6);
  }

  // La nappe : une basse tenue et, de temps en temps, une note d'une gamme pentatonique.
  nappe() {
    const ctx = this.ctx;
    const basse = ctx.createGain();
    basse.gain.value = 0.035;
    const filtre = ctx.createBiquadFilter();
    filtre.type = "lowpass";
    filtre.frequency.value = 420;
    [55, 82.41, 110.3].forEach((f, i) => {
      const o = ctx.createOscillator();
      o.type = i === 1 ? "triangle" : "sine";
      o.frequency.value = f;
      o.detune.value = (i - 1) * 4;
      o.connect(filtre);
      o.start();
    });
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.05;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 160;
    lfo.connect(lfoGain).connect(filtre.frequency);
    lfo.start();
    filtre.connect(basse);
    this.brancher(basse, 0.6);

    const gamme = [220, 246.94, 293.66, 329.63, 392, 440, 493.88, 587.33];
    const jouer = () => {
      if (this.actif && document.visibilityState === "visible") {
        const f = gamme[Math.floor(Math.random() * gamme.length)];
        this.note(f, 0.022 + Math.random() * 0.015, 4.5);
        if (Math.random() < 0.35) this.note(f * 1.5, 0.012, 4, this.ctx.currentTime + 0.35);
      }
      setTimeout(jouer, 2800 + Math.random() * 4200);
    };
    setTimeout(jouer, 1800);
  }
}
